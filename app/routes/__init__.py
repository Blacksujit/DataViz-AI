"""HTTP layer: pages, API endpoints and generated-file serving."""
from flask import Blueprint

main = Blueprint("main", __name__)

from . import api, files, pages  # noqa: E402,F401  (registers the routes)
