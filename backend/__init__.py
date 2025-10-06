# backend/init.py

from flask import Flask
from .config import load_config
from .extensions import init_extensions
from .tasks import create_indexes

def create_app(test_config=None):
    app = Flask(__name__, instance_relative_config=True)

    # 1) config
    load_config(app, test_config)

    # 2) extensions (attach app.db, etc.)
    init_extensions(app)

    # 3) register blueprints
    from .api.auth import bp as auth_bp
    app.register_blueprint(auth_bp, url_prefix="/api/auth")

    # 4) startup tasks (indexes)
    create_indexes(app)

    # 5) health check
    @app.route("/ping")
    def ping():
        return {"ok": True}

    return app