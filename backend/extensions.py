# backend/extensions.py
from pymongo import MongoClient
from pymongo.errors import ServerSelectionTimeoutError
from flask_cors import CORS
from flask_login import LoginManager
from flask_session import Session
from flask_wtf import CSRFProtect
from bson import ObjectId

# extension instances (initialized in init_extensions)
login_manager = LoginManager()
sess = Session()
csrf = CSRFProtect()

def init_extensions(app):
    # CORS
    CORS(app, origins=[app.config["FRONTEND_ORIGIN"]])

    # MongoDB client
    uri = app.config["MONGO_URI"]
    if not uri:
        raise RuntimeError("MONGO_URI is required")

    client = MongoClient(
        uri,
        serverSelectionTimeoutMS=5000,
        maxPoolSize=app.config.get("MONGO_MAX_POOL", 50),
        tls=True
    )

    # quick ping
    try:
        client.admin.command("ping")
        app.logger.info("Connected to MongoDB")
    except ServerSelectionTimeoutError as exc:
        app.logger.error("MongoDB connection failed: %s", exc)
        raise

    # select DB (prefer explicit env var)
    db_name = app.config.get("MONGO_DB_NAME")
    if db_name:
        db = client[db_name]
    else:
        db = client.get_database()  # OK only if URI includes DB
    app.db_client = client
    app.db = db

    # Flask-Login, Flask-Session, CSRFProtect
    login_manager.init_app(app)
    sess.init_app(app)
    csrf.init_app(app)

    # Optional: where to redirect if login required for non-API endpoints
    login_manager.login_view = "auth.login_page"  # adjust if you have a login page route

    # User loader for flask-login (closure captures app)
    @login_manager.user_loader
    def load_user(user_id):
        try:
            oid = ObjectId(user_id)
        except Exception:
            return None
        user_doc = app.db.users.find_one({"_id": oid})
        if not user_doc:
            return None
        # Import here to avoid circular import at module import time
        from backend.models.user import User
        return User(user_doc)