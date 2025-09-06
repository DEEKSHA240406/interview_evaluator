import mongoose, { Schema } from 'mongoose';
import { IQuestion } from '../types';

const QuestionSchema: Schema = new Schema({
  question: {
    type: String,
    required: true,
    trim: true,
    minlength: 10,
    maxlength: 500
  },
  category: {
    type: String,
    required: true,
    trim: true,
    enum: ['technical', 'behavioral', 'situational', 'general', 'hr']
  },
  difficulty: {
    type: String,
    required: true,
    enum: ['easy', 'medium', 'hard'],
    default: 'medium'
  },
  expectedKeywords: [{
    type: String,
    trim: true
  }]
}, {
  timestamps: true
});

// Index for better query performance
QuestionSchema.index({ category: 1, difficulty: 1 });

export default mongoose.model<IQuestion>('Question', QuestionSchema);