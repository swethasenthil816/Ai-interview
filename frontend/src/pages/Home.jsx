import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

function Home() {
  const navigate = useNavigate();
  const [role, setRole] = useState('');
  const [experience, setExperience] = useState('');
  const [errors, setErrors] = useState({});

  const experienceLevels = [
    { value: '', label: 'Select experience level' },
    { value: 'Fresher', label: 'Fresher' },
    { value: 'Junior (1-3 years)', label: 'Junior (1-3 years)' },
    { value: 'Mid (3-5 years)', label: 'Mid (3-5 years)' },
    { value: 'Senior (5+ years)', label: 'Senior (5+ years)' },
  ];

  const handleSubmit = (e) => {
    e.preventDefault();

    const newErrors = {};
    if (!role.trim()) {
      newErrors.role = 'Please enter a job role';
    }
    if (!experience) {
      newErrors.experience = 'Please select your experience level';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setErrors({});
    navigate('/interview', { state: { role: role.trim(), experience } });
  };

  return (
    <div className="home-page">
      <div className="home-content">
        {/* Hero Section */}
        <div className="home-hero">
          <h1 className="home-hero__title">AI Interview Simulator</h1>
          <p className="home-hero__subtitle">
            Practice your interview skills with our AI-powered interviewer.
            Get real-time voice interaction and improve your confidence.
          </p>
        </div>

        {/* Form Card */}
        <div className="home-form-card glass-card">
          <h2 className="home-form-card__title">Begin Your Interview</h2>
          <form className="home-form" onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label" htmlFor="role">
                Job Role
              </label>
              <input
                id="role"
                type="text"
                className="form-input"
                placeholder="e.g. Python Developer"
                value={role}
                onChange={(e) => {
                  setRole(e.target.value);
                  if (errors.role) setErrors((prev) => ({ ...prev, role: '' }));
                }}
                autoComplete="off"
              />
              {errors.role && <span className="form-error">{errors.role}</span>}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="experience">
                Experience Level
              </label>
              <select
                id="experience"
                className="form-select"
                value={experience}
                onChange={(e) => {
                  setExperience(e.target.value);
                  if (errors.experience)
                    setErrors((prev) => ({ ...prev, experience: '' }));
                }}
              >
                {experienceLevels.map((level) => (
                  <option key={level.value} value={level.value}>
                    {level.label}
                  </option>
                ))}
              </select>
              {errors.experience && (
                <span className="form-error">{errors.experience}</span>
              )}
            </div>

            <button type="submit" className="btn-primary">
              🚀 Start Interview
            </button>
          </form>
        </div>

        {/* Feature Cards */}
        <div className="home-features">
          <div className="feature-card glass-card">
            <span className="feature-card__icon">🤖</span>
            <h3 className="feature-card__title">AI Powered</h3>
            <p className="feature-card__desc">
              Intelligent questions tailored to your role and experience level using
              advanced AI.
            </p>
          </div>
          <div className="feature-card glass-card">
            <span className="feature-card__icon">🎤</span>
            <h3 className="feature-card__title">Voice Interactive</h3>
            <p className="feature-card__desc">
              Speak your answers naturally. Our speech recognition captures every
              word in real-time.
            </p>
          </div>
          <div className="feature-card glass-card">
            <span className="feature-card__icon">📊</span>
            <h3 className="feature-card__title">Real-time Feedback</h3>
            <p className="feature-card__desc">
              Get instant transcription and AI-driven feedback to sharpen your
              interview skills.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Home;
