# AI Interview Platform

An AI-powered interview simulation web application that conducts voice-based interviews using Google's Gemini AI. The AI interviewer asks questions one at a time, listens to your voice answers, remembers your name, and provides a realistic interview experience.

## Features

- **Voice-First Interview** — AI speaks every question aloud using Text-to-Speech
- **Speech Recognition** — Your answers are captured through the microphone and transcribed in real-time
- **AI-Powered Questions** — Google Gemini generates contextual questions based on your job role and experience
- **Name Memory** — The AI remembers your name and uses it throughout the interview
- **Camera Preview** — Your webcam feed appears in a small corner widget during the interview
- **5-Question Format** — Structured interview with exactly 5 questions asked one at a time
- **Modern Dark UI** — Premium glassmorphism design with animations and responsive layout

## Tech Stack

| Layer    | Technology                          |
|----------|-------------------------------------|
| Frontend | React 19, Vite 6, React Router 7   |
| Backend  | Python Flask, Flask-CORS            |
| AI       | Google Gemini API (gemini-2.0-flash)|
| Speech   | Web Speech API (browser-native)     |
| Camera   | MediaDevices API (browser-native)   |

## Prerequisites

- **Node.js** 18+ and npm
- **Python** 3.9+
- **Google Gemini API Key** — Get one at [Google AI Studio](https://aistudio.google.com/apikey)
- **Google Chrome** (recommended for best Speech API support)

## Setup Instructions

### 1. Clone / Navigate to the Project

```bash
cd ai-interview-platform
```

### 2. Backend Setup

```bash
cd backend

# Create a virtual environment (recommended)
python -m venv venv
venv\Scripts\activate        # Windows
# source venv/bin/activate   # macOS/Linux

# Install dependencies
pip install -r requirements.txt

# Configure environment variables
# Edit .env and add your actual Gemini API key:
# GEMINI_API_KEY=your_actual_key_here

# Start the Flask server
python app.py
```

The backend will run at **http://localhost:5000**

### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start the dev server
npm run dev
```

The frontend will run at **http://localhost:5173**

### 4. Open in Browser

Navigate to **http://localhost:5173** in Google Chrome.

## How It Works

1. **Enter Details** — Provide your target job role and experience level
2. **Start Interview** — Click "Start Interview" and allow camera + microphone access
3. **Answer Questions** — The AI asks 5 questions one at a time via voice
   - Question 1: "What is your name?"
   - Questions 2-5: Role-specific questions personalized with your name
4. **Speak Naturally** — Your voice is transcribed in real-time
5. **Interview Complete** — See a completion screen after all 5 questions

## API Endpoints

| Method | Endpoint               | Description                  |
|--------|------------------------|------------------------------|
| POST   | `/api/interview/start` | Start a new interview session|
| POST   | `/api/interview/answer`| Submit an answer             |
| POST   | `/api/interview/end`   | End the interview            |
| GET    | `/api/health`          | Health check                 |

## Project Structure

```
ai-interview-platform/
├── frontend/               # React + Vite application
│   ├── src/
│   │   ├── components/     # UI components
│   │   ├── pages/          # Page components (Home, Interview)
│   │   ├── services/       # API, Speech, Camera services
│   │   └── styles/         # CSS design system
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
│
├── backend/                # Flask API server
│   ├── routes/             # API route handlers
│   ├── services/           # Business logic (Gemini, Session, Interview)
│   ├── models/             # Data models
│   ├── prompts/            # AI prompt templates
│   ├── utils/              # Helper utilities
│   ├── app.py              # Flask entry point
│   ├── config.py           # Configuration
│   ├── .env                # Environment variables
│   └── requirements.txt    # Python dependencies
│
└── README.md
```

## Browser Compatibility

| Feature            | Chrome | Edge | Firefox | Safari |
|--------------------|--------|------|---------|--------|
| Speech Recognition | ✅      | ✅    | ❌       | ❌      |
| Speech Synthesis   | ✅      | ✅    | ✅       | ✅      |
| Camera/Mic Access  | ✅      | ✅    | ✅       | ✅      |

> **Recommended:** Use Google Chrome for the best experience with speech recognition.

## Environment Variables

| Variable        | Description             | Default       |
|-----------------|-------------------------|---------------|
| `GEMINI_API_KEY`| Your Google Gemini key  | (required)    |
| `FLASK_ENV`     | Flask environment       | `development` |
| `SECRET_KEY`    | Flask session secret    | (set in .env) |

## License

This project is for educational and personal use.
