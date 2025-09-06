'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Mic, 
  MicOff, 
  Video, 
  VideoOff, 
  Play, 
  Pause, 
  SkipForward,
  Clock,
  User,
  CheckCircle
} from 'lucide-react';
import Webcam from 'react-webcam';
import { Interview, SpeechAnalysis, NonVerbalCues } from '@/types';
import { apiClient } from '@/lib/api';
import InterviewerAvatar from '@/components/InterviewerAvatar';

interface InterviewSessionProps {
  interview: Interview;
  onComplete: () => void;
}

export default function InterviewSession({ interview, onComplete }: InterviewSessionProps) {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [isRecording, setIsRecording] = useState(false);
  const [isCameraOn, setIsCameraOn] = useState(false);
  const [isMicOn, setIsMicOn] = useState(false);
  const [response, setResponse] = useState('');
  const [responseStartTime, setResponseStartTime] = useState<number | null>(null);
  const [sessionStarted, setSessionStarted] = useState(false);
  const [responses, setResponses] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const webcamRef = useRef<Webcam>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  const currentQuestion = interview.questions[currentQuestionIndex];
  const isLastQuestion = currentQuestionIndex === interview.questions.length - 1;

  useEffect(() => {
    // Update interview status to in-progress when session starts
    if (sessionStarted) {
      apiClient.updateInterviewStatus(interview._id, 'in-progress');
    }
  }, [sessionStarted, interview._id]);

  const startSession = async () => {
    try {
      // Request camera and microphone permissions
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      setIsCameraOn(true);
      setIsMicOn(true);
      setSessionStarted(true);
      
      // Stop the stream after getting permission (webcam component will handle its own stream)
      stream.getTracks().forEach(track => track.stop());
    } catch (error) {
      console.error('Failed to get media permissions:', error);
      alert('Camera and microphone access is required for the interview.');
    }
  };

  const startRecording = async () => {
    if (!isMicOn) return;

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorderRef.current = new MediaRecorder(stream);
      audioChunksRef.current = [];

      mediaRecorderRef.current.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data);
      };

      mediaRecorderRef.current.start();
      setIsRecording(true);
      setResponseStartTime(Date.now());
    } catch (error) {
      console.error('Failed to start recording:', error);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      
      mediaRecorderRef.current.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/wav' });
        const audioBase64 = await blobToBase64(audioBlob);
        
        // Capture video frame if camera is on
        let videoBase64 = '';
        if (isCameraOn && webcamRef.current) {
          videoBase64 = webcamRef.current.getScreenshot() || '';
        }

        // Save the response
        await saveResponse(audioBase64, videoBase64);
      };
    }
  };

  const blobToBase64 = (blob: Blob): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  };

  const saveResponse = async (audioData: string, videoData: string) => {
    if (!response.trim() || !responseStartTime) return;

    const responseTime = (Date.now() - responseStartTime) / 1000; // in seconds
    
    // Generate mock speech analysis (in production, this would use actual speech processing)
    const speechAnalysis: SpeechAnalysis = generateSpeechAnalysis(response, responseTime);
    const nonVerbalCues: NonVerbalCues = generateNonVerbalCues();

    try {
      const responseData = {
        interviewId: interview._id,
        questionId: `q${currentQuestionIndex}`,
        question: currentQuestion,
        response,
        audioData,
        videoData,
        speechAnalysis,
        nonVerbalCues
      };

      const result = await apiClient.saveQuestionResponse(responseData);
      if (result.success) {
        setResponses(prev => [...prev, result.data]);
      }
    } catch (error) {
      console.error('Failed to save response:', error);
    }
  };

  const generateSpeechAnalysis = (text: string, responseTime: number): SpeechAnalysis => {
    const words = text.split(' ').filter(word => word.length > 0);
    const fillerWords = ['um', 'uh', 'like', 'you know', 'actually', 'basically'];
    const fillerCount = words.filter(word => 
      fillerWords.includes(word.toLowerCase())
    ).length;

    return {
      responseTime,
      hesitationCount: Math.floor(responseTime / 10), // rough estimate
      fillerWordsCount: fillerCount,
      confidenceScore: Math.max(20, 100 - (fillerCount * 10) - (responseTime > 60 ? 20 : 0)),
      emotionalTone: words.length > 20 ? 'confident' : 'neutral',
      wordCount: words.length,
      speechRate: Math.floor(words.length / (responseTime / 60)),
      pauseDuration: Math.max(0, responseTime - (words.length * 0.5))
    };
  };

  const generateNonVerbalCues = (): NonVerbalCues => {
    return {
      eyeContact: Math.floor(Math.random() * 30) + 70,
      posture: Math.floor(Math.random() * 20) + 80,
      facialExpressions: ['confident', 'neutral'],
      gestures: Math.floor(Math.random() * 40) + 60
    };
  };

  const nextQuestion = () => {
    if (isLastQuestion) {
      completeInterview();
    } else {
      setCurrentQuestionIndex(prev => prev + 1);
      setResponse('');
      setResponseStartTime(null);
    }
  };

  const completeInterview = async () => {
    setLoading(true);
    try {
      // Update interview status to completed
      await apiClient.updateInterviewStatus(interview._id, 'completed');
      
      // Generate feedback
      await apiClient.generateFeedback(interview._id);
      
      onComplete();
    } catch (error) {
      console.error('Failed to complete interview:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!sessionStarted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-50">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full mx-4"
        >
          <div className="text-center mb-6">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 rounded-full mb-4">
              <Video className="h-8 w-8 text-blue-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Ready to Start?</h2>
            <p className="text-gray-600">
              We'll need access to your camera and microphone for the interview session.
            </p>
          </div>

          <div className="space-y-4 mb-6">
            <div className="flex items-center space-x-3 p-3 bg-blue-50 rounded-lg">
              <Video className="h-5 w-5 text-blue-600" />
              <span className="text-sm text-blue-800">Camera for non-verbal analysis</span>
            </div>
            <div className="flex items-center space-x-3 p-3 bg-blue-50 rounded-lg">
              <Mic className="h-5 w-5 text-blue-600" />
              <span className="text-sm text-blue-800">Microphone for speech analysis</span>
            </div>
          </div>

          <button
            onClick={startSession}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-4 rounded-lg transition-colors flex items-center justify-center space-x-2"
          >
            <Play className="h-4 w-4" />
            <span>Start Interview</span>
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-xl font-semibold text-gray-900">
                {interview.jobTitle} at {interview.company}
              </h1>
              <p className="text-gray-600 text-sm">
                Question {currentQuestionIndex + 1} of {interview.questions.length}
              </p>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2 text-gray-600">
                <Clock className="h-4 w-4" />
                <span className="text-sm">
                  {responseStartTime ? 
                    Math.floor((Date.now() - responseStartTime) / 1000) : 0}s
                </span>
              </div>
              
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setIsCameraOn(!isCameraOn)}
                  className={`p-2 rounded-lg transition-colors ${
                    isCameraOn ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'
                  }`}
                >
                  {isCameraOn ? <Video className="h-4 w-4" /> : <VideoOff className="h-4 w-4" />}
                </button>
                
                <button
                  onClick={() => setIsMicOn(!isMicOn)}
                  className={`p-2 rounded-lg transition-colors ${
                    isMicOn ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'
                  }`}
                >
                  {isMicOn ? <Mic className="h-4 w-4" /> : <MicOff className="h-4 w-4" />}
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Interview Area */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Interviewer Section */}
          <div className="lg:col-span-1">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-white rounded-2xl shadow-lg p-6 sticky top-8"
            >
              <div className="text-center mb-6">
                <InterviewerAvatar />
                <h3 className="text-lg font-semibold text-gray-900 mt-4">AI Interviewer</h3>
                <p className="text-gray-600 text-sm">Ready to ask your next question</p>
              </div>

              <div className="bg-blue-50 rounded-lg p-4 mb-6">
                <h4 className="font-medium text-blue-900 mb-2">Current Question:</h4>
                <p className="text-blue-800 text-sm leading-relaxed">{currentQuestion}</p>
              </div>

              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Progress</span>
                  <span className="text-gray-900 font-medium">
                    {currentQuestionIndex + 1}/{interview.questions.length}
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${((currentQuestionIndex + 1) / interview.questions.length) * 100}%` }}
                  />
                </div>
              </div>
            </motion.div>
          </div>

          {/* Response Section */}
          <div className="lg:col-span-2">
            <div className="space-y-6">
              {/* Video Feed */}
              {isCameraOn && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-white rounded-2xl shadow-lg overflow-hidden"
                >
                  <div className="aspect-video bg-gray-900 relative">
                    <Webcam
                      ref={webcamRef}
                      audio={false}
                      className="w-full h-full object-cover"
                      mirrored={true}
                    />
                    <div className="absolute top-4 right-4">
                      <div className={`flex items-center space-x-2 px-3 py-1 rounded-full ${
                        isRecording ? 'bg-red-500' : 'bg-gray-800'
                      }`}>
                        <div className={`w-2 h-2 rounded-full ${
                          isRecording ? 'bg-white animate-pulse' : 'bg-gray-400'
                        }`} />
                        <span className="text-white text-sm">
                          {isRecording ? 'Recording' : 'Ready'}
                        </span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Response Input */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-2xl shadow-lg p-6"
              >
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-900">Your Response</h3>
                  <div className="flex items-center space-x-2">
                    {!isRecording ? (
                      <button
                        onClick={startRecording}
                        disabled={!isMicOn}
                        className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white px-4 py-2 rounded-lg transition-colors flex items-center space-x-2"
                      >
                        <Mic className="h-4 w-4" />
                        <span>Start Recording</span>
                      </button>
                    ) : (
                      <button
                        onClick={stopRecording}
                        className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg transition-colors flex items-center space-x-2"
                      >
                        <Pause className="h-4 w-4" />
                        <span>Stop Recording</span>
                      </button>
                    )}
                  </div>
                </div>

                <textarea
                  value={response}
                  onChange={(e) => setResponse(e.target.value)}
                  placeholder="Type your response here or use the voice recording..."
                  className="w-full h-32 p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
                />

                <div className="flex justify-between items-center mt-4">
                  <div className="text-sm text-gray-600">
                    {response.length} characters • {response.split(' ').filter(w => w).length} words
                  </div>
                  
                  <button
                    onClick={nextQuestion}
                    disabled={!response.trim() || loading}
                    className="bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white px-6 py-2 rounded-lg transition-colors flex items-center space-x-2"
                  >
                    {loading ? (
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" />
                    ) : isLastQuestion ? (
                      <>
                        <CheckCircle className="h-4 w-4" />
                        <span>Complete Interview</span>
                      </>
                    ) : (
                      <>
                        <SkipForward className="h-4 w-4" />
                        <span>Next Question</span>
                      </>
                    )}
                  </button>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}