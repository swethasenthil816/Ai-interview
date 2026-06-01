import React from 'react';

function InterviewComplete({
  candidateName,
  timeTaken,
  questions = [],
  answers = [],
  role,
  experience,
  onGoHome,
}) {
  const particles = Array.from({ length: 12 }, (_, i) => i);

  const formatTime = (seconds) => {
    if (!seconds) return '0m 0s';
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}m ${secs}s`;
  };

  const handleDownloadReport = () => {
    let report = `AI INTERVIEW PLATFORM - SESSION REPORT\n`;
    report += `==========================================\n`;
    report += `Candidate Name: ${candidateName || 'Unknown'}\n`;
    report += `Job Role: ${role || 'N/A'}\n`;
    report += `Experience Level: ${experience || 'N/A'}\n`;
    report += `Total Time Taken: ${formatTime(timeTaken)}\n`;
    report += `Status: Completed successfully\n`;
    report += `==========================================\n\n`;

    questions.forEach((q, idx) => {
      report += `[Question ${idx + 1} of ${questions.length}]\n`;
      report += `Q: ${q}\n`;
      report += `A: ${answers[idx] || '[No response captured]'}\n`;
      report += `------------------------------------------\n\n`;
    });

    const blob = new Blob([report], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `interview_report_${candidateName || 'candidate'}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="interview-complete">
      {/* Confetti Particles */}
      <div className="interview-complete__confetti">
        {particles.map((i) => (
          <div key={i} className="confetti-particle" />
        ))}
      </div>

      {/* Main Content */}
      <div className="interview-complete__content">
        <div className="interview-complete__icon">🎉</div>

        <h1 className="interview-complete__heading">Congratulations!</h1>

        <p className="interview-complete__message">
          {candidateName
            ? `Great job, ${candidateName}! You've successfully completed the interview for the ${role} position. Your voice responses have been analyzed.`
            : `Great job! You've successfully completed the interview. Your responses have been recorded.`}
        </p>

        <div className="interview-complete__stats">
          <div className="interview-complete__stat glass-card">
            <div className="interview-complete__stat-value">⏱️</div>
            <div className="interview-complete__stat-label">{formatTime(timeTaken)}</div>
            <div className="interview-complete__stat-sub">Time Elapsed</div>
          </div>
          <div className="interview-complete__stat glass-card">
            <div className="interview-complete__stat-value">✅</div>
            <div className="interview-complete__stat-label">{questions.length} / {questions.length}</div>
            <div className="interview-complete__stat-sub">Questions Completed</div>
          </div>
          <div className="interview-complete__stat glass-card">
            <div className="interview-complete__stat-value">📊</div>
            <div className="interview-complete__stat-label">100%</div>
            <div className="interview-complete__stat-sub">Completion Progress</div>
          </div>
        </div>

        <div className="interview-complete__actions">
          <button className="btn-primary" onClick={onGoHome}>
            Restart Interview
          </button>
          <button className="btn-secondary" onClick={handleDownloadReport} style={{ marginLeft: 'var(--space-4)' }}>
            📥 Download Report
          </button>
        </div>
      </div>
    </div>
  );
}

export default InterviewComplete;
