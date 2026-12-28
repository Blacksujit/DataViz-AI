"""JSON endpoints that generate videos."""
import logging
import mimetypes
import os
import shutil
import time

from flask import jsonify, request, session
from werkzeug.utils import secure_filename

from ..paths import TEMP as TEMP_FOLDER, UPLOADS as UPLOADS_FOLDER
from . import main
from ..services.csv_video import create_infographic_video
from ..services.multi_model import data_storytelling_pipeline
from ..services.text_video import convert_gif_to_storytelling_video, create_animated_gif, nlp_pipeline

logger = logging.getLogger(__name__)
ALLOWED_EXTENSIONS_FOR_DATA_FILES = {"csv", "xlsx", "xls", "txt"}


def allowed_data_file(filename):
    ALLOWED_EXTENSIONS_FOR_DATA_FILES = {'csv', 'xls', 'xlsx', 'txt'}
    ext = filename.rsplit('.', 1)[1].lower()
    return '.' in filename and ext in ALLOWED_EXTENSIONS_FOR_DATA_FILES


@main.route('/process', methods=['POST'])
def process():
    try:
        logging.info("Received a request to /process")

        # Check for uploaded file
        if 'data_file' not in request.files:
            logging.error("No file part in the request")
            return jsonify({"error": "No file part in the request"}), 400

        file = request.files['data_file']
        if file.filename == '':
            logging.error("No file selected")
            return jsonify({"error": "No file selected"}), 400


        # Save the input file
        filename = secure_filename(file.filename)
        file_path = os.path.join(UPLOADS_FOLDER, filename)
        file.save(file_path)
        logging.info(f"File saved at: {file_path}")

        # Get and validate prompt
        prompt = request.form.get('prompt', '').strip()
        if not prompt:
            logging.error("Prompt is missing")
            return jsonify({"error": "Prompt is required"}), 400
        logging.info(f"Prompt received: {prompt}")

        # Process the data and generate video
        video_file = data_storytelling_pipeline(file_path, prompt)
        
        if not video_file or not os.path.exists(video_file):
            logging.error("Generated video file does not exist")
            return jsonify({"error": "Video generation failed"}), 500

        # Move video to final location with unique filename
        timestamp = int(time.time())
        final_filename = f"video_{timestamp}.mp4"
        final_video_path = os.path.join(UPLOADS_FOLDER, final_filename)
        shutil.move(video_file, final_video_path)
        logging.info(f"Video moved to: {final_video_path}")

        # Return the video URL (relative path)
        video_url = f"/uploads/videos/{final_filename}"
        
        # Verify file exists before returning
        if not os.path.exists(final_video_path):
            logging.error(f"Final video file not found at: {final_video_path}")
            return jsonify({"error": "Video file not found after moving"}), 500

        return jsonify({
            "video_file": video_url,
            "file_exists": True,
            "file_size": os.path.getsize(final_video_path)
        }), 200

    except Exception as e:
        logging.error(f"Unexpected error in /process route: {str(e)}")
        return jsonify({"error": str(e)}), 500    


@main.route("/generate_video", methods=["POST"])
def generate_video():
    try:
        # Step 1: Extract input text
        input_text = request.json.get("text", "")
        if not input_text or not isinstance(input_text, str):
            return jsonify({"error": "Invalid or missing text input"}), 400

        logger.debug(f"Input text received: {input_text}")

        # Step 2: Parse input text using the ML pipeline
        try:
            parsed_data = nlp_pipeline(input_text, "")  # Your ML model processes the text
            logger.debug(f"Parsed data: {parsed_data}")
        except Exception as e:
            logger.error(f"Error in NLP pipeline: {e}")
            return jsonify({"error": "Failed to process text input"}), 500

        # Ensure parsed_data has the required structure
        if not isinstance(parsed_data, dict) or not all(key in parsed_data for key in ["categories", "values", "text"]):
            # Invert the condition to simplify comparisons
            return jsonify({"error": "Unexpected parsed_data format"}), 500

        # Step 3: Generate an animated GIF using the parsed data
        try:
            gif_path = create_animated_gif(input_text)  # Use your existing function
            logger.debug(f"Generated GIF path: {gif_path}")
        except Exception as e:
            logger.error(f"Error generating GIF: {e}")
            return jsonify({"error": "Failed to generate GIF"}), 500

        # Step 4: Convert the GIF to a video
        try:
            video_path = convert_gif_to_storytelling_video(gif_path, input_text)  # Use your existing function
            logger.debug(f"Generated video path: {video_path}")
        except Exception as e:
            logger.error(f"Error converting GIF to video: {e}")
            return jsonify({"error": "Failed to convert GIF to video"}), 500

        # Step 5: Save the video and respond with the file path
        os.makedirs(UPLOADS_FOLDER, exist_ok=True)
        timestamp = int(time.time())
        video_filename = f"generated_video_{timestamp}.mp4"
        final_video_path = os.path.join(UPLOADS_FOLDER, video_filename)

        # Ensure the final video path is unique
        counter = 1
        while os.path.exists(final_video_path):
            video_filename = f"generated_video_{timestamp}_{counter}.mp4"
            final_video_path = os.path.join(UPLOADS_FOLDER, video_filename)
            counter += 1
 
        shutil.move(video_path, final_video_path)
        print('the video path is saved as:', final_video_path)

        return jsonify({"video_path": f"/uploads/videos/{video_filename}"}), 200

    except Exception as e:
        logger.error(f"Unexpected error: {e}")
        return jsonify({"error": "An unexpected error occurred"}), 500


