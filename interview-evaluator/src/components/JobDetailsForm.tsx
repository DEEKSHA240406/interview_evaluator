'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Upload, Plus, Trash2, Sparkles, ArrowRight } from 'lucide-react';
import { apiClient } from '@/lib/api';

interface JobDetailsFormProps {
  interviewType: string;
  onSubmit: (details: any) => void;
}

export default function JobDetailsForm({ interviewType, onSubmit }: JobDetailsFormProps) {
  const [formData, setFormData] = useState({
    jobTitle: '',
    jobRole: '',
    company: '',
    description: '',
    questions: ['']
  });
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [generatingQuestions, setGeneratingQuestions] = useState(false);
  const [error, setError] = useState('');

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleQuestionChange = (index: number, value: string) => {
    const newQuestions = [...formData.questions];
    newQuestions[index] = value;
    setFormData(prev => ({
      ...prev,
      questions: newQuestions
    }));
  };

  const addQuestion = () => {
    setFormData(prev => ({
      ...prev,
      questions: [...prev.questions, '']
    }));
  };

  const removeQuestion = (index: number) => {
    if (formData.questions.length > 1) {
      const newQuestions = formData.questions.filter((_, i) => i !== index);
      setFormData(prev => ({
        ...prev,
        questions: newQuestions
      }));
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type === 'application/pdf') {
      setResumeFile(file);
      setError('');
    } else {
      setError('Please upload a PDF file');
    }
  };

  const generateQuestions = async () => {
    if (!formData.jobTitle || !formData.jobRole) {
      setError('Please fill in job title and role first');
      return;
    }

    setGeneratingQuestions(true);
    setError('');

    try {
      let response;
      
      if (interviewType === 'resume' && resumeFile) {
        // For resume-based, we'd need to extract text from PDF
        // For now, using a placeholder text
        response = await apiClient.generateResumeBasedQuestions({
          resumeText: 'Sample resume text', // In production, extract from PDF
          jobTitle: formData.jobTitle,
          jobRole: formData.jobRole,
          questionCount: 5
        });
      } else {
        response = await apiClient.generateQuestions({
          jobTitle: formData.jobTitle,
          jobRole: formData.jobRole,
          company: formData.company,
          questionCount: 5,
          categories: ['general', 'technical', 'behavioral']
        });
      }

      if (response.success && response.data) {
        setFormData(prev => ({
          ...prev,
          questions: response.data.questions
        }));
      } else {
        setError('Failed to generate questions');
      }
    } catch (err: any) {
      setError(err.message || 'Failed to generate questions');
    } finally {
      setGeneratingQuestions(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.jobTitle || !formData.jobRole || !formData.company) {
      setError('Please fill in all required fields');
      return;
    }

    if (interviewType === 'resume' && !resumeFile) {
      setError('Please upload your resume');
      return;
    }

    if (interviewType === 'manual' && formData.questions.every(q => !q.trim())) {
      setError('Please add at least one question');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const submitData = {
        ...formData,
        questions: formData.questions.filter(q => q.trim()),
        resumeFile: resumeFile?.name || undefined
      };
      
      onSubmit(submitData);
    } catch (err: any) {
      setError(err.message || 'An error occurred');
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="bg-white rounded-2xl shadow-xl p-8 border border-gray-100"
      >
        <div className="text-center mb-8">
          <h3 className="text-2xl font-bold text-gray-900 mb-2">
            {interviewType === 'resume' ? 'Upload Resume & Job Details' : 'Job Details & Questions'}
          </h3>
          <p className="text-gray-600">
            {interviewType === 'resume' 
              ? 'Provide your resume and job details for personalized questions'
              : 'Enter job details and customize your interview questions'
            }
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Resume Upload (for resume type) */}
          {interviewType === 'resume' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Upload Resume (PDF) *
              </label>
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-blue-500 transition-colors">
                <Upload className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <div className="space-y-2">
                  <p className="text-gray-600">
                    {resumeFile ? resumeFile.name : 'Click to upload or drag and drop'}
                  </p>
                  <p className="text-sm text-gray-500">PDF files only, max 10MB</p>
                </div>
                <input
                  type="file"
                  accept=".pdf"
                  onChange={handleFileUpload}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
              </div>
            </div>
          )}

          {/* Job Details */}
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="jobTitle" className="block text-sm font-medium text-gray-700 mb-2">
                Job Title *
              </label>
              <input
                type="text"
                id="jobTitle"
                value={formData.jobTitle}
                onChange={(e) => handleInputChange('jobTitle', e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="e.g. Senior Software Engineer"
                required
              />
            </div>

            <div>
              <label htmlFor="jobRole" className="block text-sm font-medium text-gray-700 mb-2">
                Job Role *
              </label>
              <input
                type="text"
                id="jobRole"
                value={formData.jobRole}
                onChange={(e) => handleInputChange('jobRole', e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="e.g. Full Stack Developer"
                required
              />
            </div>
          </div>

          <div>
            <label htmlFor="company" className="block text-sm font-medium text-gray-700 mb-2">
              Company *
            </label>
            <input
              type="text"
              id="company"
              value={formData.company}
              onChange={(e) => handleInputChange('company', e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="e.g. Google, Microsoft, Startup Inc."
              required
            />
          </div>

          <div>
            <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
              Job Description (Optional)
            </label>
            <textarea
              id="description"
              value={formData.description}
              onChange={(e) => handleInputChange('description', e.target.value)}
              rows={3}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Paste the job description here for more targeted questions..."
            />
          </div>

          {/* Questions Section (for manual type) */}
          {interviewType === 'manual' && (
            <div>
              <div className="flex items-center justify-between mb-4">
                <label className="block text-sm font-medium text-gray-700">
                  Interview Questions
                </label>
                <button
                  type="button"
                  onClick={generateQuestions}
                  disabled={generatingQuestions}
                  className="flex items-center space-x-2 text-blue-600 hover:text-blue-700 transition-colors disabled:opacity-50"
                >
                  <Sparkles className="h-4 w-4" />
                  <span>{generatingQuestions ? 'Generating...' : 'AI Generate'}</span>
                </button>
              </div>

              <div className="space-y-3">
                {formData.questions.map((question, index) => (
                  <div key={index} className="flex space-x-2">
                    <input
                      type="text"
                      value={question}
                      onChange={(e) => handleQuestionChange(index, e.target.value)}
                      className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder={`Question ${index + 1}`}
                    />
                    {formData.questions.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeQuestion(index)}
                        className="px-3 py-3 text-red-600 hover:text-red-700 transition-colors"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={addQuestion}
                className="mt-3 flex items-center space-x-2 text-blue-600 hover:text-blue-700 transition-colors"
              >
                <Plus className="h-4 w-4" />
                <span>Add Another Question</span>
              </button>
            </div>
          )}

          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-red-50 border border-red-200 rounded-lg p-3"
            >
              <p className="text-red-600 text-sm">{error}</p>
            </motion.div>
          )}

          <div className="flex space-x-4">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-medium py-3 px-6 rounded-lg transition-colors flex items-center justify-center space-x-2"
            >
              {loading ? (
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
              ) : (
                <>
                  <span>Start Interview</span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}