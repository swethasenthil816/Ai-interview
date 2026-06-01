"""LLM service — generates interview questions via OpenRouter API."""

from __future__ import annotations

import json
from pathlib import Path
import requests

from config import Config
from models.interview_session import InterviewSession

# ---------------------------------------------------------------------------
# Prompt template (loaded once at module level)
# ---------------------------------------------------------------------------
_PROMPT_PATH = Path(__file__).resolve().parent.parent / "prompts" / "interview_prompt.txt"
_PROMPT_TEMPLATE: str = _PROMPT_PATH.read_text(encoding="utf-8")


# ---------------------------------------------------------------------------
# OpenRouter client session (re-uses TCP connection for low latency)
# ---------------------------------------------------------------------------
_session = requests.Session()


def _format_conversation_history(history: list[dict[str, str]]) -> str:
    """Convert the conversation history list into a readable string."""
    if not history:
        return "No conversation yet — this is the first question."

    lines: list[str] = []
    for entry in history:
        role = entry["role"].capitalize()
        lines.append(f"{role}: {entry['content']}")
    return "\n".join(lines)


def generate_question(session: InterviewSession) -> str:
    """Generate the next interview question for the given session.

    For question 1, the welcome/name question is returned directly (no API
    call needed). For questions 2-5, the full prompt is sent to OpenRouter so
    the model can generate a contextual follow-up.
    """

    # --- Question 1: fixed welcome question ---
    if session.current_question_number == 1:
        return (
            f"Welcome! Thank you for joining this interview for the "
            f"{session.job_role} position. Before we begin, could you "
            f"please tell me your name?"
        )

    # --- Questions 2-5: OpenRouter-generated ---
    prompt = _PROMPT_TEMPLATE.format(
        job_role=session.job_role,
        experience_level=session.experience_level,
        conversation_history=_format_conversation_history(session.conversation_history),
        current_question_number=session.current_question_number,
        candidate_name=session.candidate_name or "Unknown",
    )

    url = "https://openrouter.ai/api/v1/chat/completions"
    headers = {
        "Authorization": f"Bearer {Config.OPENROUTER_API_KEY}",
        "Content-Type": "application/json",
        "HTTP-Referer": "http://localhost:5000",
        "X-Title": "AI Interview Platform",
    }
    
    payload = {
        "model": Config.OPENROUTER_MODEL,
        "messages": [
            {"role": "user", "content": prompt}
        ]
    }

    try:
        response = _session.post(url, headers=headers, json=payload, timeout=20)
        response.raise_for_status()
        res_json = response.json()
        
        if "choices" in res_json and len(res_json["choices"]) > 0:
            return res_json["choices"][0]["message"]["content"].strip()
        else:
            raise ValueError(f"Unexpected response structure from OpenRouter: {res_json}")
    except Exception as exc:
        print(f"OpenRouter API error: {exc}")
        # Fallback question if OpenRouter fails
        return (
            f"Could you tell me more about your experience in {session.job_role} "
            f"and how you deal with challenges in this field?"
        )

