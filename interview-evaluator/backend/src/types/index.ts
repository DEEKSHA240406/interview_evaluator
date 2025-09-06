import { Document } from 'mongoose';

export interface IUser extends Document {
  name: string;
  email?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface IQuestion extends Document {
  question: string;
  category: string;
  difficulty: 'easy' | 'medium' | 'hard';
  expectedKeywords?: string[];
  createdAt: Date;
}

export interface IInterview extends Document {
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
  startedAt?: Date;
  completedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface ISpeechAnalysis {
  responseTime: number; // in seconds
  hesitationCount: number;
  fillerWordsCount: number;
  confidenceScore: number; // 0-100
  emotionalTone: string;
  wordCount: number;
  speechRate: number; // words per minute
  pauseDuration: number; // total pause duration in seconds
}

export interface IQuestionResponse extends Document {
  interviewId: string;
  questionId: string;
  question: string;
  response: string;
  audioData?: string; // base64 encoded audio
  videoData?: string; // base64 encoded video
  speechAnalysis: ISpeechAnalysis;
  nonVerbalCues: {
    eyeContact: number; // 0-100
    posture: number; // 0-100
    facialExpressions: string[];
    gestures: number; // 0-100
  };
  timestamp: Date;
}

export interface IFeedback extends Document {
  interviewId: string;
  userId: string;
  overallScore: number; // 0-100
  strengths: string[];
  weaknesses: string[];
  questionFeedbacks: {
    questionId: string;
    question: string;
    score: number; // 0-100
    feedback: string;
    strengths: string[];
    improvements: string[];
    speechMetrics: ISpeechAnalysis;
  }[];
  recommendations: string[];
  createdAt: Date;
}

export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
}