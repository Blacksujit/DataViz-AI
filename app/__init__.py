"""DataViz AI application factory."""
import os

from flask import Flask
from flask_caching import Cache


def create_app():
    app = Flask(__name__, template_folder="../templates", static_folder="../static")
    app.config.update(
        MAX_CONTENT_LENGTH=10 * 1024 * 1024,
        SECRET_KEY=os.getenv("SECRET_KEY") or os.urandom(32),
        CACHE_TYPE="filesystem",
        CACHE_DIR=os.getenv("CACHE_DIR", "/tmp/dataviz-cache"),
        CACHE_DEFAULT_TIMEOUT=300,
        SESSION_COOKIE_HTTPONLY=True,
        SESSION_COOKIE_SAMESITE="Lax",
    )
    Cache(app)

    from .routes import main

    app.register_blueprint(main)
    return app
