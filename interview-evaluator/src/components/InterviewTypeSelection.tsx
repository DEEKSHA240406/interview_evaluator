'use client';

import { motion } from 'framer-motion';
import { Upload, Edit3, CheckCircle } from 'lucide-react';

interface InterviewTypeSelectionProps {
  onSelect: (type: 'manual' | 'resume') => void;
}

export default function InterviewTypeSelection({ onSelect }: InterviewTypeSelectionProps) {
  const interviewTypes = [
    {
      id: 'resume',
      title: 'Upload Resume',
      description: 'Upload your PDF resume and let our AI generate personalized interview questions based on your experience, skills, and background.',
      icon: Upload,
      features: [
        'Personalized questions',
        'Skills-based assessment',
        'Experience-focused'
      ],
      color: 'blue',
      recommended: true
    },
    {
      id: 'manual',
      title: 'Manual Setup',
      description: 'Set up your interview manually by choosing from our curated question bank or entering your own custom interview questions.',
      icon: Edit3,
      features: [
        'Custom questions',
        'Question bank access',
        'Full control'
      ],
      color: 'indigo',
      recommended: false
    }
  ];

  return (
    <div className="max-w-4xl mx-auto">
      <div className="grid md:grid-cols-2 gap-8">
        {interviewTypes.map((type, index) => (
          <motion.div
            key={type.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: index * 0.1 }}
            className="relative"
          >
            {type.recommended && (
              <div className="absolute -top-3 left-1/2 transform -translate-x-1/2 z-10">
                <span className="bg-green-500 text-white px-3 py-1 rounded-full text-sm font-medium">
                  Recommended
                </span>
              </div>
            )}
            
            <div
              onClick={() => onSelect(type.id as 'manual' | 'resume')}
              className={`
                relative bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 cursor-pointer 
                border-2 hover:border-${type.color}-500 p-8 h-full group
                ${type.recommended ? 'border-green-200' : 'border-gray-200'}
              `}
            >
              <div className="text-center mb-6">
                <div className={`inline-flex items-center justify-center w-16 h-16 bg-${type.color}-100 rounded-full mb-4 group-hover:scale-110 transition-transform`}>
                  <type.icon className={`h-8 w-8 text-${type.color}-600`} />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-2">
                  {type.title}
                </h3>
                <p className="text-gray-600 leading-relaxed">
                  {type.description}
                </p>
              </div>

              <div className="space-y-3 mb-6">
                {type.features.map((feature, idx) => (
                  <div key={idx} className="flex items-center space-x-3">
                    <CheckCircle className="h-5 w-5 text-green-500 flex-shrink-0" />
                    <span className="text-gray-700">{feature}</span>
                  </div>
                ))}
              </div>

              <div className="mt-auto">
                <button className={`
                  w-full bg-${type.color}-600 hover:bg-${type.color}-700 text-white font-medium 
                  py-3 px-6 rounded-lg transition-colors group-hover:scale-105 transform duration-200
                `}>
                  Choose This Option
                </button>
              </div>

              {/* Hover effect overlay */}
              <div className={`
                absolute inset-0 bg-gradient-to-r from-${type.color}-500/5 to-${type.color}-600/5 
                rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none
              `} />
            </div>
          </motion.div>
        ))}
      </div>

      <div className="text-center mt-8">
        <p className="text-gray-500 text-sm">
          Don't worry, you can always try the other option later from your dashboard
        </p>
      </div>
    </div>
  );
}