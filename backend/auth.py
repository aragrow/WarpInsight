# backend/auth.py
from flask import Blueprint, request, jsonify, redirect, url_for, render_template, current_app
from flask_login import login_user, logout_user, login_required, current_user
from backend.services import auth_service    # adjust import based on your package layout
from backend.models.user import User, UserModel
from backend.models.role import RoleModel
import re
from pymongo.errors import DuplicateKeyError

bp = Blueprint("auth", __name__, url_prefix="/api/auth")

EMAIL_RE = re.compile(r"^[^@]+@[^@]+\.[^@]+$")


@bp.route("/register", methods=["POST"])
def register():
    data = request.get_json(silent=True) or {}
    name = data.get("name")
    email = data.get("email")
    password = data.get("password")
    roles = data.get("roles", ["user"])

    errors = {}
    if not name:
        errors["name"] = "Name is required."
    if not email or not EMAIL_RE.match(email):
        errors["email"] = "Enter a valid email address."
    if not password or len(password) < 8:
        errors["password"] = "Password must be at least 8 characters."
    invalid = [r for r in roles if not RoleModel.validate_role(current_app.db, r)]
    if invalid:
        errors["roles"] = f"Invalid roles: {invalid}"

    if errors:
        return jsonify({"errors": errors}), 400

    try:
        user_doc = auth_service.register(current_app.db, name, email, password, roles=roles)
    except DuplicateKeyError:
        return jsonify({"errors": {"email": "Email already registered."}}), 400
    except ValueError as exc:
        return jsonify({"errors": {"message": str(exc)}}), 400

    # login user via Flask-Login
    login_user(User(user_doc))

    # respond JSON for API clients, or redirect for browser flows
    if request.is_json or "application/json" in request.headers.get("Accept", ""):
        return jsonify({"message": "created", "redirect": "/dashboard"}), 201
    return redirect(url_for("dashboard.index"))


@bp.route("/login", methods=["POST"])
def login():
    data = request.get_json(silent=True) or {}
    email = data.get("email")
    password = data.get("password")
    if not email or not password:
        return jsonify({"error": "Missing email or password"}), 400

    user_doc = UserModel.find_by_email(current_app.db, email)
    if not user_doc or not auth_service.verify_password(user_doc.get("password", ""), password):
        return jsonify({"error": "Invalid credentials"}), 401

    login_user(User(user_doc))
    return jsonify({"message": "ok", "redirect": "/dashboard"}), 200


@bp.route("/logout", methods=["GET", "POST"])
@login_required
def logout():
    logout_user()
    if request.is_json or "application/json" in request.headers.get("Accept", ""):
        return jsonify({"message": "logged out", "redirect": "/auth/login"}), 200
    return redirect(url_for("auth_ui.login_page"))  # if you use a UI login page