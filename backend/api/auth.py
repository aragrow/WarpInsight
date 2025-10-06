from flask import Blueprint, request, jsonify, current_app
from pymongo.errors import DuplicateKeyError
from ..services.auth_service import register, verify_password
from ..models.user import find_by_email, to_public

bp = Blueprint("auth", __name__)

@bp.route("/register", methods=["POST"])
def register_route():
    data = request.get_json() or {}
    name = data.get("name","").strip()
    email = data.get("email","").strip().lower()
    password = data.get("password","")

    try:
        user_id = register(current_app.db, name, email, password)
        return jsonify({"message":"Account created", "user_id": user_id}), 201
    except DuplicateKeyError:
        return jsonify({"message":"Email already registered"}), 409
    except ValueError as ve:
        return jsonify({"message": str(ve)}), 400
    except Exception as e:
        current_app.logger.exception("Register error: %s", e)
        return jsonify({"message":"Internal error"}), 500

@bp.route("/login", methods=["POST"])
def login_route():
    data = request.get_json() or {}
    email = data.get("email","").strip().lower()
    password = data.get("password","")

    user = find_by_email(current_app.db, email)
    if not user:
        return jsonify({"message":"Invalid credentials"}), 401

    if not verify_password(user["password"], password):
        return jsonify({"message":"Invalid credentials"}), 401

    # TODO: issue JWT or session cookie here
    return jsonify({"message":"Login successful", "user": to_public(user)}), 200