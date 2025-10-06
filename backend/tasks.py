# backend/tasks.py

from pymongo.errors import OperationFailure

def create_indexes(app):
    try:
        app.db.users.create_index("email", unique=True, background=True)
        app.logger.info("Ensured unique index on users.email")
    except OperationFailure as e:
        app.logger.exception("Failed to create index: %s", e)