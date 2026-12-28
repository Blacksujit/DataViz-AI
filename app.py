"""Local development entry point: python app.py"""
from app import create_app

if __name__ == "__main__":
    create_app().run(port=5000)
