# Interview Evaluator

A comprehensive AI-powered interview evaluation platform that helps users practice and improve their interview skills through personalized feedback and performance analytics.

## Features

### 🎯 Core Functionality
- **User Registration**: Simple name-based user registration
- **Interview Types**: 
  - Manual question-based interviews
  - Resume-based AI-generated interviews
- **Real-time Recording**: Webcam and microphone integration
- **Speech Analysis**: Response time, hesitation detection, confidence scoring
- **Performance Analytics**: Detailed feedback on each question
- **Dashboard**: Track progress and view past interviews

### 🤖 AI-Powered Features
- Automatic question generation based on job role and company
- Resume analysis for personalized questions
- Speech pattern analysis (filler words, confidence, emotional tone)
- Non-verbal cue detection
- Comprehensive feedback generation

### 📊 Analytics & Feedback
- Overall interview score
- Question-by-question breakdown
- Speech metrics (response time, word count, speech rate)
- Strengths and weaknesses identification
- Personalized improvement recommendations

## Tech Stack

### Frontend
- **Next.js 14** with App Router
- **TypeScript** for type safety
- **Tailwind CSS** for styling
- **Framer Motion** for animations
- **React Webcam** for camera integration
- **Lucide React** for icons

### Backend
- **Node.js** with Express
- **TypeScript** for type safety
- **MongoDB** with Mongoose
- **JWT** for authentication
- **Multer** for file uploads
- **Helmet** for security
- **CORS** for cross-origin requests

## Project Structure

```
interview-evaluator/
├── src/                          # Frontend source code
│   ├── app/                      # Next.js app directory
│   │   ├── interview/[id]/       # Interview session pages
│   │   ├── feedback/[id]/        # Feedback report pages
│   │   ├── layout.tsx            # Root layout
│   │   └── page.tsx              # Home page
│   ├── components/               # React components
│   │   ├── UserNameInput.tsx     # User registration
│   │   ├── InterviewTypeSelection.tsx
│   │   ├── JobDetailsForm.tsx    # Job details and questions
│   │   ├── InterviewSession.tsx  # Main interview interface
│   │   ├── InterviewerAvatar.tsx # Animated 2D character
│   │   ├── FeedbackReport.tsx    # Detailed feedback display
│   │   └── Dashboard.tsx         # User dashboard
│   ├── lib/                      # Utilities and API client
│   │   └── api.ts                # API client
│   └── types/                    # TypeScript type definitions
│       └── index.ts
├── backend/                      # Backend source code
│   ├── src/
│   │   ├── controllers/          # Route controllers
│   │   ├── models/               # MongoDB models
│   │   ├── routes/               # API routes
│   │   ├── middleware/           # Custom middleware
│   │   ├── utils/                # Utilities
│   │   ├── types/                # TypeScript types
│   │   └── server.ts             # Express server
│   ├── .env                      # Environment variables
│   └── package.json              # Backend dependencies
└── package.json                  # Frontend dependencies
```

## Setup Instructions

### Prerequisites
- Node.js (v18 or higher)
- MongoDB (local or cloud instance)
- Git

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd interview-evaluator
   ```

2. **Install frontend dependencies**
   ```bash
   npm install
   ```

3. **Install backend dependencies**
   ```bash
   cd backend
   npm install
   ```

4. **Setup environment variables**
   ```bash
   # Copy the example environment file
   cp .env.example .env
   
   # Edit the .env file with your configuration
   nano .env
   ```

   Required environment variables:
   ```
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/interview-evaluator
   JWT_SECRET=your-super-secret-jwt-key
   NODE_ENV=development
   CORS_ORIGIN=http://localhost:3000
   ```

5. **Start MongoDB**
   Make sure MongoDB is running on your system.

### Development

1. **Start the backend server**
   ```bash
   cd backend
   npm run dev
   ```
   The backend will run on `http://localhost:5000`

2. **Start the frontend development server**
   ```bash
   # In the root directory
   npm run dev
   ```
   The frontend will run on `http://localhost:3000`

### Production Build

1. **Build the frontend**
   ```bash
   npm run build
   ```

2. **Build the backend**
   ```bash
   cd backend
   npm run build
   ```

3. **Start production servers**
   ```bash
   # Backend
   cd backend
   npm start
   
   # Frontend
   npm start
   ```

## API Endpoints

### User Management
- `POST /api/users` - Create a new user
- `GET /api/users/:id` - Get user by ID
- `GET /api/users/name/:name` - Get user by name

### Interview Management
- `POST /api/interviews` - Create new interview
- `GET /api/interviews/:id` - Get interview by ID
- `GET /api/interviews/user/:userId` - Get user's interviews
- `PATCH /api/interviews/:id/status` - Update interview status
- `DELETE /api/interviews/:id` - Delete interview

### Question Management
- `POST /api/questions/generate` - Generate questions
- `POST /api/questions/generate-resume` - Generate resume-based questions
- `POST /api/questions/response` - Save question response
- `GET /api/questions/responses/:interviewId` - Get interview responses

### Feedback Management
- `POST /api/feedback/generate/:interviewId` - Generate feedback
- `GET /api/feedback/:interviewId` - Get feedback
- `GET /api/feedback/user/:userId` - Get user feedbacks

## Usage Flow

1. **User Registration**: Enter name and optional email
2. **Interview Type Selection**: Choose between manual or resume-based
3. **Job Details**: Provide job information and questions
4. **Interview Session**: 
   - Enable camera and microphone
   - Answer questions one by one
   - Real-time speech and video analysis
5. **Feedback Report**: View detailed performance analysis
6. **Dashboard**: Track progress and start new interviews

## Key Features Implementation

### Speech Analysis
- Response time tracking
- Filler word detection ("um", "uh", "like", etc.)
- Confidence scoring based on speech patterns
- Speech rate calculation (words per minute)
- Pause duration analysis

### Non-Verbal Analysis
- Eye contact estimation (simulated)
- Posture assessment (simulated)
- Facial expression detection (simulated)
- Gesture analysis (simulated)

### Feedback Generation
- Question-specific scoring
- Overall performance calculation
- Strength identification
- Weakness highlighting
- Personalized recommendations

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For support, email support@interviewevaluator.com or create an issue in the repository.