import { useState, useEffect, useRef, useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import InterviewScreen from '../components/InterviewScreen';
import InterviewComplete from '../components/InterviewComplete';
import { startInterview, submitAnswer, endInterview } from '../services/api';
import {
  startListening,
  stopListening,
  speakText,
  cancelSpeech,
  isSpeechRecognitionSupported,
  isSpeechSynthesisSupported,
} from '../services/speechService';
import { requestCamera, stopCamera } from '../services/cameraService';

const TOTAL_QUESTIONS = 5;

function Interview() {
  const location = useLocation();
  const navigate = useNavigate();

  const [sessionId, setSessionId] = useState(null);
  const [currentQuestion, setCurrentQuestion] = useState('');
  const [questionNumber, setQuestionNumber] = useState(1);
  const [status, setStatus] = useState('initializing');
  const [cameraStream, setCameraStream] = useState(null);
  const [transcript, setTranscript] = useState('');
  const [interimTranscript, setInterimTranscript] = useState('');
  const [candidateName, setCandidateName] = useState('');
  const [error, setError] = useState('');
  const [isKeyboardMode, setIsKeyboardMode] = useState(false);
  const [permissionStatus, setPermissionStatus] = useState('unknown');
  const [latestError, setLatestError] = useState('');
  const [elapsedTime, setElapsedTime] = useState(0);
  const [questionsList, setQuestionsList] = useState([]);
  const [answersList, setAnswersList] = useState([]);


  // Refs to track latest state in callbacks
  const sessionIdRef = useRef(null);
  const statusRef = useRef('initializing');
  const cameraStreamRef = useRef(null);
  const isMountedRef = useRef(true);
  const questionNumberRef = useRef(1);
  const isKeyboardModeRef = useRef(false);
  const sessionIdPromiseRef = useRef(null);
  const latestTranscriptRef = useRef('');

  // Get role and experience from navigation state
  const role = location.state?.role;
  const experience = location.state?.experience;

  // Keep refs in sync
  useEffect(() => {
    statusRef.current = status;
  }, [status]);

  useEffect(() => {
    sessionIdRef.current = sessionId;
  }, [sessionId]);

  useEffect(() => {
    questionNumberRef.current = questionNumber;
  }, [questionNumber]);

  // Redirect to home if no role/experience
  useEffect(() => {
    if (!role || !experience) {
      navigate('/', { replace: true });
    }
  }, [role, experience, navigate]);

  // Query microphone permissions on load
  useEffect(() => {
    if (navigator.permissions && navigator.permissions.query) {
      navigator.permissions.query({ name: 'microphone' })
        .then((permissionObj) => {
          setPermissionStatus(permissionObj.state);
          permissionObj.onchange = () => {
            if (isMountedRef.current) {
              setPermissionStatus(permissionObj.state);
            }
          };
        })
        .catch(() => {});
    }
  }, []);

  // Interview duration timer
  useEffect(() => {
    if (
      status === 'complete' ||
      status === 'initializing' ||
      status === 'requesting-permissions' ||
      status === 'starting'
    ) {
      return;
    }
    const timer = setInterval(() => {
      setElapsedTime((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [status]);

  // Load voices on mount (Chrome needs this)
  useEffect(() => {
    if (isSpeechSynthesisSupported()) {
      window.speechSynthesis.getVoices();
      window.speechSynthesis.onvoiceschanged = () => {
        window.speechSynthesis.getVoices();
      };
    }
  }, []);

  // Helper to start voice recognition
  const startVoiceListening = useCallback(() => {
    if (isKeyboardModeRef.current) return;
    setTranscript('');
    setInterimTranscript('');
    latestTranscriptRef.current = '';
    setLatestError('');
    startListening(
      (finalText) => {
        if (!isMountedRef.current) return;
        setTranscript(finalText);
        latestTranscriptRef.current = finalText;
        setInterimTranscript('');
      },
      () => {
        if (!isMountedRef.current) return;
        setTimeout(() => {
          handleAnswerSubmit();
        }, 300);
      },
      (partialText) => {
        if (!isMountedRef.current) return;
        setInterimTranscript(partialText);
      },
      (errorName) => {
        if (!isMountedRef.current) return;
        console.warn('Speech recognition error in UI:', errorName);
        setLatestError(errorName);
        if (errorName === 'not-allowed') {
          setError('Microphone access is blocked. Please click the camera/mic icon in Chrome address bar and select "Allow".');
        } else if (errorName === 'service-not-allowed') {
          setError('Speech recognition service is disabled or not allowed in this browser.');
        } else if (errorName === 'network') {
          setError('Network error: Chrome speech recognition requires an active internet connection.');
        } else if (errorName === 'audio-capture') {
          setError('Microphone hardware not found or busy.');
        }
      }
    );
  }, []);

  // Speak the question and then start listening
  const speakAndListen = useCallback(async (question) => {
    if (!isMountedRef.current) return;

    setStatus('generating');
    setTranscript('');
    setInterimTranscript('');
    latestTranscriptRef.current = '';

    try {
      await speakText(question, () => {
        if (isMountedRef.current) {
          setStatus('ai-speaking');
        }
      });
    } catch (err) {
      console.error('Speech error:', err);
    }

    if (!isMountedRef.current) return;

    // Now start listening for the user's answer
    setStatus('listening');

    if (!isKeyboardModeRef.current) {
      startVoiceListening();
    }
  }, [startVoiceListening]);

  // Handle answer submission
  const handleAnswerSubmit = useCallback(async () => {
    if (!isMountedRef.current) return;

    const finalText = latestTranscriptRef.current;
    if (!finalText || !finalText.trim()) {
      // No answer captured — restart listening
      if (isMountedRef.current && statusRef.current !== 'complete' && !isKeyboardModeRef.current) {
        setStatus('listening');
        startVoiceListening();
      }
      return;
    }

    // We have a valid transcript — submit it
    processAnswer(finalText);
  }, [startVoiceListening]);

  // Handle keyboard answer submission
  const handleManualSubmit = useCallback((text) => {
    if (!text || !text.trim() || statusRef.current === 'processing') return;
    processAnswer(text);
  }, []);

  // Toggle between speech and keyboard mode
  const toggleKeyboardMode = useCallback(() => {
    setIsKeyboardMode((prev) => {
      const newVal = !prev;
      isKeyboardModeRef.current = newVal;
      if (newVal) {
        stopListening();
        setTranscript('');
        setInterimTranscript('');
      } else {
        if (statusRef.current === 'listening') {
          startVoiceListening();
        }
      }
      return newVal;
    });
  }, [startVoiceListening]);

  // Process the answer by sending to API
  const processAnswer = async (answerText) => {
    if (!isMountedRef.current) return;

    setStatus('processing');

    try {
      let activeSessionId = sessionIdRef.current;
      if (!activeSessionId && sessionIdPromiseRef.current) {
        activeSessionId = await sessionIdPromiseRef.current;
      }

      if (!activeSessionId) {
        throw new Error('Interview session not initialized.');
      }

      console.log("Sending Answer");
      const response = await submitAnswer(activeSessionId, answerText);

      if (!isMountedRef.current) return;

      // Update answers tracking
      setAnswersList(prev => [...prev, answerText]);

      if (response.is_complete) {
        // Interview is complete
        setStatus('complete');
        try {
          await endInterview(sessionIdRef.current);
        } catch (err) {
          console.error('Error ending interview:', err);
        }
      } else {
        // Next question
        const nextQNum = questionNumberRef.current + 1;
        setQuestionNumber(nextQNum);
        setCurrentQuestion(response.next_question);
        setQuestionsList(prev => [...prev, response.next_question]);
        setTranscript('');
        setInterimTranscript('');

        // Speak the next question
        speakAndListen(response.next_question);
      }
    } catch (err) {
      console.error('Error submitting answer:', err);
      if (isMountedRef.current) {
        setError(`Failed to submit answer: ${err.message}`);
        // Retry listening after error
        setTimeout(() => {
          if (isMountedRef.current) {
            setError('');
            setStatus('listening');
            setTranscript('');
            if (!isKeyboardModeRef.current) {
              startVoiceListening();
            }
          }
        }, 3000);
      }
    }
  };

  // Main initialization effect
  useEffect(() => {
    if (!role || !experience) return;

    isMountedRef.current = true;

    const init = () => {
      // 1. Immediately display and play Q1 welcome message
      const welcomeMsg = `Welcome! Thank you for joining this interview for the ${role} position. Before we begin, could you please tell me your name?`;
      setCurrentQuestion(welcomeMsg);
      setQuestionsList([welcomeMsg]);
      setAnswersList([]);
      setQuestionNumber(1);
      setError('');
      
      // Speak the welcome question instantly
      speakAndListen(welcomeMsg);

      // 2. Request camera permissions in background
      requestCamera()
        .then((stream) => {
          if (isMountedRef.current) {
            setCameraStream(stream);
            cameraStreamRef.current = stream;
          } else {
            stopCamera(stream);
          }
        })
        .catch((err) => {
          console.warn('Camera access failed:', err.message);
          if (isMountedRef.current) {
            setError(`Camera issue: ${err.message}. Continuing without video.`);
          }
        });

      // 3. Initialize backend session in background
      sessionIdPromiseRef.current = startInterview(role, experience)
        .then((data) => {
          if (isMountedRef.current) {
            setSessionId(data.session_id);
            sessionIdRef.current = data.session_id;
            setCandidateName(data.candidate_name || '');
          }
          return data.session_id;
        })
        .catch((err) => {
          console.error('Initialization error:', err);
          if (isMountedRef.current) {
            setError(`Failed to start interview session: ${err.message}`);
          }
        });
    };

    init();

    // Cleanup on unmount
    return () => {
      isMountedRef.current = false;
      stopListening();
      cancelSpeech();
      if (cameraStreamRef.current) {
        stopCamera(cameraStreamRef.current);
        cameraStreamRef.current = null;
      }
    };
  }, [role, experience]);

  // Cleanup camera stream when it changes
  useEffect(() => {
    return () => {
      if (cameraStream) {
        stopCamera(cameraStream);
      }
    };
  }, [cameraStream]);

  const handleGoHome = () => {
    stopListening();
    cancelSpeech();
    if (cameraStreamRef.current) {
      stopCamera(cameraStreamRef.current);
      cameraStreamRef.current = null;
    }
    navigate('/', { replace: true });
  };

  // If no role/experience, show nothing (will redirect)
  if (!role || !experience) {
    return null;
  }

  // Show completion screen
  if (status === 'complete') {
    return (
      <InterviewComplete
        candidateName={candidateName}
        timeTaken={elapsedTime}
        questions={questionsList}
        answers={answersList}
        role={role}
        experience={experience}
        onGoHome={handleGoHome}
      />
    );
  }

  // Show interview screen
  return (
    <InterviewScreen
      role={role}
      currentQuestion={currentQuestion}
      questionNumber={questionNumber}
      totalQuestions={TOTAL_QUESTIONS}
      status={status}
      cameraStream={cameraStream}
      transcript={transcript}
      interimTranscript={interimTranscript}
      error={error}
      isKeyboardMode={isKeyboardMode}
      toggleKeyboardMode={toggleKeyboardMode}
      onManualSubmit={handleManualSubmit}
      permissionStatus={permissionStatus}
      latestError={latestError}
      elapsedTime={elapsedTime}
      onSpeechStart={() => {}}
      onSpeechEnd={() => {}}
    />
  );
}

export default Interview;
