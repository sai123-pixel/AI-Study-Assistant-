import pypdfium2 as pdfium
import os
import re

class PDFService:
    @staticmethod
    def extract_text(file_path: str) -> str:
        text = ""
        try:
            doc = pdfium.PdfDocument(file_path)
            for page in doc:
                text += page.get_textpage().get_text_range() + "\n"
        except Exception as e:
            print(f"Extraction error: {e}")
            return ""
        
        return PDFService.clean_text(text)

    @staticmethod
    def clean_text(text: str) -> str:
        if not text:
            return ""
        # Remove multiple newlines and spaces
        text = re.sub(r'\n\s*\n', '\n\n', text)
        text = re.sub(r' +', ' ', text)
        return text.strip()
