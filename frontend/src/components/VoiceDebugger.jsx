import React from 'react';

function VoiceDebugger({
  isSupported,
  permissionStatus,
  recognitionState,
  latestTranscript,
  latestError,
}) {
  return (
    <div className="voice-debugger">
      <div className="voice-debugger__header">
        <span className="voice-debugger__icon">🔧</span>
        <h3 className="voice-debugger__title">Voice System Diagnostic</h3>
      </div>
      <div className="voice-debugger__grid">
        <div className="voice-debugger__item">
          <span className="voice-debugger__label">Browser Support:</span>
          <span className={`voice-debugger__value voice-debugger__value--${isSupported ? 'success' : 'danger'}`}>
            {isSupported ? 'Supported' : 'Not Supported'}
          </span>
        </div>
        <div className="voice-debugger__item">
          <span className="voice-debugger__label">Mic Permission:</span>
          <span className={`voice-debugger__value voice-debugger__value--${permissionStatus === 'granted' ? 'success' : permissionStatus === 'denied' ? 'danger' : 'warning'}`}>
            {permissionStatus.toUpperCase()}
          </span>
        </div>
        <div className="voice-debugger__item">
          <span className="voice-debugger__label">System State:</span>
          <span className="voice-debugger__value voice-debugger__value--highlight">
            {recognitionState.toUpperCase()}
          </span>
        </div>
        <div className="voice-debugger__item">
          <span className="voice-debugger__label">Last Transcript:</span>
          <span className="voice-debugger__value voice-debugger__value--text">
            {latestTranscript ? `"${latestTranscript}"` : 'None'}
          </span>
        </div>
        <div className="voice-debugger__item">
          <span className="voice-debugger__label">Latest Error:</span>
          <span className={`voice-debugger__value voice-debugger__value--${latestError ? 'error' : 'muted'}`}>
            {latestError || 'None'}
          </span>
        </div>
      </div>
    </div>
  );
}

export default VoiceDebugger;
