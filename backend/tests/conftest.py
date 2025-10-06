# backend/tests/conftest.py
import pytest
import mongomock
from importlib import import_module

@pytest.fixture
def app(monkeypatch):
    """
    Create a Flask app configured for testing where backend.extensions.init_extensions
    is monkeypatched to attach a mongomock DB instead of connecting to Atlas.
    """
    # Monkeypatch the init_extensions function before importing the app factory
    extensions = import_module("backend.extensions")

    def fake_init_extensions(app):
        # create a mongomock client and attach to the app
        client = mongomock.MongoClient()
        db_name = app.config.get("MONGO_DB_NAME") or "test_warpinsight"
        app.db_client = client
        app.db = client[db_name]

    monkeypatch.setattr(extensions, "init_extensions", fake_init_extensions)

    # Now import the app factory and create the app
    backend = import_module("backend")
    create_app = getattr(backend, "create_app")
    test_config = {
        "TESTING": True,
        "SECRET_KEY": "test-secret",
        "MONGO_DB_NAME": "test_warpinsight"
    }
    app = create_app(test_config)
    yield app

@pytest.fixture
def client(app):
    return app.test_client()

@pytest.fixture
def db(app):
    return app.db