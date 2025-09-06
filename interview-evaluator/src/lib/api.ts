import { ApiResponse, User, Interview, Feedback, QuestionResponse, JobDetails } from '@/types';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

class ApiClient {
  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    const url = `${API_BASE_URL}${endpoint}`;
    
    const config: RequestInit = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    };

    try {
      const response = await fetch(url, config);
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'API request failed');
      }
      
      return data;
    } catch (error: any) {
      console.error('API request failed:', error);
      throw new Error(error.message || 'Network error occurred');
    }
  }

  // User endpoints
  async createUser(userData: { name: string; email?: string }): Promise<ApiResponse<User>> {
    return this.request<User>('/users', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  }

  async getUser(userId: string): Promise<ApiResponse<User>> {
    return this.request<User>(`/users/${userId}`);
  }

  async getUserByName(name: string): Promise<ApiResponse<User>> {
    return this.request<User>(`/users/name/${encodeURIComponent(name)}`);
  }

  // Interview endpoints
  async createInterview(interviewData: {
    userId: string;
    userName: string;
    interviewType: 'manual' | 'resume';
    jobTitle: string;
    jobRole: string;
    company: string;
    description?: string;
    questions: string[];
    resumeFile?: string;
  }): Promise<ApiResponse<Interview>> {
    return this.request<Interview>('/interviews', {
      method: 'POST',
      body: JSON.stringify(interviewData),
    });
  }

  async getInterview(interviewId: string): Promise<ApiResponse<Interview>> {
    return this.request<Interview>(`/interviews/${interviewId}`);
  }

  async getUserInterviews(
    userId: string,
    params?: { page?: number; limit?: number; status?: string }
  ): Promise<ApiResponse<{ interviews: Interview[]; pagination: any }>> {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    if (params?.status) queryParams.append('status', params.status);

    const queryString = queryParams.toString();
    const endpoint = `/interviews/user/${userId}${queryString ? `?${queryString}` : ''}`;
    
    return this.request(endpoint);
  }

  async updateInterviewStatus(
    interviewId: string,
    status: 'pending' | 'in-progress' | 'completed' | 'cancelled'
  ): Promise<ApiResponse<Interview>> {
    return this.request<Interview>(`/interviews/${interviewId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  }

  async deleteInterview(interviewId: string): Promise<ApiResponse> {
    return this.request(`/interviews/${interviewId}`, {
      method: 'DELETE',
    });
  }

  // Question endpoints
  async generateQuestions(data: {
    jobTitle: string;
    jobRole: string;
    company: string;
    questionCount?: number;
    categories?: string[];
  }): Promise<ApiResponse<{ questions: string[]; metadata: any }>> {
    return this.request('/questions/generate', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async generateResumeBasedQuestions(data: {
    resumeText: string;
    jobTitle: string;
    jobRole: string;
    questionCount?: number;
  }): Promise<ApiResponse<{ questions: string[]; metadata: any }>> {
    return this.request('/questions/generate-resume', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async saveQuestionResponse(responseData: {
    interviewId: string;
    questionId: string;
    question: string;
    response: string;
    audioData?: string;
    videoData?: string;
    speechAnalysis?: any;
    nonVerbalCues?: any;
  }): Promise<ApiResponse<QuestionResponse>> {
    return this.request<QuestionResponse>('/questions/response', {
      method: 'POST',
      body: JSON.stringify(responseData),
    });
  }

  async getInterviewResponses(interviewId: string): Promise<ApiResponse<QuestionResponse[]>> {
    return this.request<QuestionResponse[]>(`/questions/responses/${interviewId}`);
  }

  // Feedback endpoints
  async generateFeedback(interviewId: string): Promise<ApiResponse<Feedback>> {
    return this.request<Feedback>(`/feedback/generate/${interviewId}`, {
      method: 'POST',
    });
  }

  async getFeedback(interviewId: string): Promise<ApiResponse<Feedback>> {
    return this.request<Feedback>(`/feedback/${interviewId}`);
  }

  async getUserFeedbacks(
    userId: string,
    params?: { page?: number; limit?: number }
  ): Promise<ApiResponse<{ feedbacks: Feedback[]; pagination: any }>> {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());

    const queryString = queryParams.toString();
    const endpoint = `/feedback/user/${userId}${queryString ? `?${queryString}` : ''}`;
    
    return this.request(endpoint);
  }

  // Health check
  async healthCheck(): Promise<ApiResponse> {
    return this.request('/health');
  }
}

export const apiClient = new ApiClient();
export default apiClient;