"""InterviewSession model — holds all state for a single interview."""

from __future__ import annotations

from dataclasses import dataclass, field
from datetime import datetime, timezone
from typing import Any


@dataclass
class InterviewSession:
    """Represents a single interview session with a candidate."""

    session_id: str
    job_role: str
    experience_level: str
    candidate_name: str = ""
    questions: list[str] = field(default_factory=list)
    answers: list[str] = field(default_factory=list)
    current_question_number: int = 1
    status: str = "active"  # 'active' | 'completed'
    conversation_history: list[dict[str, str]] = field(default_factory=list)
    created_at: datetime = field(default_factory=lambda: datetime.now(timezone.utc))

    def to_dict(self) -> dict[str, Any]:
        """Serialise the session to a JSON-friendly dictionary."""
        return {
            "session_id": self.session_id,
            "job_role": self.job_role,
            "experience_level": self.experience_level,
            "candidate_name": self.candidate_name,
            "questions": self.questions,
            "answers": self.answers,
            "current_question_number": self.current_question_number,
            "status": self.status,
            "conversation_history": self.conversation_history,
            "created_at": self.created_at.isoformat(),
        }
