import os
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    APP_NAME: str = "VAJRA Security Scanner"
    APP_VERSION: str = "1.0.0"
    DEBUG: bool = True
    PORT: int = 8000
    HOST: str = "127.0.0.1"
    
    # Database URL: defaults to PostgreSQL async format; supports SQLite fallback
    DATABASE_URL: str = "postgresql+asyncpg://postgres:postgres@localhost:5432/vajra"
    
    # Optional dedicated test database URL
    TEST_DATABASE_URL: str = ""
    
    # LLM API configuration
    GEMINI_API_KEY: str = ""
    
    # Network scanner timeout & limits
    REQUEST_TIMEOUT_SECONDS: float = 10.0
    MAX_REDIRECTS: int = 5
    USER_AGENT: str = "VAJRA-Security-Scanner/1.0 (+https://github.com/vajra-scanner)"
    
    class Config:
        env_file = ".env"
        extra = "ignore"

settings = Settings()
