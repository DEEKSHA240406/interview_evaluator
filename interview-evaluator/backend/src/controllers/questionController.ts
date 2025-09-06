import { Request, Response } from 'express';
import Question from '../models/Question';
import QuestionResponse from '../models/QuestionResponse';
import { ApiResponse, ISpeechAnalysis } from '../types';

// Predefined questions for different categories and roles
const defaultQuestions = {
  general: [
    "Tell me about yourself and your background.",
    "What are your greatest strengths and weaknesses?",
    "Where do you see yourself in 5 years?",
    "Why are you interested in this position?",
    "What motivates you in your work?"
  ],
  technical: [
    "Explain a challenging technical problem you've solved.",
    "How do you stay updated with the latest technologies?",
    "Describe your experience with [relevant technology].",
    "How do you approach debugging and troubleshooting?",
    "What's your preferred development methodology and why?"
  ],
  behavioral: [
    "Describe a time when you had to work under pressure.",
    "Tell me about a conflict you had with a colleague and how you resolved it.",
    "Give an example of when you showed leadership skills.",
    "Describe a time when you failed and what you learned from it.",
    "How do you handle feedback and criticism?"
  ],
  situational: [
    "How would you handle a situation where you disagree with your manager?",
    "What would you do if you were assigned a task you've never done before?",
    "How would you prioritize multiple urgent projects?",
    "What would you do if you discovered a mistake in your work after submission?",
    "How would you handle a difficult client or stakeholder?"
  ]
};

export const generateQuestions = async (req: Request, res: Response): Promise<void> => {
  try {
    const { jobTitle, jobRole, company, questionCount = 5, categories } = req.body;

    if (!jobTitle || !jobRole) {
      res.status(400).json({
        success: false,
        message: 'Job title and role are required'
      } as ApiResponse);
      return;
    }

    let selectedCategories = categories || ['general', 'technical', 'behavioral'];
    let questions: string[] = [];

    // Generate questions based on categories
    for (const category of selectedCategories) {
      if (defaultQuestions[category as keyof typeof defaultQuestions]) {
        const categoryQuestions = defaultQuestions[category as keyof typeof defaultQuestions];
        const questionsToAdd = Math.ceil(questionCount / selectedCategories.length);
        questions.push(...categoryQuestions.slice(0, questionsToAdd));
      }
    }

    // Add role-specific questions
    const roleSpecificQuestions = generateRoleSpecificQuestions(jobTitle, jobRole);
    questions = [...questions.slice(0, questionCount - 2), ...roleSpecificQuestions.slice(0, 2)];

    // Ensure we don't exceed the requested count
    questions = questions.slice(0, questionCount);

    res.status(200).json({
      success: true,
      message: 'Questions generated successfully',
      data: {
        questions,
        metadata: {
          jobTitle,
          jobRole,
          company,
          categories: selectedCategories,
          totalQuestions: questions.length
        }
      }
    } as ApiResponse);
  } catch (error: any) {
    console.error('Error generating questions:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to generate questions',
      error: error.message
    } as ApiResponse);
  }
};

export const generateResumeBasedQuestions = async (req: Request, res: Response): Promise<void> => {
  try {
    const { resumeText, jobTitle, jobRole, questionCount = 5 } = req.body;

    if (!resumeText || !jobTitle || !jobRole) {
      res.status(400).json({
        success: false,
        message: 'Resume text, job title, and role are required'
      } as ApiResponse);
      return;
    }

    // Analyze resume and generate relevant questions
    const questions = analyzeResumeAndGenerateQuestions(resumeText, jobTitle, jobRole, questionCount);

    res.status(200).json({
      success: true,
      message: 'Resume-based questions generated successfully',
      data: {
        questions,
        metadata: {
          jobTitle,
          jobRole,
          totalQuestions: questions.length,
          resumeAnalyzed: true
        }
      }
    } as ApiResponse);
  } catch (error: any) {
    console.error('Error generating resume-based questions:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to generate resume-based questions',
      error: error.message
    } as ApiResponse);
  }
};

export const saveQuestionResponse = async (req: Request, res: Response): Promise<void> => {
  try {
    const {
      interviewId,
      questionId,
      question,
      response,
      audioData,
      videoData,
      speechAnalysis,
      nonVerbalCues
    } = req.body;

    // Validate required fields
    if (!interviewId || !questionId || !question || !response) {
      res.status(400).json({
        success: false,
        message: 'Missing required fields: interviewId, questionId, question, response'
      } as ApiResponse);
      return;
    }

    // Create question response
    const questionResponse = new QuestionResponse({
      interviewId,
      questionId,
      question,
      response,
      audioData,
      videoData,
      speechAnalysis: speechAnalysis || generateMockSpeechAnalysis(response),
      nonVerbalCues: nonVerbalCues || generateMockNonVerbalCues(),
      timestamp: new Date()
    });

    await questionResponse.save();

    res.status(201).json({
      success: true,
      message: 'Question response saved successfully',
      data: questionResponse
    } as ApiResponse);
  } catch (error: any) {
    console.error('Error saving question response:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to save question response',
      error: error.message
    } as ApiResponse);
  }
};

