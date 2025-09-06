import mongoose, { Schema } from 'mongoose';
import { IUser } from '../types';

const UserSchema: Schema = new Schema({
  name: {
    type: String,
    required: true,
    trim: true,
    minlength: 2,
    maxlength: 100
  },
  email: {
    type: String,
    trim: true,
    lowercase: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please provide a valid email']
  }
}, {
  timestamps: true
});

// Index for better query performance
UserSchema.index({ name: 1 });
UserSchema.index({ email: 1 });

export default mongoose.model<IUser>('User', UserSchema);