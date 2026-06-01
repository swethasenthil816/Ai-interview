"""Interview API routes — Flask Blueprint mounted at /api/interview."""

from __future__ import annotations

from flask import Blueprint, jsonify, request, Response

from services import interview_service, speech_service

interview_bp = Blueprint("interview", __name__, url_prefix="/api/interview")


@interview_bp.route("/start", methods=["POST"])
def start_interview():
    """Start a new interview session.

    Expects JSON body::

        {"role": "<job_role>", "experience": "<experience_level>"}

    Returns::

        {"session_id": "...", "question": "...", "question_number": 1}
    """
    data = request.get_json(silent=True)
    if not data:
        return jsonify({"error": "Request body must be valid JSON."}), 400

    role = data.get("role")
    experience = data.get("experience")

    if not role or not experience:
        return (
            jsonify({"error": "Both 'role' and 'experience' fields are required."}),
            400,
        )

    try:
        result = interview_service.start_interview(role, experience)
        return jsonify(result), 200
    except Exception as exc:
        return jsonify({"error": str(exc)}), 500


@interview_bp.route("/answer", methods=["POST"])
def submit_answer():
    """Submit an answer for the current question.

    Expects JSON body::

        {"session_id": "...", "answer": "..."}

    Returns::

        {
            "next_question": "...",
            "is_complete": false,
            "question_number": 2
        }
    """
    data = request.get_json(silent=True)
    if not data:
        return jsonify({"error": "Request body must be valid JSON."}), 400

    session_id = data.get("session_id")
    answer = data.get("answer")

    if not session_id or not answer:
        return (
            jsonify({"error": "Both 'session_id' and 'answer' fields are required."}),
            400,
        )

    try:
        result = interview_service.process_answer(session_id, answer)
        return jsonify(result), 200
    except ValueError as exc:
        return jsonify({"error": str(exc)}), 404
    except Exception as exc:
        return jsonify({"error": str(exc)}), 500


@interview_bp.route("/end", methods=["POST"])
def end_interview():
    """Manually end an interview session early.

    Expects JSON body::

        {"session_id": "..."}

    Returns::

        {"status": "completed", "session_id": "..."}
    """
    data = request.get_json(silent=True)
    if not data:
        return jsonify({"error": "Request body must be valid JSON."}), 400

    session_id = data.get("session_id")

    if not session_id:
        return jsonify({"error": "'session_id' field is required."}), 400

    try:
        result = interview_service.end_interview(session_id)
        return jsonify(result), 200
    except ValueError as exc:
        return jsonify({"error": str(exc)}), 404
    except Exception as exc:
        return jsonify({"error": str(exc)}), 500


@interview_bp.route("/speak", methods=["POST"])
def speak_text():
    """Convert text to human-like speech audio using Edge TTS neural voices.

    Expects JSON body::

        {"text": "Hello, welcome to the interview."}

    Returns: MP3 audio bytes with Content-Type audio/mpeg
    """
    data = request.get_json(silent=True)
    if not data:
        return jsonify({"error": "Request body must be valid JSON."}), 400

    text = data.get("text")
    if not text:
        return jsonify({"error": "'text' field is required."}), 400

    try:
        clean_text = speech_service.process_text_for_speech(text)
        audio_bytes = speech_service.generate_speech(clean_text)

        if not audio_bytes:
            return jsonify({"error": "Failed to generate speech audio."}), 500

        return Response(
            audio_bytes,
            mimetype="audio/mpeg",
            headers={"Content-Disposition": "inline"}
        )
    except Exception as exc:
        return jsonify({"error": str(exc)}), 500
