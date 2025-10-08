# backend/tests/unit/password_creation.py
"""
Standalone test script for backend/test/unit/password_creation.py.

This script demonstrates and verifies the functionality of password hashing,
verification, and defensive truncation against the 72-byte bcrypt limit.

TO RUN:
1. Ensure your current working directory is the parent of the 'backend' folder.
2. Run: python3 test_password_utils.py
"""
import sys
import os
import logging

# Setup logging to see the debug output and warnings
logging.basicConfig(level=logging.DEBUG, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger("test_script")

# --- Configuration to allow importing the module using project structure ---
# This ensures the directory containing 'backend' is on the path, allowing 
# the 'backend.app.auth.password_utils' import to resolve correctly.
current_dir = os.path.dirname(os.path.abspath(__file__))
# Navigate up two levels to the directory containing the 'backend' folder
project_root_containing_backend = os.path.abspath(os.path.join(current_dir, '..', '..')) 
sys.path.insert(0, project_root_containing_backend)

try:
    # Adjusted import path: From project_root, path is backend.app.auth.password_utils
    # This assumes the test file is executed in a way that allows root path resolution.
    from app.auth.password_utils import hash_password, verify_password
    logger.info("Successfully imported hash_password and verify_password.")
except ImportError as e:
    logger.error(f"Failed to import password_utils. Check the import path and ensure the 'backend' directory is in your PYTHONPATH. Error: {e}")
    sys.exit(1)
# --- End Configuration ---

# Setup logging to see the debug output and warnings
logging.basicConfig(level=logging.DEBUG, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger("test_script")

# --- Configuration to allow importing the module ---
# Add the parent directory of 'backend' to the path to resolve the module import
sys.path.insert(0, os.path.join(os.path.dirname(__file__), 'backend', 'app'))
# --- End Configuration ---

def run_test_scenario(name: str, password: str, expected_to_hash: bool = True):
    """Runs a single test case for hashing and verification."""
    print("-" * 50)
    logger.info(f"TEST SCENARIO: {name}")
    logger.info(f"Original Password Length (chars): {len(password)}")
    logger.info(f"Original Password Byte Length: {len(password.encode('utf-8'))} bytes")
    
    hashed_password = None
    
    try:
        # 1. Hashing
        hashed_password = hash_password(password)
        logger.info("HASHING SUCCESSFUL.")
        print(f"Hashed Password: {hashed_password[:30]}...")
        
        # 2. Verification
        is_valid = verify_password(password, hashed_password)
        
        if is_valid:
            logger.info("VERIFICATION SUCCESS: Password matched hash.")
        else:
            logger.error("VERIFICATION FAILED: Password did not match hash.")
            
    except ValueError as e:
        if not expected_to_hash:
            logger.info(f"TEST SUCCESS: Hashing failed as expected. Error: {e}")
        else:
            logger.error(f"TEST FAILURE: Hashing failed unexpectedly. Error: {e}")
            
    except Exception as e:
        logger.error(f"An unexpected error occurred: {e}", exc_info=True)


if __name__ == "__main__":
    
    # 1. Normal Password (Should work fine)
    run_test_scenario(
        name="1. Normal Password (30 chars / 30 bytes)",
        password="my_short_and_safe_password_123"
    )

    # 2. Edge-Case Password (Exactly 72 bytes - should work fine)
    # 72 characters (1 byte each)
    run_test_scenario(
        name="2. Edge-Case Password (72 chars / 72 bytes)",
        password="a" * 72
    )
    
    # 3. Oversized Password (73+ bytes - should trigger truncation)
    # 73 characters (1 byte each)
    run_test_scenario(
        name="3. Oversized Password (73 chars / 73 bytes)",
        password="a" * 73
    )

    # 4. Multi-byte Oversized Password (Should trigger truncation)
    # A password that uses 3-byte characters, quickly exceeding the limit
    run_test_scenario(
        name="4. Multi-byte Oversized Password (50 chars, ~150 bytes)",
        password="✅" * 50 # 50 characters, 3 bytes each = 150 bytes
    )

    print("-" * 50)
    logger.info("Testing complete.")
