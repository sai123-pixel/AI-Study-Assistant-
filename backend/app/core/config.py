import os
from dotenv import load_dotenv

load_dotenv()

class Config:
    GOOGLE_API_KEY = os.getenv("GOOGLE_API_KEY")
    UPLOAD_DIR = "uploads"
    VECTOR_DIR = "vector_indices"
    EXTRACTED_TEXT_DIR = "extracted_text"
    
    # AI Config
    DEFAULT_MODEL = "gemini-flash-lite-latest"
    AVAILABLE_MODELS = [
        "gemini-flash-latest",
        "gemini-flash-lite-latest",
        "gemini-2.0-flash"
    ]

# Ensure directories exist
for d in [Config.UPLOAD_DIR, Config.VECTOR_DIR, Config.EXTRACTED_TEXT_DIR]:
    if not os.path.exists(d):
        os.makedirs(d)
