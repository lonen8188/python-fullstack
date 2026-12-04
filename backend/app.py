from flask import Flask, jsonify
from werkzeug.exceptions import HTTPException

from config import Config
from db import Database

from repositories.member_repository import (
    MemberRepository
)

from services.member_service import (
    MemberService
)

from routes.member_routes import (
    create_member_blueprint
)

from exceptions import (
    ValidationError,
    MemberNotFoundError,
    DuplicateEmailError
)


def create_app(config=None):
    if config is None:
        config = Config()

    app = Flask(__name__)

    # Application configuration
    app.config["APP_NAME"] = config.APP_NAME
    app.config["APP_ENV"] = config.APP_ENV
    app.config["MAX_CONTENT_LENGTH"] = 64 * 1024

    app.json.ensure_ascii = False

    # Dependency injection
    database = Database(config)

    repository = MemberRepository(database)

    service = MemberService(repository)

    # Register Blueprint
    app.register_blueprint(
        create_member_blueprint(service)
    )

    # Basic API
    @app.get("/")
    def index():
        return jsonify({
            "service": config.APP_NAME,
            "environment": config.APP_ENV,
            "message": "Flask backend is running"
        })

    @app.get("/api/health")
    def health():
        return jsonify({
            "status": "ok",
            "service": config.APP_NAME
        })

    # Custom exception handlers
    @app.errorhandler(ValidationError)
    def handle_validation_error(error):
        return jsonify({
            "error": "validation_error",
            "message": str(error)
        }), 400

    @app.errorhandler(MemberNotFoundError)
    def handle_not_found(error):
        return jsonify({
            "error": "member_not_found",
            "message": str(error)
        }), 404

    @app.errorhandler(DuplicateEmailError)
    def handle_duplicate_email(error):
        return jsonify({
            "error": "duplicate_email",
            "message": str(error)
        }), 409

    @app.errorhandler(HTTPException)
    def handle_http_error(error):
        response = error.get_response()

        response.set_data(
            app.json.dumps({
                "error": error.name,
                "message": error.description
            })
        )

        response.content_type = "application/json"

        return response

    @app.errorhandler(Exception)
    def handle_unexpected_error(error):
        app.logger.exception(
            "Unexpected application error"
        )

        return jsonify({
            "error": "internal_server_error",
            "message": "An unexpected error occurred"
        }), 500

    return app


config = Config()
app = create_app(config)


if __name__ == "__main__":
    app.run(
        host=config.FLASK_HOST,
        port=config.FLASK_PORT,
        debug=config.FLASK_DEBUG
    )
