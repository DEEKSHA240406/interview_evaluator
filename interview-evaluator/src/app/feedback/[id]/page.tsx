'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import FeedbackReport from '@/components/FeedbackReport';
import { apiClient } from '@/lib/api';
import { Feedback, Interview } from '@/types';

export default function FeedbackPage() {
  const params = useParams();
  const router = useRouter();
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [interview, setInterview] = useState<Interview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (params.id) {
      loadFeedbackData(params.id as string);
    }
  }, [params.id]);

  const loadFeedbackData = async (interviewId: string) => {
    try {
      // Load feedback and interview data in parallel
      const [feedbackResponse, interviewResponse] = await Promise.all([
        apiClient.getFeedback(interviewId),
        apiClient.getInterview(interviewId)
      ]);

      if (feedbackResponse.success && feedbackResponse.data) {
        setFeedback(feedbackResponse.data);
      } else {
        setError('Feedback not found');
      }

      if (interviewResponse.success && interviewResponse.data) {
        setInterview(interviewResponse.data);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to load feedback');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Generating your feedback report...</p>
        </div>
      </div>
    );
  }

  if (error || !feedback) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="bg-red-100 rounded-full p-3 w-16 h-16 mx-auto mb-4 flex items-center justify-center">
            <span className="text-red-600 text-2xl">!</span>
          </div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Feedback Not Available</h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={() => router.push('/')}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg transition-colors"
          >
            Go Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <FeedbackReport 
        feedback={feedback}
        interview={interview}
        onBackToDashboard={() => router.push('/')}
      />
    </div>
  );
}