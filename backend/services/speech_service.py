"""Speech service — generates human-like TTS audio using Microsoft Edge neural voices."""

from __future__ import annotations

import asyncio
import io
import edge_tts

# Use a natural-sounding female voice
DEFAULT_VOICE = "en-US-JennyNeural"
# Alternative voices you can try:
# "en-US-GuyNeural"       — male US English
# "en-US-AriaNeural"      — female US English  
# "en-GB-SoniaNeural"     — female British English
# "en-IN-NeerjaNeural"    — female Indian English


async def _generate_audio(text: str, voice: str = DEFAULT_VOICE) -> bytes:
    """Generate speech audio from text using Edge TTS (async)."""
    communicate = edge_tts.Communicate(text, voice)
    audio_data = b""
    async for chunk in communicate.stream():
        if chunk["type"] == "audio":
            audio_data += chunk["data"]
    return audio_data


def generate_speech(text: str, voice: str = DEFAULT_VOICE) -> bytes:
    """Generate speech audio from text. Returns MP3 bytes.
    
    This is the synchronous wrapper called from Flask routes.
    """
    try:
        loop = asyncio.new_event_loop()
        asyncio.set_event_loop(loop)
        # Add a strict timeout of 5.0 seconds to prevent backend blocking/hanging if Microsoft connection is throttled
        audio_bytes = loop.run_until_complete(
            asyncio.wait_for(_generate_audio(text, voice), timeout=5.0)
        )
        loop.close()
        return audio_bytes
    except Exception as e:
        print(f"Edge TTS error: {e}")
        return b""


def process_text_for_speech(text: str) -> str:
    """Clean text for TTS output — removes markdown artifacts and normalizes whitespace."""
    import re
    cleaned = text
    cleaned = re.sub(r'\*+', '', cleaned)
    cleaned = re.sub(r'#+\s*', '', cleaned)
    cleaned = re.sub(r'\[([^\]]+)\]\([^)]+\)', r'\1', cleaned)
    cleaned = re.sub(r'`([^`]+)`', r'\1', cleaned)
    cleaned = re.sub(r'\s+', ' ', cleaned).strip()
    return cleaned
