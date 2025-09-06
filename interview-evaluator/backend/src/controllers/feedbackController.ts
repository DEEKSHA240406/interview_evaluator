import { Request, Response } from 'express';
import Feedback from '../models/Feedback';
import QuestionResponse from '../models/QuestionResponse';
import Interview from '../models/Interview';
import { ApiResponse, ISpeechAnalysis } from '../types';

export const generateFeedback = async (req: Request, res: Response): Promise<void> => {
  try {
    const { interviewId } = req.params;

    // Get interview details
    const interview = await Interview.findById(interviewId);
    if (!interview) {
      res.status(404).json({
        success: false,
        message: 'Interview not found'
      } as ApiResponse);
      return;
    }

    // Get all question responses for this interview
    const responses = await QuestionResponse.find({ interviewId }).sort({ timestamp: 1 });
    if (responses.length === 0) {
      res.status(400).json({
        success: false,
        message: 'No responses found for this interview'
      } as ApiResponse);
      return;
    }

    // Generate comprehensive feedback
    const feedback = await generateComprehensiveFeedback(interview, responses);

    // Save feedback to database
    const savedFeedback = new Feedback(feedback);
    await savedFeedback.save();

    res.status(201).json({
      success: true,
      message: 'Feedback generated successfully',
      data: savedFeedback
    } as ApiResponse);
  } catch (error: any) {
    console.error('Error generating feedback:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to generate feedback',
      error: error.message
    } as ApiResponse);
  }
};

export const getFeedback = async (req: Request, res: Response): Promise<void> => {
  try {
    const { interviewId } = req.params;

    const feedback = await Feedback.findOne({ interviewId });
    if (!feedback) {
      res.status(404).json({
        success: false,
        message: 'Feedback not found'
      } as ApiResponse);
      return;
    }

    res.status(200).json({
      success: true,
      message: 'Feedback retrieved successfully',
      data: feedback
    } as ApiResponse);
  } catch (error: any) {
    console.error('Error getting feedback:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get feedback',
      error: error.message
    } as ApiResponse);
  }
};

export const getUserFeedbacks = async (req: Request, res: Response): Promise<void> => {
  try {
    const { userId } = req.params;
    const { page = 1, limit = 10 } = req.query;

    const feedbacks = await Feedback.find({ userId })
      .sort({ createdAt: -1 })
      .limit(Number(limit) * 1)
      .skip((Number(page) - 1) * Number(limit));

    const total = await Feedback.countDocuments({ userId });

    res.status(200).json({
      success: true,
      message: 'User feedbacks retrieved successfully',
      data: {
        feedbacks,
        pagination: {
          page: Number(page),
          limit: Number(limit),
          total,
          pages: Math.ceil(total / Number(limit))
        }
      }
    } as ApiResponse);
  } catch (error: any) {
    console.error('Error getting user feedbacks:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get user feedbacks',
      error: error.message
    } as ApiResponse);
  }
};

// Helper function to generate comprehensive feedback
async function generateComprehensiveFeedback(interview: any, responses: any[]) {
  const questionFeedbacks = [];
  let totalScore = 0;
  const overallStrengths: string[] = [];
  const overallWeaknesses: string[] = [];
  const recommendations: string[] = [];

  // Analyze each question response
  for (const response of responses) {
    const questionFeedback = analyzeQuestionResponse(response);
    questionFeedbacks.push(questionFeedback);
    totalScore += questionFeedback.score;
  }

  const averageScore = Math.round(totalScore / responses.length);

  // Generate overall strengths and weaknesses
  const speechMetrics = responses.map(r => r.speechAnalysis);
  const avgConfidence = speechMetrics.reduce((sum, m) => sum + m.confidenceScore, 0) / speechMetrics.length;
  const avgResponseTime = speechMetrics.reduce((sum, m) => sum + m.responseTime, 0) / speechMetrics.length;
  const avgFillerWords = speechMetrics.reduce((sum, m) => sum + m.fillerWordsCount, 0) / speechMetrics.length;

  // Strengths
  if (avgConfidence > 80) {
    overallStrengths.push("Demonstrates high confidence in responses");
  }
  if (avgResponseTime < 30) {
    overallStrengths.push("Quick thinking and prompt responses");
  }
  if (avgFillerWords < 3) {
    overallStrengths.push("Clear and articulate communication");
  }

  // Weaknesses
  if (avgConfidence < 60) {
    overallWeaknesses.push("Could improve confidence in delivery");
  }
  if (avgResponseTime > 60) {
    overallWeaknesses.push("Takes time to formulate responses");
  }
  if (avgFillerWords > 5) {
    overallWeaknesses.push("Frequent use of filler words");
  }

  // Recommendations
  recommendations.push("Practice mock interviews to improve confidence");
  recommendations.push("Work on reducing filler words for clearer communication");
  recommendations.push("Prepare specific examples for behavioral questions");
  
  if (interview.interviewType === 'technical') {
    recommendations.push("Review technical concepts relevant to the role");
  }

  return {
    interviewId: interview._id,
    userId: interview.userId,
    overallScore: averageScore,
    strengths: overallStrengths,
    weaknesses: overallWeaknesses,
    questionFeedbacks,
    recommendations
  };
}

function analyzeQuestionResponse(response: any) {
  const { question, response: answer, speechAnalysis, nonVerbalCues } = response;
  
  // Calculate score based on multiple factors
  let score = 0;
  const strengths: string[] = [];
  const improvements: string[] = [];

  // Speech analysis scoring
  score += Math.min(speechAnalysis.confidenceScore * 0.3, 30);
  score += Math.max(0, 20 - speechAnalysis.fillerWordsCount * 2);
  score += Math.min(speechAnalysis.wordCount * 0.5, 20);
  
  // Non-verbal cues scoring
  score += nonVerbalCues.eyeContact * 0.15;
  score += nonVerbalCues.posture * 0.15;

  // Normalize score to 0-100
  score = Math.min(Math.max(score, 0), 100);

  // Generate strengths
  if (speechAnalysis.confidenceScore > 80) {
    strengths.push("Confident delivery");
  }
  if (speechAnalysis.fillerWordsCount < 3) {
    strengths.push("Clear articulation");
  }
  if (nonVerbalCues.eyeContact > 80) {
    strengths.push("Good eye contact");
  }
  if (speechAnalysis.wordCount > 50) {
    strengths.push("Comprehensive response");
  }

  // Generate improvements
  if (speechAnalysis.confidenceScore < 60) {
    improvements.push("Work on building confidence");
  }
  if (speechAnalysis.fillerWordsCount > 5) {
    improvements.push("Reduce use of filler words");
  }
  if (nonVerbalCues.eyeContact < 60) {
    improvements.push("Maintain better eye contact");
  }
  if (speechAnalysis.responseTime > 60) {
    improvements.push("Practice for quicker response formulation");
  }

  // Generate specific feedback
  let feedback = `Your response showed ${speechAnalysis.confidenceScore > 70 ? 'good' : 'moderate'} confidence. `;
  feedback += `Response time was ${speechAnalysis.responseTime < 30 ? 'excellent' : speechAnalysis.responseTime < 60 ? 'good' : 'could be improved'}. `;
  feedback += `Your communication was ${speechAnalysis.fillerWordsCount < 3 ? 'very clear' : 'generally clear but could be more concise'}.`;

  return {
    questionId: response.questionId,
    question,
    score: Math.round(score),
    feedback,
    strengths,
    improvements,
    speechMetrics: speechAnalysis
  };
}