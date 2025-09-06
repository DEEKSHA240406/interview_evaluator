import { Request, Response } from 'express';
import Interview from '../models/Interview';
import QuestionResponse from '../models/QuestionResponse';
import { ApiResponse } from '../types';

export const createInterview = async (req: Request, res: Response): Promise<void> => {
  try {
    const { 
      userId, 
      userName, 
      interviewType, 
      jobTitle, 
      jobRole, 
      company, 
      description, 
      questions,
      resumeFile 
    } = req.body;

    // Validate required fields
    if (!userId || !userName || !interviewType || !jobTitle || !jobRole || !company) {
      res.status(400).json({
        success: false,
        message: 'Missing required fields: userId, userName, interviewType, jobTitle, jobRole, company'
      } as ApiResponse);
      return;
    }

    if (!questions || !Array.isArray(questions) || questions.length === 0) {
      res.status(400).json({
        success: false,
        message: 'At least one question is required'
      } as ApiResponse);
      return;
    }

    // Create new interview
    const interview = new Interview({
      userId,
      userName,
      interviewType,
      jobTitle,
      jobRole,
      company,
      description,
      questions,
      resumeFile,
      status: 'pending'
    });

    await interview.save();

    res.status(201).json({
      success: true,
      message: 'Interview created successfully',
      data: interview
    } as ApiResponse);
  } catch (error: any) {
    console.error('Error creating interview:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create interview',
      error: error.message
    } as ApiResponse);
  }
};

export const getInterview = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    
    const interview = await Interview.findById(id);
    if (!interview) {
      res.status(404).json({
        success: false,
        message: 'Interview not found'
      } as ApiResponse);
      return;
    }

    res.status(200).json({
      success: true,
      message: 'Interview retrieved successfully',
      data: interview
    } as ApiResponse);
  } catch (error: any) {
    console.error('Error getting interview:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get interview',
      error: error.message
    } as ApiResponse);
  }
};

export const getUserInterviews = async (req: Request, res: Response): Promise<void> => {
  try {
    const { userId } = req.params;
    const { page = 1, limit = 10, status } = req.query;

    const query: any = { userId };
    if (status) {
      query.status = status;
    }

    const interviews = await Interview.find(query)
      .sort({ createdAt: -1 })
      .limit(Number(limit) * 1)
      .skip((Number(page) - 1) * Number(limit));

    const total = await Interview.countDocuments(query);

    res.status(200).json({
      success: true,
      message: 'Interviews retrieved successfully',
      data: {
        interviews,
        pagination: {
          page: Number(page),
          limit: Number(limit),
          total,
          pages: Math.ceil(total / Number(limit))
        }
      }
    } as ApiResponse);
  } catch (error: any) {
    console.error('Error getting user interviews:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get interviews',
      error: error.message
    } as ApiResponse);
  }
};

export const updateInterviewStatus = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!['pending', 'in-progress', 'completed', 'cancelled'].includes(status)) {
      res.status(400).json({
        success: false,
        message: 'Invalid status. Must be one of: pending, in-progress, completed, cancelled'
      } as ApiResponse);
      return;
    }

    const updateData: any = { status };
    
    if (status === 'in-progress') {
      updateData.startedAt = new Date();
    } else if (status === 'completed') {
      updateData.completedAt = new Date();
    }

    const interview = await Interview.findByIdAndUpdate(
      id,
      updateData,
      { new: true }
    );

    if (!interview) {
      res.status(404).json({
        success: false,
        message: 'Interview not found'
      } as ApiResponse);
      return;
    }

    res.status(200).json({
      success: true,
      message: 'Interview status updated successfully',
      data: interview
    } as ApiResponse);
  } catch (error: any) {
    console.error('Error updating interview status:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update interview status',
      error: error.message
    } as ApiResponse);
  }
};

export const deleteInterview = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;

    const interview = await Interview.findByIdAndDelete(id);
    if (!interview) {
      res.status(404).json({
        success: false,
        message: 'Interview not found'
      } as ApiResponse);
      return;
    }

    // Also delete associated question responses
    await QuestionResponse.deleteMany({ interviewId: id });

    res.status(200).json({
      success: true,
      message: 'Interview deleted successfully'
    } as ApiResponse);
  } catch (error: any) {
    console.error('Error deleting interview:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete interview',
      error: error.message
    } as ApiResponse);
  }
};