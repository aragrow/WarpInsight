# backend/dashboard.py
from flask import Blueprint, render_template
from flask_login import login_required, current_user

bp = Blueprint("dashboard", __name__, template_folder="templates")

@bp.route("/dashboard")
@login_required
def index():
    return render_template("dashboard/index.html", user=current_user._doc)