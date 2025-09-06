import mongoose, { Schema } from 'mongoose';
import { IInterview } from '../types';

const InterviewSchema: Schema = new Schema({
  userId: {
    type: String,
    required: true
  },
  userName: {
    type: String,
    required: true,
    trim: true
  },
  interviewType: {
    type: String,
    required: true,
    enum: ['manual', 'resume']
  },
  jobTitle: {
    type: String,
    required: true,
    trim: true
  },
  jobRole: {
    type: String,
    required: true,
    trim: true
  },
  company: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    trim: true,
    maxlength: 1000
  },
  questions: [{
    type: String,
    required: true
  }],
  resumeFile: {
    type: String // path to uploaded resume file
  },
  status: {
    type: String,
    enum: ['pending', 'in-progress', 'completed', 'cancelled'],
    default: 'pending'
  },
  startedAt: {
    type: Date
  },
  completedAt: {
    type: Date
  }
}, {
  timestamps: true
});

// Index for better query performance
InterviewSchema.index({ userId: 1, status: 1 });
InterviewSchema.index({ createdAt: -1 });

export default mongoose.model<IInterview>('Interview', InterviewSchema);