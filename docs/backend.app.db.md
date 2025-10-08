# Explanation of MongoDB Backend Utility (mongo.py)
The backend/app/db/mongo.py file provides the essential asynchronous utilities for connecting to and managing the MongoDB instance used by the application. It ensures a robust, indexed, and reliable data layer.

## Core Connection Management
This file is designed to manage the global lifecycle of the MongoDB client, using the motor library for asynchronous access, which is necessary for modern Python web frameworks.

Function

Purpose

Details

connect_to_mongo()

Startup hook

Initializes the global AsyncIOMotorClient and connects to the database name specified in settings. It tests the connection using _client.server_info() and immediately calls create_indexes().

close_mongo_connection()

Shutdown hook

Gracefully closes the MongoDB client connection.

get_database()

Runtime Access

A runtime utility that returns the AsyncIOMotorDatabase instance, ensuring that the database is connected before any collection operation is attempted.

check_database_health()

Health Check

Used by endpoints to verify the database is reachable by calling _client.server_info().

## .Database Indexing (create_indexes)
The create_indexes function is vital for application performance and ensuring data integrity and automated cleanup. It applies various types of indexes, including unique indexes for integrity and TTL (Time-To-Live) indexes for automated data expiration.

Collection

Index Field(s)

Type / Purpose

Relevance to Frontend Services

users

email

Unique Index: Enforces that no two users can share the same email.

Directly supports authService.register and authService.login.



failedLoginAttempts

Standard Index: Supports queries related to brute-force protection/account locking.

Supports authService.handleAuthError logic (e.g., 429 errors).

otp_codes

expiresAt

TTL Index: Automatically deletes codes after they expire, preventing stale data.

Supports authService.request2FAChallenge and authService.verify2FA.



userId, method

Compound Index: Fast lookup of a specific user's OTP for a given method (email/sms).



two_factor_sessions

expiresAt

TTL Index: Automatically deletes temporary 2FA session tokens.

Supports authService.verify2FA flow.



sessionToken

Unique Index: Ensures session tokens are unique.



password_reset_tokens

expiresAt

TTL Index: Automatically deletes reset tokens after they expire.

Supports authService.requestPasswordReset.



token

Unique Index: Ensures reset tokens are unique.



analysis_results

userId, timestamp

Compound Sort Index: Efficiently retrieves a user's results, sorted by the latest timestamp.

Supports paginated queries in analysisService.getResults.

analysis_jobs

jobId

Unique Index: Ensures unique job IDs.

Supports analysisService.getJob and analysisService.getJobStatus.



userId, status

Compound Index: Fast retrieval of jobs for a specific user based on their current status (e.g., running, completed).

Supports analysisService.getJobs filtered by status.

subscriptions

userId

Unique Index: Enforces one subscription record per user.

Supports backend billing and feature access control.

auth_events

userId, timestamp

Compound Sort Index: Used for security monitoring to quickly see a user's recent login/logout/failure events.

Supports backend security and audit logs.

Note: The use of TTL indexes is a crucial backend optimization, offloading cleanup tasks from the application code to MongoDB itself.