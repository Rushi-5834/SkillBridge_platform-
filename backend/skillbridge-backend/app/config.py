from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    database_url: str = "sqlite:///./skillbridge.db"
    jwt_secret: str = "change-this-in-production"
    jwt_expire_minutes: int = 1440
    cors_origins: str = "http://localhost:5173,http://127.0.0.1:5173,http://localhost:3000"
    use_embeddings: bool = False

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

settings = Settings()
