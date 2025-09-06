import mongoose, { Schema } from 'mongoose';
import { IFeedback } from '../types';

const QuestionFeedbackSchema: Schema = new Schema({
  questionId: {
    type: String,
    required: true
  },
  question: {
    type: String,
    required: true
  },
  score: {
    type: Number,
    required: true,
    min: 0,
    max: 100
  },
  feedback: {
    type: String,
    required: true
  },
  strengths: [{
    type: String,
    required: true
  }],
  improvements: [{
    type: String,
    required: true
  }],
  speechMetrics: {
    responseTime: { type: Number, required: true },
    hesitationCount: { type: Number, required: true },
    fillerWordsCount: { type: Number, required: true },
    confidenceScore: { type: Number, required: true },
    emotionalTone: { type: String, required: true },
    wordCount: { type: Number, required: true },
    speechRate: { type: Number, required: true },
    pauseDuration: { type: Number, required: true }
  }
});

const FeedbackSchema: Schema = new Schema({
  interviewId: {
    type: String,
    required: true,
    unique: true
  },
  userId: {
    type: String,
    required: true
  },
  overallScore: {
    type: Number,
    required: true,
    min: 0,
    max: 100
  },
  strengths: [{
    type: String,
    required: true
  }],
  weaknesses: [{
    type: String,
    required: true
  }],
  questionFeedbacks: [QuestionFeedbackSchema],
  recommendations: [{
    type: String,
    required: true
  }]
}, {
  timestamps: true
});

// Index for better query performance
FeedbackSchema.index({ userId: 1, createdAt: -1 });
FeedbackSchema.index({ interviewId: 1 });

export default mongoose.model<IFeedback>('Feedback', FeedbackSchema);