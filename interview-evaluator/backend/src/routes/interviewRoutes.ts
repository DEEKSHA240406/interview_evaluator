import express from 'express';
import {
  createInterview,
  getInterview,
  getUserInterviews,
  updateInterviewStatus,
  deleteInterview
} from '../controllers/interviewController';

const router = express.Router();

// POST /api/interviews - Create a new interview
router.post('/', createInterview);

// GET /api/interviews/:id - Get interview by ID
router.get('/:id', getInterview);

// GET /api/interviews/user/:userId - Get all interviews for a user
router.get('/user/:userId', getUserInterviews);

// PATCH /api/interviews/:id/status - Update interview status
router.patch('/:id/status', updateInterviewStatus);

// DELETE /api/interviews/:id - Delete interview
router.delete('/:id', deleteInterview);

export default router;