# backend/app.py
# How to run: flask --app backend --debug run --port=5001uv

from . import create_app
import os

app = create_app()

if __name__ == "__main__":
    port = int(os.getenv("PORT", 5001))
    debug = os.getenv("FLASK_ENV") == "development"
    # Note: Flask's built-in server is for development only
    app.run(host="0.0.0.0", port=port, debug=debug) 