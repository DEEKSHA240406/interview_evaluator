import { Request, Response } from 'express';
import User from '../models/User';
import { ApiResponse } from '../types';

export const createUser = async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, email } = req.body;

    // Validate required fields
    if (!name) {
      res.status(400).json({
        success: false,
        message: 'Name is required'
      } as ApiResponse);
      return;
    }

    // Check if user with email already exists (if email provided)
    if (email) {
      const existingUser = await User.findOne({ email });
      if (existingUser) {
        res.status(200).json({
          success: true,
          message: 'User retrieved successfully',
          data: existingUser
        } as ApiResponse);
        return;
      }
    }

    // Create new user
    const user = new User({ name, email });
    await user.save();

    res.status(201).json({
      success: true,
      message: 'User created successfully',
      data: user
    } as ApiResponse);
  } catch (error: any) {
    console.error('Error creating user:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create user',
      error: error.message
    } as ApiResponse);
  }
};

export const getUser = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    
    const user = await User.findById(id);
    if (!user) {
      res.status(404).json({
        success: false,
        message: 'User not found'
      } as ApiResponse);
      return;
    }

    res.status(200).json({
      success: true,
      message: 'User retrieved successfully',
      data: user
    } as ApiResponse);
  } catch (error: any) {
    console.error('Error getting user:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get user',
      error: error.message
    } as ApiResponse);
  }
};

export const getUserByName = async (req: Request, res: Response): Promise<void> => {
  try {
    const { name } = req.params;
    
    const user = await User.findOne({ name: new RegExp(name, 'i') });
    if (!user) {
      res.status(404).json({
        success: false,
        message: 'User not found'
      } as ApiResponse);
      return;
    }

    res.status(200).json({
      success: true,
      message: 'User retrieved successfully',
      data: user
    } as ApiResponse);
  } catch (error: any) {
    console.error('Error getting user by name:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get user',
      error: error.message
    } as ApiResponse);
  }
};