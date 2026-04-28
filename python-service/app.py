from flask import Flask, request, jsonify
from pptx import Presentation

app = Flask(__name__)


@app.route("/health", methods=["GET"])
def health():
    return jsonify({"status": "ok"})


@app.route("/extract-text", methods=["POST"])
def extract_text():
    body = request.get_json(silent=True) or {}
    file_path = body.get("filePath")

    if not file_path:
        return jsonify({"message": "filePath is required"}), 400

    try:
        presentation = Presentation(file_path)
        content = []

        for slide in presentation.slides:
            for shape in slide.shapes:
                if hasattr(shape, "text") and shape.text:
                    content.append(shape.text.strip())

        return jsonify({"text": " ".join(content)})
    except Exception as err:
        return jsonify({"message": "Failed to parse PPT", "details": str(err)}), 500


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5001, debug=True)
