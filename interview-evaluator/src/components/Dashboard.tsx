'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Plus, 
  Calendar, 
  Clock, 
  TrendingUp, 
  Award, 
  FileText, 
  BarChart3,
  Eye,
  Trash2
} from 'lucide-react';
import { apiClient } from '@/lib/api';
import { Interview, Feedback } from '@/types';

interface DashboardProps {
  userId: string;
  userName: string;
  onStartNewInterview: () => void;
}

export default function Dashboard({ userId, userName, onStartNewInterview }: DashboardProps) {
  const [interviews, setInterviews] = useState<Interview[]>([]);
  const [feedbacks, setFeedbacks] = useState<Feedback[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalInterviews: 0,
    completedInterviews: 0,
    averageScore: 0,
    lastInterviewDate: null as string | null
  });

  useEffect(() => {
    loadDashboardData();
  }, [userId]);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      
      // Load interviews and feedbacks in parallel
      const [interviewsResponse, feedbacksResponse] = await Promise.all([
        apiClient.getUserInterviews(userId, { limit: 10 }),
        apiClient.getUserFeedbacks(userId, { limit: 10 })
      ]);

      if (interviewsResponse.success && interviewsResponse.data) {
        setInterviews(interviewsResponse.data.interviews);
      }

      if (feedbacksResponse.success && feedbacksResponse.data) {
        setFeedbacks(feedbacksResponse.data.feedbacks);
      }

      // Calculate stats
      calculateStats(
        interviewsResponse.data?.interviews || [],
        feedbacksResponse.data?.feedbacks || []
      );
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = (interviewsList: Interview[], feedbacksList: Feedback[]) => {
    const completed = interviewsList.filter(i => i.status === 'completed');
    const averageScore = feedbacksList.length > 0
      ? feedbacksList.reduce((sum, f) => sum + f.overallScore, 0) / feedbacksList.length
      : 0;
    
    const lastInterview = interviewsList.length > 0 ? interviewsList[0].createdAt : null;

    setStats({
      totalInterviews: interviewsList.length,
      completedInterviews: completed.length,
      averageScore: Math.round(averageScore),
      lastInterviewDate: lastInterview
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'text-green-600 bg-green-100';
      case 'in-progress': return 'text-blue-600 bg-blue-100';
      case 'pending': return 'text-yellow-600 bg-yellow-100';
      case 'cancelled': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">Welcome back, {userName}!</h2>
          <p className="text-gray-600 mt-1">Track your interview progress and improve your skills</p>
        </div>
        <button
          onClick={onStartNewInterview}
          className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-6 rounded-lg transition-colors flex items-center space-x-2"
        >
          <Plus className="h-5 w-5" />
          <span>New Interview</span>
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="bg-white rounded-lg shadow-md p-6 border border-gray-100"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm">Total Interviews</p>
              <p className="text-2xl font-bold text-gray-900">{stats.totalInterviews}</p>
            </div>
            <FileText className="h-8 w-8 text-blue-600" />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="bg-white rounded-lg shadow-md p-6 border border-gray-100"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm">Completed</p>
              <p className="text-2xl font-bold text-gray-900">{stats.completedInterviews}</p>
            </div>
            <Award className="h-8 w-8 text-green-600" />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="bg-white rounded-lg shadow-md p-6 border border-gray-100"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm">Average Score</p>
              <p className={`text-2xl font-bold ${getScoreColor(stats.averageScore)}`}>
                {stats.averageScore}%
              </p>
            </div>
            <TrendingUp className="h-8 w-8 text-indigo-600" />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="bg-white rounded-lg shadow-md p-6 border border-gray-100"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm">Last Interview</p>
              <p className="text-sm font-medium text-gray-900">
                {stats.lastInterviewDate 
                  ? new Date(stats.lastInterviewDate).toLocaleDateString()
                  : 'None yet'
                }
              </p>
            </div>
            <Clock className="h-8 w-8 text-purple-600" />
          </div>
        </motion.div>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Recent Interviews */}
        <div className="lg:col-span-2">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="bg-white rounded-lg shadow-md border border-gray-100"
          >
            <div className="p-6 border-b border-gray-100">
              <h3 className="text-lg font-semibold text-gray-900">Recent Interviews</h3>
            </div>
            
            <div className="divide-y divide-gray-100">
              {interviews.length === 0 ? (
                <div className="p-6 text-center">
                  <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600">No interviews yet</p>
                  <p className="text-sm text-gray-500">Start your first interview to see it here</p>
                </div>
              ) : (
                interviews.map((interview) => (
                  <div key={interview._id} className="p-6 hover:bg-gray-50 transition-colors">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <h4 className="font-medium text-gray-900">
                          {interview.jobTitle} at {interview.company}
                        </h4>
                        <p className="text-sm text-gray-600 mt-1">
                          {interview.jobRole} • {interview.interviewType} interview
                        </p>
                        <div className="flex items-center space-x-4 mt-2">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(interview.status)}`}>
                            {interview.status}
                          </span>
                          <span className="text-xs text-gray-500 flex items-center">
                            <Calendar className="h-3 w-3 mr-1" />
                            {formatDate(interview.createdAt)}
                          </span>
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        {interview.status === 'completed' && (
                          <button className="p-2 text-blue-600 hover:text-blue-700 transition-colors">
                            <Eye className="h-4 w-4" />
                          </button>
                        )}
                        <button className="p-2 text-red-600 hover:text-red-700 transition-colors">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </motion.div>
        </div>

        {/* Performance Overview */}
        <div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.5 }}
            className="bg-white rounded-lg shadow-md border border-gray-100"
          >
            <div className="p-6 border-b border-gray-100">
              <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                <BarChart3 className="h-5 w-5 mr-2" />
                Performance Overview
              </h3>
            </div>
            
            <div className="p-6">
              {feedbacks.length === 0 ? (
                <div className="text-center">
                  <BarChart3 className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600">No performance data yet</p>
                  <p className="text-sm text-gray-500">Complete an interview to see your analytics</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {feedbacks.slice(0, 3).map((feedback) => (
                    <div key={feedback._id} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium text-gray-900">
                          Latest Interview
                        </span>
                        <span className={`text-lg font-bold ${getScoreColor(feedback.overallScore)}`}>
                          {feedback.overallScore}%
                        </span>
                      </div>
                      
                      <div className="space-y-2">
                        {feedback.strengths.slice(0, 2).map((strength, index) => (
                          <p key={index} className="text-xs text-green-600 bg-green-50 px-2 py-1 rounded">
                            ✓ {strength}
                          </p>
                        ))}
                        {feedback.weaknesses.slice(0, 1).map((weakness, index) => (
                          <p key={index} className="text-xs text-red-600 bg-red-50 px-2 py-1 rounded">
                            ⚠ {weakness}
                          </p>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}