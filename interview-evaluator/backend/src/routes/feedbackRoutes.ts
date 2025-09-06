import express from 'express';
import {
  generateFeedback,
  getFeedback,
  getUserFeedbacks
} from '../controllers/feedbackController';

const router = express.Router();

// POST /api/feedback/generate/:interviewId - Generate feedback for an interview
router.post('/generate/:interviewId', generateFeedback);

// GET /api/feedback/:interviewId - Get feedback for an interview
router.get('/:interviewId', getFeedback);

// GET /api/feedback/user/:userId - Get all feedbacks for a user
router.get('/user/:userId', getUserFeedbacks);

export default router;