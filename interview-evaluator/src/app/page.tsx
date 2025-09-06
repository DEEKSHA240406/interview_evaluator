'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Upload, Tag, CheckCircle, BarChart3 } from 'lucide-react';
import UserNameInput from '@/components/UserNameInput';
import InterviewTypeSelection from '@/components/InterviewTypeSelection';
import JobDetailsForm from '@/components/JobDetailsForm';
import Dashboard from '@/components/Dashboard';
import { apiClient } from '@/lib/api';

export default function Home() {
  const [currentStep, setCurrentStep] = useState<'name' | 'type' | 'details' | 'dashboard'>('name');
  const [userData, setUserData] = useState({
    name: '',
    userId: '',
    interviewType: '',
    jobDetails: {}
  });

  const handleNameSubmit = (name: string, userId: string) => {
    setUserData(prev => ({ ...prev, name, userId }));
    setCurrentStep('type');
  };

  const handleTypeSelection = (type: string) => {
    setUserData(prev => ({ ...prev, interviewType: type }));
    setCurrentStep('details');
  };

  const handleJobDetailsSubmit = async (details: any) => {
    setUserData(prev => ({ ...prev, jobDetails: details }));
    
    try {
      // Create the interview
      const interviewData = {
        userId: userData.userId,
        userName: userData.name,
        interviewType: userData.interviewType as 'manual' | 'resume',
        jobTitle: details.jobTitle,
        jobRole: details.jobRole,
        company: details.company,
        description: details.description,
        questions: details.questions,
        resumeFile: details.resumeFile
      };

      const response = await apiClient.createInterview(interviewData);
      
      if (response.success && response.data) {
        // Navigate to the interview session
        window.location.href = `/interview/${response.data._id}`;
      } else {
        console.error('Failed to create interview:', response.message);
        setCurrentStep('dashboard');
      }
    } catch (error) {
      console.error('Error creating interview:', error);
      setCurrentStep('dashboard');
    }
  };

  const showDashboard = () => {
    setCurrentStep('dashboard');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <h1 className="text-2xl font-bold text-gray-900">Interview Evaluator</h1>
            {userData.name && (
              <button
                onClick={showDashboard}
                className="flex items-center space-x-2 text-blue-600 hover:text-blue-700 transition-colors"
              >
                <BarChart3 className="h-5 w-5" />
                <span>View Dashboard</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {currentStep === 'name' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            {/* Hero Section */}
            <div className="text-center mb-12">
              <h2 className="text-4xl font-bold text-gray-900 mb-4">
                Master Your Interview Skills
              </h2>
              <p className="text-xl text-gray-600 max-w-3xl mx-auto mb-8">
                Practice with AI-powered interview simulation, get personalized questions based on 
                your resume, and receive detailed performance analytics to improve your interview 
                confidence.
              </p>
              
              {/* Feature Icons */}
              <div className="flex justify-center space-x-8 mb-12">
                <div className="flex items-center space-x-2 text-green-600">
                  <CheckCircle className="h-6 w-6" />
                  <span className="font-medium">AI-Generated Questions</span>
                </div>
                <div className="flex items-center space-x-2 text-green-600">
                  <CheckCircle className="h-6 w-6" />
                  <span className="font-medium">Real-time Feedback</span>
                </div>
                <div className="flex items-center space-x-2 text-green-600">
                  <CheckCircle className="h-6 w-6" />
                  <span className="font-medium">Performance Analytics</span>
                </div>
              </div>
            </div>

            <UserNameInput onSubmit={handleNameSubmit} />
          </motion.div>
        )}

        {currentStep === 'type' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">
                Choose Your Interview Style
              </h2>
            </div>
            <InterviewTypeSelection onSelect={handleTypeSelection} />
          </motion.div>
        )}

        {currentStep === 'details' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <JobDetailsForm
              interviewType={userData.interviewType}
              onSubmit={handleJobDetailsSubmit}
            />
          </motion.div>
        )}

        {currentStep === 'dashboard' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <Dashboard 
              userId={userData.userId} 
              userName={userData.name}
              onStartNewInterview={() => setCurrentStep('type')}
            />
          </motion.div>
        )}
      </main>
    </div>
  );
}