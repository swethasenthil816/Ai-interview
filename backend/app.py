"""Flask application entry-point for the AI Interview Platform."""

from __future__ import annotations

from dotenv import load_dotenv

# Load environment variables before anything else touches Config.
load_dotenv()

from flask import Flask, jsonify
from flask_cors import CORS

from config import Config
from routes.interview_routes import interview_bp


def create_app() -> Flask:
    """Application factory — creates and configures the Flask app."""

    app = Flask(__name__)
    app.config["SECRET_KEY"] = Config.SECRET_KEY

    # Enable CORS for all origins during development.
    CORS(app, resources={r"/api/*": {"origins": "*"}})

    # ---- Register blueprints ------------------------------------------------
    app.register_blueprint(interview_bp)

    # ---- Health-check route --------------------------------------------------
    @app.route("/api/health", methods=["GET"])
    def health_check():
        return jsonify({"status": "healthy", "service": "AI Interview Platform API"}), 200

    return app


# ---------------------------------------------------------------------------
# Run the dev server when executed directly.
# ---------------------------------------------------------------------------
if __name__ == "__main__":
    app = create_app()
    app.run(host="0.0.0.0", port=5000, debug=Config.DEBUG)
