'use client';

import { motion } from 'framer-motion';
import { 
  Award, 
  TrendingUp, 
  TrendingDown, 
  Clock, 
  MessageCircle, 
  Target,
  BarChart3,
  CheckCircle,
  AlertCircle,
  Home,
  Download,
  Share2
} from 'lucide-react';
import { Feedback, Interview } from '@/types';

interface FeedbackReportProps {
  feedback: Feedback;
  interview?: Interview | null;
  onBackToDashboard: () => void;
}

export default function FeedbackReport({ feedback, interview, onBackToDashboard }: FeedbackReportProps) {
  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getScoreBackgroundColor = (score: number) => {
    if (score >= 80) return 'bg-green-100';
    if (score >= 60) return 'bg-yellow-100';
    return 'bg-red-100';
  };

  const getPerformanceLevel = (score: number) => {
    if (score >= 90) return 'Excellent';
    if (score >= 80) return 'Very Good';
    if (score >= 70) return 'Good';
    if (score >= 60) return 'Fair';
    return 'Needs Improvement';
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Interview Feedback Report</h1>
              {interview && (
                <p className="text-gray-600 mt-1">
                  {interview.jobTitle} at {interview.company}
                </p>
              )}
            </div>
            
            <div className="flex items-center space-x-4">
              <button className="flex items-center space-x-2 text-gray-600 hover:text-gray-700 transition-colors">
                <Download className="h-4 w-4" />
                <span>Export PDF</span>
              </button>
              
              <button className="flex items-center space-x-2 text-gray-600 hover:text-gray-700 transition-colors">
                <Share2 className="h-4 w-4" />
                <span>Share</span>
              </button>
              
              <button
                onClick={onBackToDashboard}
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors flex items-center space-x-2"
              >
                <Home className="h-4 w-4" />
                <span>Dashboard</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Overall Score Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="bg-white rounded-2xl shadow-lg p-8 mb-8"
        >
          <div className="text-center">
            <div className={`inline-flex items-center justify-center w-24 h-24 rounded-full mb-4 ${getScoreBackgroundColor(feedback.overallScore)}`}>
              <span className={`text-3xl font-bold ${getScoreColor(feedback.overallScore)}`}>
                {feedback.overallScore}
              </span>
            </div>
            
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              {getPerformanceLevel(feedback.overallScore)}
            </h2>
            
            <p className="text-gray-600 mb-6">
              Your overall interview performance score
            </p>

            <div className="grid md:grid-cols-3 gap-6 max-w-2xl mx-auto">
              <div className="text-center">
                <div className="bg-green-100 rounded-full p-3 w-12 h-12 mx-auto mb-2 flex items-center justify-center">
                  <CheckCircle className="h-6 w-6 text-green-600" />
                </div>
                <p className="text-sm font-medium text-gray-900">{feedback.strengths.length} Strengths</p>
              </div>
              
              <div className="text-center">
                <div className="bg-yellow-100 rounded-full p-3 w-12 h-12 mx-auto mb-2 flex items-center justify-center">
                  <AlertCircle className="h-6 w-6 text-yellow-600" />
                </div>
                <p className="text-sm font-medium text-gray-900">{feedback.weaknesses.length} Areas to Improve</p>
              </div>
              
              <div className="text-center">
                <div className="bg-blue-100 rounded-full p-3 w-12 h-12 mx-auto mb-2 flex items-center justify-center">
                  <Target className="h-6 w-6 text-blue-600" />
                </div>
                <p className="text-sm font-medium text-gray-900">{feedback.recommendations.length} Recommendations</p>
              </div>
            </div>
          </div>
        </motion.div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Question-by-Question Analysis */}
          <div className="lg:col-span-2 space-y-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="bg-white rounded-2xl shadow-lg"
            >
              <div className="p-6 border-b border-gray-100">
                <h3 className="text-xl font-semibold text-gray-900 flex items-center">
                  <MessageCircle className="h-5 w-5 mr-2" />
                  Question-by-Question Analysis
                </h3>
              </div>
              
              <div className="p-6 space-y-6">
                {feedback.questionFeedbacks.map((qf, index) => (
                  <motion.div
                    key={qf.questionId}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.5, delay: 0.1 * index }}
                    className="border border-gray-200 rounded-lg p-6"
                  >
                    <div className="flex justify-between items-start mb-4">
                      <div className="flex-1">
                        <h4 className="font-medium text-gray-900 mb-2">
                          Question {index + 1}
                        </h4>
                        <p className="text-gray-600 text-sm mb-3">{qf.question}</p>
                      </div>
                      
                      <div className={`px-3 py-1 rounded-full text-sm font-medium ${getScoreBackgroundColor(qf.score)} ${getScoreColor(qf.score)}`}>
                        {qf.score}/100
                      </div>
                    </div>

                    <p className="text-gray-700 mb-4">{qf.feedback}</p>

                    {/* Speech Metrics */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                      <div className="text-center p-3 bg-gray-50 rounded-lg">
                        <Clock className="h-4 w-4 text-gray-600 mx-auto mb-1" />
                        <p className="text-xs text-gray-600">Response Time</p>
                        <p className="text-sm font-medium">{qf.speechMetrics.responseTime}s</p>
                      </div>
                      
                      <div className="text-center p-3 bg-gray-50 rounded-lg">
                        <BarChart3 className="h-4 w-4 text-gray-600 mx-auto mb-1" />
                        <p className="text-xs text-gray-600">Confidence</p>
                        <p className="text-sm font-medium">{qf.speechMetrics.confidenceScore}%</p>
                      </div>
                      
                      <div className="text-center p-3 bg-gray-50 rounded-lg">
                        <MessageCircle className="h-4 w-4 text-gray-600 mx-auto mb-1" />
                        <p className="text-xs text-gray-600">Word Count</p>
                        <p className="text-sm font-medium">{qf.speechMetrics.wordCount}</p>
                      </div>
                      
                      <div className="text-center p-3 bg-gray-50 rounded-lg">
                        <TrendingUp className="h-4 w-4 text-gray-600 mx-auto mb-1" />
                        <p className="text-xs text-gray-600">Speech Rate</p>
                        <p className="text-sm font-medium">{qf.speechMetrics.speechRate} wpm</p>
                      </div>
                    </div>

                    {/* Strengths and Improvements */}
                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <h5 className="font-medium text-green-700 mb-2 flex items-center">
                          <CheckCircle className="h-4 w-4 mr-1" />
                          Strengths
                        </h5>
                        <ul className="space-y-1">
                          {qf.strengths.map((strength, idx) => (
                            <li key={idx} className="text-sm text-green-600 bg-green-50 px-2 py-1 rounded">
                              • {strength}
                            </li>
                          ))}
                        </ul>
                      </div>
                      
                      <div>
                        <h5 className="font-medium text-red-700 mb-2 flex items-center">
                          <AlertCircle className="h-4 w-4 mr-1" />
                          Areas for Improvement
                        </h5>
                        <ul className="space-y-1">
                          {qf.improvements.map((improvement, idx) => (
                            <li key={idx} className="text-sm text-red-600 bg-red-50 px-2 py-1 rounded">
                              • {improvement}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </div>

          {/* Summary and Recommendations */}
          <div className="space-y-6">
            {/* Overall Strengths */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="bg-white rounded-2xl shadow-lg"
            >
              <div className="p-6 border-b border-gray-100">
                <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                  <TrendingUp className="h-5 w-5 mr-2 text-green-600" />
                  Key Strengths
                </h3>
              </div>
              
              <div className="p-6">
                <ul className="space-y-3">
                  {feedback.strengths.map((strength, index) => (
                    <li key={index} className="flex items-start space-x-3">
                      <CheckCircle className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
                      <span className="text-gray-700">{strength}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </motion.div>

            {/* Areas for Improvement */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="bg-white rounded-2xl shadow-lg"
            >
              <div className="p-6 border-b border-gray-100">
                <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                  <TrendingDown className="h-5 w-5 mr-2 text-yellow-600" />
                  Areas for Improvement
                </h3>
              </div>
              
              <div className="p-6">
                <ul className="space-y-3">
                  {feedback.weaknesses.map((weakness, index) => (
                    <li key={index} className="flex items-start space-x-3">
                      <AlertCircle className="h-5 w-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                      <span className="text-gray-700">{weakness}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </motion.div>

            {/* Recommendations */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.4 }}
              className="bg-white rounded-2xl shadow-lg"
            >
              <div className="p-6 border-b border-gray-100">
                <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                  <Target className="h-5 w-5 mr-2 text-blue-600" />
                  Recommendations
                </h3>
              </div>
              
              <div className="p-6">
                <ul className="space-y-3">
                  {feedback.recommendations.map((recommendation, index) => (
                    <li key={index} className="flex items-start space-x-3">
                      <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                        <span className="text-blue-600 text-xs font-medium">{index + 1}</span>
                      </div>
                      <span className="text-gray-700">{recommendation}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </motion.div>

            {/* Next Steps */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.5 }}
              className="bg-gradient-to-r from-blue-500 to-indigo-600 rounded-2xl shadow-lg text-white"
            >
              <div className="p-6">
                <h3 className="text-lg font-semibold mb-4 flex items-center">
                  <Award className="h-5 w-5 mr-2" />
                  Keep Improving!
                </h3>
                <p className="text-blue-100 mb-4">
                  Practice makes perfect. Take another interview to track your progress and improve your skills.
                </p>
                <button
                  onClick={onBackToDashboard}
                  className="bg-white text-blue-600 px-4 py-2 rounded-lg font-medium hover:bg-blue-50 transition-colors"
                >
                  Start New Interview
                </button>
              </div>
            </motion.div>
          </div>
        </div>
      </main>
    </div>
  );
}