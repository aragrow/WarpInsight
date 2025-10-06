# backend/tests/test_auth.py
import json

def test_register_and_login_success(client, db):
    # Ensure clean users collection
    db.users.delete_many({})

    register_payload = {
        "name": "Test User",
        "email": "test@example.com",
        "password": "password123"
    }

    # Register
    rv = client.post("/api/auth/register", json=register_payload)
    assert rv.status_code == 201, rv.get_data(as_text=True)
    j = rv.get_json()
    assert "user_id" in j

    # Duplicate register -> 409
    rv2 = client.post("/api/auth/register", json=register_payload)
    assert rv2.status_code == 409

    # Login wrong password -> 401
    rv3 = client.post("/api/auth/login", json={"email": "test@example.com", "password": "wrong"})
    assert rv3.status_code == 401

    # Login success
    rv4 = client.post("/api/auth/login", json={"email": "test@example.com", "password": "password123"})
    assert rv4.status_code == 200
    j4 = rv4.get_json()
    assert j4["user"]["email"] == "test@example.com"
    assert "id" in j4["user"] or "id" in j4["user"].get("id", "")

def test_register_validation(client, db):
    db.users.delete_many({})

    # missing fields
    rv = client.post("/api/auth/register", json={"email":"no-name@example.com","password":"password123"})
    assert rv.status_code == 400

    # short password
    rv2 = client.post("/api/auth/register", json={"name":"x","email":"a@b.com","password":"short"})
    assert rv2.status_code == 400

    # invalid email
    rv3 = client.post("/api/auth/register", json={"name":"x","email":"not-an-email","password":"password123"})
    assert rv3.status_code == 400