export const getInterviewResponses = async (req: Request, res: Response): Promise<void> => {
  try {
    const { interviewId } = req.params;

    const responses = await QuestionResponse.find({ interviewId }).sort({ timestamp: 1 });

    res.status(200).json({
      success: true,
      message: 'Interview responses retrieved successfully',
      data: responses
    } as ApiResponse);
  } catch (error: any) {
    console.error('Error getting interview responses:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get interview responses',
      error: error.message
    } as ApiResponse);
  }
};

// Helper functions
function generateRoleSpecificQuestions(jobTitle: string, jobRole: string): string[] {
  const role = jobRole.toLowerCase();
  const title = jobTitle.toLowerCase();

  const roleQuestions: { [key: string]: string[] } = {
    'developer': [
      `What programming languages are you most comfortable with for ${jobTitle} role?`,
      `How would you approach building a scalable system for ${jobTitle} position?`
    ],
    'manager': [
      `How do you motivate and manage a team in ${jobTitle} role?`,
      `Describe your experience with project management in ${title} positions.`
    ],
    'designer': [
      `What's your design process for ${jobTitle} projects?`,
      `How do you handle design feedback and iterate on ${title} work?`
    ],
    'analyst': [
      `How do you approach data analysis for ${jobTitle} role?`,
      `What tools do you use for ${title} analysis and reporting?`
    ]
  };

  for (const [key, questions] of Object.entries(roleQuestions)) {
    if (role.includes(key) || title.includes(key)) {
      return questions;
    }
  }

  return [
    `What specific skills make you a good fit for the ${jobTitle} position?`,
    `How would you contribute to our team in the ${jobRole} role?`
  ];
}

function analyzeResumeAndGenerateQuestions(resumeText: string, jobTitle: string, jobRole: string, count: number): string[] {
  // Simple keyword extraction and question generation
  const keywords = extractKeywords(resumeText);
  const questions: string[] = [];

  // Add experience-based questions
  questions.push(`I see you have experience with ${keywords.slice(0, 3).join(', ')}. Can you elaborate on a specific project?`);
  questions.push(`Tell me about your experience in ${jobRole} and how it relates to this ${jobTitle} position.`);

  // Add skill-based questions
  if (keywords.length > 0) {
    questions.push(`How would you apply your ${keywords[0]} skills in this role?`);
  }

  // Add general questions
  questions.push(`What achievement from your resume are you most proud of?`);
  questions.push(`How has your background prepared you for this ${jobTitle} opportunity?`);

  return questions.slice(0, count);
}

function extractKeywords(text: string): string[] {
  // Simple keyword extraction - in production, use more sophisticated NLP
  const commonSkills = [
    'javascript', 'python', 'java', 'react', 'node', 'aws', 'docker', 'kubernetes',
    'mongodb', 'postgresql', 'machine learning', 'data analysis', 'project management',
    'leadership', 'agile', 'scrum', 'git', 'ci/cd', 'microservices', 'api'
  ];

  const foundSkills = commonSkills.filter(skill => 
    text.toLowerCase().includes(skill.toLowerCase())
  );

  return foundSkills.slice(0, 5);
}

function generateMockSpeechAnalysis(response: string): ISpeechAnalysis {
  const wordCount = response.split(' ').length;
  const responseTime = Math.max(wordCount * 0.5, 10); // Estimate based on word count
  
  return {
    responseTime,
    hesitationCount: Math.floor(Math.random() * 3),
    fillerWordsCount: Math.floor(wordCount * 0.1),
    confidenceScore: Math.floor(Math.random() * 30) + 70, // 70-100
    emotionalTone: ['confident', 'neutral', 'positive'][Math.floor(Math.random() * 3)],
    wordCount,
    speechRate: Math.floor(wordCount / (responseTime / 60)), // words per minute
    pauseDuration: Math.floor(Math.random() * 5) + 2
  };
}

function generateMockNonVerbalCues() {
  return {
    eyeContact: Math.floor(Math.random() * 30) + 70, // 70-100
    posture: Math.floor(Math.random() * 20) + 80, // 80-100
    facialExpressions: ['confident', 'neutral', 'smile'][Math.floor(Math.random() * 3)],
    gestures: Math.floor(Math.random() * 40) + 60 // 60-100
  };
}