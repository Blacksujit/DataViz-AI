"""HTML pages."""
from flask import render_template

from . import main


@main.route("/")
def index():
    return render_template("index.html")


@main.route("/text-to-video")
def text_to_video():
    return render_template("text-to-video.html")


@main.route("/csv-to-video")
def csv_to_video():
    return render_template("csv-to-video.html")


@main.route("/multi-model-template")
def multi_model_template():
    return render_template("studio.html")


@main.route("/pricing")
def pricing():
    return render_template("pricing.html")

