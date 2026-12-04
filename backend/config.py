import os
from pathlib import Path

from dotenv import load_dotenv


class Config:
    def __init__(self):
        self.env_file = Path(__file__).resolve().with_name(".env")

        load_dotenv(self.env_file, override=False)

        # Application
        self.APP_NAME = os.getenv("APP_NAME", "python-fullstack")
        self.APP_ENV = os.getenv("APP_ENV", "development")

        # Flask
        self.FLASK_HOST = os.getenv("FLASK_HOST", "127.0.0.1")
        self.FLASK_PORT = int(os.getenv("FLASK_PORT", "5000"))
        self.FLASK_DEBUG = os.getenv("FLASK_DEBUG", "0") == "1"

        # MariaDB
        self.DB_HOST = os.getenv("DB_HOST", "127.0.0.1")
        self.DB_PORT = int(os.getenv("DB_PORT", "3306"))
        self.DB_NAME = os.getenv("DB_NAME", "member_db")
        self.DB_USER = os.getenv("DB_USER", "app_user")
        self.DB_PASSWORD = os.getenv("DB_PASSWORD", "")

        self.validate()

    def validate(self):
        if not self.DB_PASSWORD:
            raise ValueError("DB_PASSWORD is required")

        if not 1 <= self.FLASK_PORT <= 65535:
            raise ValueError("Invalid FLASK_PORT")

        if not 1 <= self.DB_PORT <= 65535:
            raise ValueError("Invalid DB_PORT")

        if self.APP_ENV == "production" and self.FLASK_DEBUG:
            raise ValueError("Debug mode is not allowed in production")
