import { useState, useEffect, useRef } from 'react';

function QuestionDisplay({ question, questionNumber, totalQuestions }) {
  const [displayedText, setDisplayedText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const prevQuestionRef = useRef('');

  useEffect(() => {
    if (!question || question === prevQuestionRef.current) return;

    console.log("QuestionDisplay: start typing new question:", question);
    prevQuestionRef.current = question;
    setDisplayedText('');
    setIsTyping(true);

    let index = 0;
    const chars = question.split('');

    const interval = setInterval(() => {
      if (index < chars.length) {
        setDisplayedText(question.substring(0, index + 1));
        index++;
      } else {
        console.log("QuestionDisplay: typing completed");
        clearInterval(interval);
        setIsTyping(false);
      }
    }, 30);

    // Fallback: If typing is not completed within 2 seconds, force show the full text
    const fallbackTimeout = setTimeout(() => {
      console.warn("QuestionDisplay: Typing fallback triggered");
      clearInterval(interval);
      setDisplayedText(question);
      setIsTyping(false);
    }, 2000);

    return () => {
      clearInterval(interval);
      clearTimeout(fallbackTimeout);
    };
  }, [question]);

  return (
    <div className="question-display glass-card">
      <div className="question-display__badge">
        💡 Question {questionNumber} of {totalQuestions}
      </div>
      <p className="question-display__text">
        {displayedText}
        {isTyping && <span className="question-display__cursor" />}
      </p>
    </div>
  );
}

export default QuestionDisplay;
