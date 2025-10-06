# main.py - WarpInsight FastAPI Application
# Path: backend/app/main.py

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
import logging

# Import configuration
from .config import settings

# Import database
from .db.mongodb import (
    connect_to_mongo,
    close_mongo_connection,
    create_indexes,
    get_database
)

# Import models for initialization
from .models.role import ensure_default_roles

# Import routes (uncomment as you create them)
# from .api.auth import router as auth_router
# from .api.users import router as users_router

# Configure logging
logging.basicConfig(
    level=logging.DEBUG if settings.DEBUG else logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)


# Lifespan context manager for startup/shutdown events
@asynccontextmanager
async def lifespan(app: FastAPI):
    """
    Handle application startup and shutdown.
    Replaces Flask's before_first_request and teardown_appcontext.
    """
    # ========== STARTUP ==========
    logger.info("🚀 Starting WarpInsight API...")
    logger.info(f"Environment: {settings.ENVIRONMENT}")
    logger.info(f"Debug mode: {settings.DEBUG}")
    
    # 1. Connect to MongoDB
    await connect_to_mongo()
    
    # 2. Create database indexes
    await create_indexes()
    
    # 3. Initialize default roles
    db = await get_database()
    await ensure_default_roles(db)
    
    logger.info("✅ Application startup complete")
    
    yield
    
    # ========== SHUTDOWN ==========
    logger.info("🛑 Shutting down WarpInsight API...")
    await close_mongo_connection()
    logger.info("✅ Application shutdown complete")


# Create FastAPI app (replaces Flask's create_app)
app = FastAPI(
    title=settings.APP_NAME,
    description="PageSpeed Analysis Platform API",
    version=settings.APP_VERSION,
    lifespan=lifespan,
    docs_url=f"{settings.API_V1_PREFIX}/docs",
    redoc_url=f"{settings.API_V1_PREFIX}/redoc",
    openapi_url=f"{settings.API_V1_PREFIX}/openapi.json",
    debug=settings.DEBUG
)

# Configure CORS (replaces Flask-CORS)
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.BACKEND_CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ========== ROOT ROUTES ==========

@app.get("/")
async def root():
    """Root endpoint"""
    return {
        "message": f"{settings.APP_NAME} API",
        "version": settings.APP_VERSION,
        "status": "running",
        "environment": settings.ENVIRONMENT
    }


@app.get("/ping")
async def ping():
    """Health check endpoint (Flask equivalent)"""
    return {"ok": True}


@app.get("/api/health")
async def health_check():
    """Detailed health check"""
    return {
        "status": "healthy",
        "service": "warpinsight-api",
        "version": settings.APP_VERSION,
        "environment": settings.ENVIRONMENT
    }


# ========== REGISTER ROUTERS (equivalent to Flask blueprints) ==========

# Uncomment as you create the route files
# app.include_router(
#     auth_router,
#     prefix=f"{settings.API_V1_PREFIX}/auth",
#     tags=["Authentication"]
# )
# 
# app.include_router(
#     users_router,
#     prefix=f"{settings.API_V1_PREFIX}/users",
#     tags=["Users"]
# )


# ========== ERROR HANDLERS ==========

from fastapi import Request, status
from fastapi.responses import JSONResponse
from fastapi.exceptions import RequestValidationError


@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError):
    """Handle validation errors"""
    return JSONResponse(
        status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
        content={
            "detail": exc.errors(),
            "message": "Validation error"
        }
    )


@app.exception_handler(Exception)
async def general_exception_handler(request: Request, exc: Exception):
    """Handle general exceptions"""
    logger.error(f"Unhandled exception: {exc}", exc_info=True)
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={
            "message": "Internal server error",
            "detail": str(exc) if settings.DEBUG else "An error occurred"
        }
    )


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        app,
        host="0.0.0.0",
        port=8000,
        reload=settings.DEBUG
    )