@main.route('/upload', methods=['POST'])
def upload_file():
    """Handle file upload and store the file path in the session."""
    temp_path = None  # Temporary path for the uploaded file

    try:
        # Validate if file is present in the request
        if 'file' not in request.files:
            return jsonify({"error": "No file part in the request."}), 400

        file = request.files['file']
        filename = file.filename

        logger.info(f"Uploaded file: {filename}")

        # Validate if a file is selected
        if filename == '':
            return jsonify({"error": "No file selected for upload."}), 400

        # Validate file extension
        if not allowed_data_file(filename):
            detected_extension = filename.rsplit('.', 1)[1].lower() if '.' in filename else "None"
            return jsonify({
                "error": f"Invalid file type. Detected: {detected_extension}. Allowed: {', '.join(ALLOWED_EXTENSIONS_FOR_DATA_FILES)}."
            }), 400

        # Validate MIME type
        mime_type, _ = mimetypes.guess_type(filename)
        allowed_mime_types = [
            'text/csv',
            'application/vnd.ms-excel',
            'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
        ]
        if mime_type is None or mime_type not in allowed_mime_types:
            logger.info(f"Invalid MIME type: {mime_type}")
            return jsonify({"error": "Invalid file type based on MIME type."}), 400

        # Save the file to the temporary directory
        secure_name = secure_filename(filename)
        temp_path = os.path.join(TEMP_FOLDER, secure_name)
        logger.info(f"Saving uploaded file to temporary location: {temp_path}")
        file.save(temp_path)

        # Store the file path in the session for later use
        session['uploaded_csv'] = os.path.join(UPLOADS_FOLDER, secure_name)
        logger.info(f"File path stored in session: {session.get('uploaded_csv')}")

        return jsonify({"success": True, "message": "File uploaded successfully"}), 200

    except Exception as e:
        logger.error(f"Unexpected error during file upload: {e}", exc_info=True)
        return jsonify({"error": "An unexpected error occurred during file upload."}), 500

    finally:
        # Do not clean up the temp_path here as it is needed for the next step.
        pass


@main.route("/generate_video_from_csv", methods=["POST"])
def generate_video_from_csv():
    try:
        # Check for file in the request
        if 'file' not in request.files:
            return jsonify({"error": "No file part in the request"}), 400
        
        file = request.files['file']
        if file.filename == '':
            return jsonify({"error": "No selected file"}), 400
        
        if file and allowed_data_file(file.filename):
            # Save the uploaded file
            filename = secure_filename(file.filename)
            file_path = os.path.join(UPLOADS_FOLDER, filename)
            file.save(file_path)
            logger.debug(f"Uploaded file saved at: {file_path}")

            # Generate video
            final_video_path = create_infographic_video(file_path)
            if not final_video_path or not os.path.exists(final_video_path):
                logger.error("Video file was not generated successfully or path does not exist.")
                return jsonify({"error": "Failed to generate video"}), 500

            # Ensure unique video filename
            os.makedirs(UPLOADS_FOLDER, exist_ok=True)
            timestamp = int(time.time())
            video_filename = f"generated_video_from_csv_{timestamp}.mp4"
            destination_path = os.path.join(UPLOADS_FOLDER, video_filename)

            if os.path.abspath(final_video_path) != os.path.abspath(destination_path):
                try:
                    shutil.move(final_video_path, destination_path)
                except FileNotFoundError as e:
                    logger.error(f"FileNotFoundError while moving video: {e}")
                    return jsonify({"error": "Generated video file was not found"}), 500
                except PermissionError as e:
                    logger.error(f"PermissionError while moving video: {e}")
                    return jsonify({"error": "Permission denied while saving video"}), 500
                except Exception as e:
                    logger.error(f"Unexpected error while moving video: {e}")
                    return jsonify({"error": "Unexpected error occurred while saving video"}), 500

            logger.debug(f"Video successfully moved to: {destination_path}")

            # Return video URL
            return jsonify({"video_path": f"/outputs/{video_filename}"}), 200

        return jsonify({"error": "Invalid file format"}), 400

    except Exception as e:
        logger.error(f"Unexpected error: {e}")
        return jsonify({"error": "An unexpected error occurred"}), 500
