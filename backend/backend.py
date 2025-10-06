import os
from flask import Flask
from flask_cors import CORS
from pymongo import MongoClient
from pymongo.errors import ServerSelectionTimeoutError, ConfigurationError
from dotenv import load_dotenv

# Load .env from backend/.env for local development
load_dotenv()


def create_app(test_config=None):
    """Application factory for WarpInsight backend."""
    app = Flask(__name__, instance_relative_config=True)

    # Basic config from environment
    app.config.from_mapping(
        SECRET_KEY=os.getenv("SECRET_KEY", "dev"),
        MONGO_URI=os.getenv("MONGO_URI"),
        MONGO_DB_NAME=os.getenv("MONGO_DB_NAME"),
        FRONTEND_ORIGIN=os.getenv("FRONTEND_ORIGIN", "http://localhost:5173")
    )

    if test_config:
        app.config.update(test_config)

    # CORS - restrict in production by setting FRONTEND_ORIGIN
    CORS(app, origins=[app.config["FRONTEND_ORIGIN"]])

    # Validate Mongo configuration
    if not app.config["MONGO_URI"]:
        raise RuntimeError("MONGO_URI environment variable is required")

    # Create Mongo client
    client = MongoClient(
        app.config["MONGO_URI"],
        serverSelectionTimeoutMS=5000,
        maxPoolSize=int(os.getenv("MONGO_MAX_POOL", 50)),
        tls=True,
    )

    # Test connection
    try:
        client.admin.command("ping")
        app.logger.info("Connected to MongoDB")
    except ServerSelectionTimeoutError as exc:
        app.logger.error("Could not connect to MongoDB: %s", exc)
        raise

    # Choose database: prefer explicit MONGO_DB_NAME from env
    db_name = app.config.get("MONGO_DB_NAME")
    if db_name:
        db = client[db_name]
    else:
        try:
            db = client.get_database()
        except ConfigurationError:
            raise RuntimeError(
                "No database specified. Set MONGO_DB_NAME in env or include DB name in MONGO_URI."
            )

    app.db = db

    # Ensure indexes
    try:
        app.db.users.create_index("email", unique=True, background=True)
    except Exception:
        # Index creation failure should not crash the app startup in all cases; log and continue
        app.logger.exception("Failed to ensure indexes on users collection")

    # Register blueprints
    from backend.api.auth import bp as auth_bp
    app.register_blueprint(auth_bp)

    # Health check
    @app.route("/ping")
    def ping():
        return {"ok": True, "message": "Backend is running"}

    return app


if __name__ == "__main__":
    # Run direct for development
    app = create_app()
    port = int(os.getenv("PORT", 5001))
    debug = os.getenv("FLASK_ENV") == "development"
    app.run(host="0.0.0.0", port=port, debug=debug)