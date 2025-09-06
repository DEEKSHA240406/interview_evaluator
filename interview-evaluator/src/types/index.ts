export interface User {
  _id: string;
  name: string;
  email?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Interview {
  _id: string;
  userId: string;
  userName: string;
  interviewType: 'manual' | 'resume';
  jobTitle: string;
  jobRole: string;
  company: string;
  description?: string;
  questions: string[];
  resumeFile?: string;
  status: 'pending' | 'in-progress' | 'completed' | 'cancelled';
  startedAt?: string;
  completedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface SpeechAnalysis {
  responseTime: number;
  hesitationCount: number;
  fillerWordsCount: number;
  confidenceScore: number;
  emotionalTone: string;
  wordCount: number;
  speechRate: number;
  pauseDuration: number;
}

export interface NonVerbalCues {
  eyeContact: number;
  posture: number;
  facialExpressions: string[];
  gestures: number;
}

export interface QuestionResponse {
  _id: string;
  interviewId: string;
  questionId: string;
  question: string;
  response: string;
  audioData?: string;
  videoData?: string;
  speechAnalysis: SpeechAnalysis;
  nonVerbalCues: NonVerbalCues;
  timestamp: string;
}

export interface QuestionFeedback {
  questionId: string;
  question: string;
  score: number;
  feedback: string;
  strengths: string[];
  improvements: string[];
  speechMetrics: SpeechAnalysis;
}

export interface Feedback {
  _id: string;
  interviewId: string;
  userId: string;
  overallScore: number;
  strengths: string[];
  weaknesses: string[];
  questionFeedbacks: QuestionFeedback[];
  recommendations: string[];
  createdAt: string;
}

export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
}

export interface JobDetails {
  jobTitle: string;
  jobRole: string;
  company: string;
  description?: string;
  questions?: string[];
  resumeFile?: string;
}