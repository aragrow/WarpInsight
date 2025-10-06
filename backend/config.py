# background/config.py

import os
from dotenv import load_dotenv

load_dotenv()  # loads .env in development

class Config:
    SECRET_KEY = os.getenv("SECRET_KEY", "dev")
    MONGO_URI = os.getenv("MONGO_URI")
    MONGO_DB_NAME = os.getenv("MONGO_DB_NAME")
    FRONTEND_ORIGIN = os.getenv("FRONTEND_ORIGIN", "http://localhost:5173")
    MONGO_MAX_POOL = int(os.getenv("MONGO_MAX_POOL", 50))
    FLASK_ENV = os.getenv("FLASK_ENV", "production")

def load_config(app, test_config=None):
    app.config.from_object(Config)
    if test_config:
        app.config.update(test_config)