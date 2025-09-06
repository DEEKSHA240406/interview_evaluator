import express from 'express';
import {
  generateQuestions,
  generateResumeBasedQuestions,
  saveQuestionResponse,
  getInterviewResponses
} from '../controllers/questionController';

const router = express.Router();

// POST /api/questions/generate - Generate questions based on job details
router.post('/generate', generateQuestions);

// POST /api/questions/generate-resume - Generate questions based on resume
router.post('/generate-resume', generateResumeBasedQuestions);

// POST /api/questions/response - Save question response
router.post('/response', saveQuestionResponse);

// GET /api/questions/responses/:interviewId - Get all responses for an interview
router.get('/responses/:interviewId', getInterviewResponses);

export default router;