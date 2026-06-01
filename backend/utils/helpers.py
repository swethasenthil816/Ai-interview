"""Utility helpers for the AI Interview Platform."""

from __future__ import annotations

import re
import uuid


def generate_session_id() -> str:
    """Return a new UUID-4 string to uniquely identify a session."""
    return str(uuid.uuid4())


def extract_name(text: str) -> str:
    """Best-effort extraction of a person's name from free-form text.

    Handles common patterns such as:
      - "My name is Swetha"
      - "I'm Swetha"
      - "I am Swetha Reddy"
      - "Swetha here"
      - "This is Swetha"
      - "Call me Swetha"
      - "Hey, I'm Swetha"
      - Plain single/double-word input like "Swetha"

    Returns the extracted name or the cleaned original text as a fallback.
    """
    cleaned = clean_text(text)

    # Ordered list of patterns (most specific first).
    patterns: list[str] = [
        r"(?:my name is|i'm|i am|this is|call me|they call me)\s+(.+)",
        r"^([\w'-]+(?:\s+[\w'-]+)?)\s+here$",
    ]

    for pattern in patterns:
        match = re.search(pattern, cleaned, re.IGNORECASE)
        if match:
            name = match.group(1).strip().rstrip(".,!?")
            # Capitalise each word
            return name.title()

    # Fallback: if the answer is short (1-3 words) treat the whole thing as a name.
    words = cleaned.rstrip(".,!?").split()
    if 1 <= len(words) <= 3:
        return " ".join(words).title()

    return cleaned.title()


def clean_text(text: str) -> str:
    """Strip leading/trailing whitespace and collapse internal whitespace."""
    return re.sub(r"\s+", " ", text.strip())
