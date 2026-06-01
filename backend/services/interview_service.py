"""Interview orchestration service — ties sessions, Gemini, and business logic together."""

from __future__ import annotations

from typing import Any

from services import llm_service, session_service
from utils.helpers import extract_name

MAX_QUESTIONS = 5


def start_interview(job_role: str, experience_level: str) -> dict[str, Any]:
    """Begin a new interview: create a session and return the first question."""
    session = session_service.create_session(job_role, experience_level)

    # Generate the welcome / name question (Q1).
    first_question = llm_service.generate_question(session)
    session.questions.append(first_question)

    # Append the interviewer's question to conversation history.
    session.conversation_history.append(
        {"role": "interviewer", "content": first_question}
    )
    session_service.update_session(session.session_id, session)

    return {
        "session_id": session.session_id,
        "question": first_question,
        "question_number": session.current_question_number,
    }


def process_answer(session_id: str, answer_text: str) -> dict[str, Any]:
    """Process a candidate's answer and return either the next question or
    a completion status.
    """
    session = session_service.get_session(session_id)
    if session is None:
        raise ValueError(f"Session not found: {session_id}")

    if session.status == "completed":
        raise ValueError("This interview has already been completed.")

    # Record the candidate's answer.
    session.answers.append(answer_text)
    session.conversation_history.append(
        {"role": "candidate", "content": answer_text}
    )

    # If this was the answer to Q1, extract and store the candidate's name.
    if session.current_question_number == 1:
        session.candidate_name = extract_name(answer_text)

    # Check whether we've reached the last question.
    if session.current_question_number >= MAX_QUESTIONS:
        session.status = "completed"
        session_service.update_session(session.session_id, session)
        return {
            "is_complete": True,
            "question_number": session.current_question_number,
            "message": (
                f"Thank you{', ' + session.candidate_name if session.candidate_name else ''}! "
                "The interview is now complete. We appreciate your time and responses."
            ),
        }

    # Move to the next question.
    session.current_question_number += 1
    next_question = llm_service.generate_question(session)
    session.questions.append(next_question)
    session.conversation_history.append(
        {"role": "interviewer", "content": next_question}
    )
    session_service.update_session(session.session_id, session)

    return {
        "is_complete": False,
        "next_question": next_question,
        "question_number": session.current_question_number,
    }


def end_interview(session_id: str) -> dict[str, str]:
    """Manually end an interview early."""
    session = session_service.get_session(session_id)
    if session is None:
        raise ValueError(f"Session not found: {session_id}")

    session.status = "completed"
    session_service.update_session(session.session_id, session)

    return {"status": "completed", "session_id": session_id}
