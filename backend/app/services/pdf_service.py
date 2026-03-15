import pypdfium2 as pdfium
import pdfplumber
import os
import re
from app.core.config import Config

class PDFService:
    @staticmethod
    def extract_text(file_path: str) -> str:
        text = ""
        try:
            # Primary extraction with pdfium (fast)
            doc = pdfium.PdfDocument(file_path)
            for page in doc:
                text += page.get_textpage().get_text_range() + "\n"
        except Exception as e:
            # Fallback to pdfplumber (more robust for some PDFs)
            with pdfplumber.open(file_path) as pdf:
                for page in pdf.pages:
                    text += (page.extract_text() or "") + "\n"
        
        return PDFService.clean_text(text)

    @staticmethod
    def clean_text(text: str) -> str:
        if not text:
            return ""
        
        # Remove common noise patterns
        # Fix duplications if any (some OCR/Extractors double up)
        text = re.sub(r'(.)\1\1+', r'\1', text) 
        
        # Remove multiple newlines and spaces
        text = re.sub(r'\n\s*\n', '\n\n', text)
        text = re.sub(r' +', ' ', text)
        
        return text.strip()

    @staticmethod
    def save_extracted_text(filename: str, text: str):
        path = os.path.join(Config.EXTRACTED_TEXT_DIR, f"{filename}.txt")
        with open(path, "w", encoding="utf-8") as f:
            f.write(text)
        return path
