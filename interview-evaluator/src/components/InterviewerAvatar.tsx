'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

const avatarExpressions = [
  '😊', '🤔', '👍', '📝', '💭', '✨'
];

export default function InterviewerAvatar() {
  const [currentExpression, setCurrentExpression] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentExpression(prev => (prev + 1) % avatarExpressions.length);
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="relative">
      {/* Avatar Container */}
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="w-24 h-24 mx-auto bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center shadow-lg"
      >
        {/* Animated 2D Character */}
        <motion.div
          key={currentExpression}
          initial={{ scale: 0.8, rotate: -10 }}
          animate={{ scale: 1, rotate: 0 }}
          exit={{ scale: 0.8, rotate: 10 }}
          transition={{ duration: 0.3 }}
          className="text-3xl"
        >
          {avatarExpressions[currentExpression]}
        </motion.div>
        
        {/* Pulse Animation */}
        <motion.div
          animate={{ 
            scale: [1, 1.1, 1],
            opacity: [0.3, 0.6, 0.3]
          }}
          transition={{ 
            duration: 2,
            repeat: Infinity,
            ease: "easeInOut"
          }}
          className="absolute inset-0 bg-blue-400 rounded-full -z-10"
        />
      </motion.div>

      {/* Status Indicators */}
      <div className="absolute -bottom-2 -right-2">
        <motion.div
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ duration: 1, repeat: Infinity }}
          className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center shadow-lg"
        >
          <div className="w-2 h-2 bg-white rounded-full"></div>
        </motion.div>
      </div>

      {/* Speech Bubble Animation */}
      <motion.div
        initial={{ opacity: 0, y: 10, scale: 0.9 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ delay: 0.5, duration: 0.3 }}
        className="absolute -top-8 left-1/2 transform -translate-x-1/2"
      >
        <div className="bg-white px-3 py-1 rounded-full shadow-md border border-gray-200">
          <div className="flex space-x-1">
            <motion.div
              animate={{ opacity: [0.3, 1, 0.3] }}
              transition={{ duration: 1, repeat: Infinity, delay: 0 }}
              className="w-1.5 h-1.5 bg-blue-500 rounded-full"
            />
            <motion.div
              animate={{ opacity: [0.3, 1, 0.3] }}
              transition={{ duration: 1, repeat: Infinity, delay: 0.2 }}
              className="w-1.5 h-1.5 bg-blue-500 rounded-full"
            />
            <motion.div
              animate={{ opacity: [0.3, 1, 0.3] }}
              transition={{ duration: 1, repeat: Infinity, delay: 0.4 }}
              className="w-1.5 h-1.5 bg-blue-500 rounded-full"
            />
          </div>
        </div>
        
        {/* Speech bubble tail */}
        <div className="absolute top-full left-1/2 transform -translate-x-1/2">
          <div className="w-0 h-0 border-l-4 border-r-4 border-t-4 border-l-transparent border-r-transparent border-t-white"></div>
        </div>
      </motion.div>
    </div>
  );
}