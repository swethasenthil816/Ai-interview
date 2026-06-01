import { useState, useEffect } from 'react';
import QuestionDisplay from './QuestionDisplay';
import VoicePlayer from './VoicePlayer';
import CameraPreview from './CameraPreview';
import VoiceDebugger from './VoiceDebugger';

function InterviewScreen({
  role,
  currentQuestion,
  questionNumber,
  totalQuestions,
  status,
  cameraStream,
  transcript,
  interimTranscript,
  error,
  isKeyboardMode,
  toggleKeyboardMode,
  onManualSubmit,
  permissionStatus,
  latestError,
  elapsedTime,
  onSpeechStart,
  onSpeechEnd,
}) {
  const [manualText, setManualText] = useState('');

  // Clear typed text when moving to next question
  useEffect(() => {
    setManualText('');
  }, [questionNumber]);

  const statusLabels = {
    initializing: 'Initializing',
    'requesting-permissions': 'Requesting Permissions',
    starting: 'Starting Interview',
    'ai-speaking': 'AI Speaking',
    listening: 'Listening',
    processing: 'Processing',
    generating: 'Generating Question',
  };

  const statusClass = {
    initializing: 'processing',
    'requesting-permissions': 'processing',
    starting: 'processing',
    'ai-speaking': 'speaking',
    listening: 'listening',
    processing: 'processing',
    generating: 'processing',
  };

  const progressPercent =
    totalQuestions > 0 ? ((questionNumber - 1) / totalQuestions) * 100 : 0;

  const formatTimer = (seconds) => {
    if (seconds === undefined || seconds === null) return '00:00';
    const mins = Math.floor(seconds / 60).toString().padStart(2, '0');
    const secs = (seconds % 60).toString().padStart(2, '0');
    return `${mins}:${secs}`;
  };

  return (
    <div className="interview-page">
      <div className="interview-screen">
        {/* Header with logo, timer, role, status */}
        <header className="interview-header">
          <div className="interview-header__left">
            <div className="header-logo">
              <span className="logo-icon">🚀</span>
              <span className="logo-text">AI Interviewer</span>
            </div>
            <span className="interview-header__role" style={{ marginLeft: 'var(--space-4)' }}>{role}</span>
          </div>
          <div className="interview-header__right" style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)' }}>
            <span className="header-timer">{formatTimer(elapsedTime)}</span>
            <button type="button" className="theme-toggle">🌙 Dark Mode</button>
            <span
              className={`status-badge status-badge--${statusClass[status] || 'processing'}`}
            >
              {statusLabels[status] || status}
            </span>
          </div>
        </header>

        {/* Error Banner */}
        {error && (
          <div className="error-banner">
            <span className="error-banner__icon">⚠️</span>
            {error}
          </div>
        )}

        {/* Main Grid Layout */}
        <div className="interview-grid">
          {/* Left Column: AI Interview Panel */}
          <div className="interview-panel-left glass-card">
            {/* Progress Top Bar */}
            <div className="interview-panel-left__header">
              <div className="interview-header__progress" style={{ width: '100%' }}>
                <span className="interview-header__progress-text" style={{ display: 'block', marginBottom: 'var(--space-2)' }}>
                  Question {questionNumber} of {totalQuestions}
                </span>
                <div className="progress-bar">
                  <div
                    className="progress-bar__fill"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Middle Question Display / Status Widget Area */}
            <div className="interview-panel-left__content" style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', margin: 'var(--space-6) 0' }}>
              {/* Loading States */}
              {(status === 'initializing' ||
                status === 'requesting-permissions' ||
                status === 'starting') && (
                <div className="loading-screen" style={{ minHeight: 'auto', padding: 'var(--space-8)' }}>
                  <div className="loading-spinner" />
                  <p className="loading-text">
                    {status === 'initializing' && 'Setting up your interview...'}
                    {status === 'requesting-permissions' &&
                      'Please allow camera & microphone access...'}
                    {status === 'starting' && 'Connecting to AI interviewer...'}
                  </p>
                </div>
              )}

              {/* Question Display */}
              {currentQuestion && status !== 'initializing' && status !== 'starting' && (
                <QuestionDisplay
                  question={currentQuestion}
                  questionNumber={questionNumber}
                  totalQuestions={totalQuestions}
                />
              )}

              {/* Status Animation Widget */}
              <div className="voice-status-widget" style={{ marginTop: 'var(--space-6)', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                {status === 'ai-speaking' && currentQuestion && (
                  <VoicePlayer
                    text={currentQuestion}
                    isPlaying={status === 'ai-speaking'}
                    onStart={onSpeechStart}
                    onEnd={onSpeechEnd}
                  />
                )}
                {status === 'listening' && (
                  <div className="voice-player" style={{ animation: 'pulseMic 2s infinite', borderRadius: 'var(--radius-lg)', background: 'rgba(0, 206, 201, 0.05)', border: '1px solid rgba(0, 206, 201, 0.2)', width: '100%', maxWidth: '360px' }}>
                    <span className="voice-player__label" style={{ color: 'var(--color-secondary-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 'var(--space-2)' }}>
                      <span style={{ animation: 'breathePulse 1.5s infinite' }}>🎤</span> Listening to your answer...
                    </span>
                  </div>
                )}
                {status === 'processing' && (
                  <div className="voice-player" style={{ width: '100%', maxWidth: '360px' }}>
                    <div className="loading-dots" style={{ marginBottom: 'var(--space-2)' }}>
                      <span />
                      <span />
                      <span />
                    </div>
                    <span className="voice-player__label" style={{ color: 'var(--color-warning)' }}>
                      Processing your answer...
                    </span>
                  </div>
                )}
                {status === 'generating' && (
                  <div className="voice-player" style={{ width: '100%', maxWidth: '360px' }}>
                    <div className="loading-spinner" style={{ width: '24px', height: '24px', borderWidth: '2px', marginBottom: 'var(--space-2)' }} />
                    <span className="voice-player__label" style={{ color: 'var(--color-primary-light)' }}>
                      Generating next question...
                    </span>
                  </div>
                )}
                {(status === 'initializing' || status === 'requesting-permissions' || status === 'starting') && (
                  <div className="voice-player" style={{ animation: 'breathePulse 2s infinite' }}>
                    <span className="voice-player__label" style={{ opacity: 0.6 }}>
                      System initializing...
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Bottom Progress Metrics Tracker Grid */}
            <div className="progress-tracker-grid">
              <div className="tracker-card">
                <span className="tracker-num">{questionNumber - 1}</span>
                <span className="tracker-label">Completed</span>
              </div>
              <div className="tracker-card">
                <span className="tracker-num">{totalQuestions - (questionNumber - 1)}</span>
                <span className="tracker-label">Remaining</span>
              </div>
              <div className="tracker-card">
                <span className="tracker-num">{Math.round(progressPercent)}%</span>
                <span className="tracker-label">Progress</span>
              </div>
            </div>
          </div>

          {/* Right Column: User Camera Card & Diagnostics */}
          <div className="interview-panel-right">
            {/* User Camera Card with status glow */}
            <div className={`camera-container-card ${status === 'listening' ? 'speaking-glow' : ''}`}>
              <CameraPreview stream={cameraStream} />
              {status === 'listening' && (
                <div className="camera-speaking-badge">
                  🎤 SPEAKING
                </div>
              )}
            </div>

            {/* Voice Diagnostics Debugger Panel */}
            {status !== 'initializing' && (
              <VoiceDebugger
                isSupported={!!(window.SpeechRecognition || window.webkitSpeechRecognition)}
                permissionStatus={permissionStatus}
                recognitionState={status}
                latestTranscript={transcript || interimTranscript}
                latestError={latestError}
              />
            )}
          </div>
        </div>

        {/* Fixed Transcription Panel */}
        {(status === 'listening' || status === 'processing' || transcript) && (
          <div className="transcription-panel">
            <div className="transcription-panel__header">
              <div className="transcription-panel__header-left">
                <span
                  className={`status-badge status-badge--${
                    isKeyboardMode ? 'keyboard' : status === 'listening' ? 'recording' : 'processing'
                  }`}
                >
                  {isKeyboardMode ? 'Keyboard' : status === 'listening' ? 'Recording' : 'Recorded'}
                </span>
                <span className="transcription-panel__label">Your Answer</span>
              </div>
              <button
                type="button"
                className="btn-toggle-mode"
                onClick={toggleKeyboardMode}
                disabled={status === 'processing'}
              >
                {isKeyboardMode ? '🎤 Switch to Voice' : '⌨️ Switch to Keyboard'}
              </button>
            </div>

            {isKeyboardMode ? (
              <div className="keyboard-input-container">
                <textarea
                  className="keyboard-textarea"
                  placeholder="Type your answer here..."
                  value={manualText}
                  onChange={(e) => setManualText(e.target.value)}
                  disabled={status === 'processing'}
                  rows={2}
                />
                <button
                  type="button"
                  className="btn-submit-answer"
                  onClick={() => {
                    onManualSubmit(manualText);
                    setManualText('');
                  }}
                  disabled={status === 'processing' || !manualText.trim()}
                >
                  Submit Answer
                </button>
              </div>
            ) : (
              interimTranscript || transcript ? (
                <p className="transcription-panel__text">
                  {transcript && <span>{transcript}</span>}
                  {interimTranscript && !transcript && (
                    <span className="transcription-panel__text--interim">
                      {interimTranscript}
                    </span>
                  )}
                </p>
              ) : (
                <p className="transcription-panel__placeholder">
                  Start speaking — your answer will appear here...
                  <br />
                  <span style={{ fontSize: 'var(--font-size-xs)', opacity: 0.7, marginTop: '4px', display: 'inline-block' }}>
                    If voice input isn't picking up, click "Switch to Keyboard" above.
                  </span>
                </p>
              )
            )}
          </div>
        )}

        {/* Footer */}
        <footer className="interview-footer">
          <span>© 2026 AI Interview Platform. All rights reserved.</span>
          <span>SaaS Interface v1.0.0</span>
        </footer>
      </div>
    </div>
  );
}

export default InterviewScreen;
