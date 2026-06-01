"""In-memory session store for interview sessions."""

from __future__ import annotations

from models.interview_session import InterviewSession
from utils.helpers import generate_session_id

# ---------------------------------------------------------------------------
# In-memory store — keyed by session_id
# ---------------------------------------------------------------------------
_sessions: dict[str, InterviewSession] = {}


def create_session(job_role: str, experience_level: str) -> InterviewSession:
    """Create a new interview session and persist it in memory."""
    session_id = generate_session_id()
    session = InterviewSession(
        session_id=session_id,
        job_role=job_role,
        experience_level=experience_level,
    )
    _sessions[session_id] = session
    return session


def get_session(session_id: str) -> InterviewSession | None:
    """Return the session for *session_id*, or ``None`` if not found."""
    return _sessions.get(session_id)


def update_session(session_id: str, session: InterviewSession) -> None:
    """Persist an updated session back to the store."""
    _sessions[session_id] = session


def delete_session(session_id: str) -> None:
    """Remove a session from the store (no-op if it doesn't exist)."""
    _sessions.pop(session_id, None)
