"""Serving of generated videos."""
import os

from flask import jsonify, send_from_directory
from werkzeug.utils import secure_filename

from ..paths import UPLOADS as UPLOADS_FOLDER
from . import main


@main.route('/uploads/videos/<filename>',methods=['GET'])
def uploaded_file(filename):
    return send_from_directory(UPLOADS_FOLDER, filename)


@main.route('/uploads/<path:filename>', methods=['GET'])
def serve_multi_model_file(filename):
    return send_from_directory(UPLOADS_FOLDER, filename)


@main.route('/outputs/<video_name>', methods=['GET'])
def serve_video(video_name):
    """Serve generated video file"""
    video_path = os.path.join(UPLOADS_FOLDER, secure_filename(video_name))
    if not os.path.exists(video_path):
        return jsonify({"error": "Video not found"}), 404
    return send_from_directory(UPLOADS_FOLDER, secure_filename(video_name))
