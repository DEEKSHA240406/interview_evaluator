import mongoose, { Schema } from 'mongoose';
import { IQuestionResponse } from '../types';

const SpeechAnalysisSchema: Schema = new Schema({
  responseTime: {
    type: Number,
    required: true,
    min: 0
  },
  hesitationCount: {
    type: Number,
    required: true,
    min: 0
  },
  fillerWordsCount: {
    type: Number,
    required: true,
    min: 0
  },
  confidenceScore: {
    type: Number,
    required: true,
    min: 0,
    max: 100
  },
  emotionalTone: {
    type: String,
    required: true,
    enum: ['positive', 'neutral', 'negative', 'confident', 'nervous', 'excited']
  },
  wordCount: {
    type: Number,
    required: true,
    min: 0
  },
  speechRate: {
    type: Number,
    required: true,
    min: 0
  },
  pauseDuration: {
    type: Number,
    required: true,
    min: 0
  }
});

const NonVerbalCuesSchema: Schema = new Schema({
  eyeContact: {
    type: Number,
    required: true,
    min: 0,
    max: 100
  },
  posture: {
    type: Number,
    required: true,
    min: 0,
    max: 100
  },
  facialExpressions: [{
    type: String,
    enum: ['smile', 'frown', 'neutral', 'surprised', 'confused', 'confident']
  }],
  gestures: {
    type: Number,
    required: true,
    min: 0,
    max: 100
  }
});

const QuestionResponseSchema: Schema = new Schema({
  interviewId: {
    type: String,
    required: true
  },
  questionId: {
    type: String,
    required: true
  },
  question: {
    type: String,
    required: true
  },
  response: {
    type: String,
    required: true
  },
  audioData: {
    type: String // base64 encoded audio data
  },
  videoData: {
    type: String // base64 encoded video data
  },
  speechAnalysis: {
    type: SpeechAnalysisSchema,
    required: true
  },
  nonVerbalCues: {
    type: NonVerbalCuesSchema,
    required: true
  },
  timestamp: {
    type: Date,
    default: Date.now
  }
});

// Index for better query performance
QuestionResponseSchema.index({ interviewId: 1, questionId: 1 });

export default mongoose.model<IQuestionResponse>('QuestionResponse', QuestionResponseSchema);