import pypdfium2 as pdfium
import pdfplumber
import os
import re
import logging
from concurrent.futures import ThreadPoolExecutor
import google.generativeai as genai
from app.core.config import Config

logger = logging.getLogger(__name__)

class PDFService:
    @staticmethod
    def extract_text(file_path: str) -> str:
        text = ""
        try:
            # Primary extraction with pdfium (fast)
            doc = pdfium.PdfDocument(file_path)
            try:
                for page in doc:
                    text += page.get_textpage().get_text_range() + "\n"
            finally:
                doc.close()
        except Exception as e:
            logger.warning(f"pdfium extraction failed, falling back to pdfplumber: {e}")

        if not text.strip():
            try:
                # Fallback to pdfplumber (more robust for some PDFs)
                with pdfplumber.open(file_path) as pdf:
                    for page in pdf.pages:
                        text += (page.extract_text() or "") + "\n"
            except Exception as e:
                logger.warning(f"pdfplumber extraction failed: {e}")

        if not text.strip() and Config.GOOGLE_API_KEY:
            logger.info("No embedded text found; attempting OCR via Gemini vision.")
            text = PDFService._extract_text_via_gemini(file_path)

        return PDFService.clean_text(text)

    @staticmethod
    def _transcribe_images(images: list, batch_idx: int, total_batches: int) -> str:
        """Transcribe a batch of pre-rendered PIL images with Gemini."""
        model = genai.GenerativeModel(Config.DEFAULT_MODEL)
        prompt = (
            "Transcribe all readable text from these scanned document pages in exact order. "
            "Preserve headings, bullet points, and key terms. Return only the extracted text."
        )
        response = model.generate_content(
            [prompt, *images],
            request_options={"timeout": 60},
        )
        logger.info(f"OCR batch {batch_idx + 1}/{total_batches} completed.")
        return response.text or ""

    @staticmethod
    def _extract_text_via_gemini(file_path: str, batch_size: int = 8) -> str:
        """Fallback OCR for scanned/image-only PDFs using batched Gemini vision calls."""
        genai.configure(api_key=Config.GOOGLE_API_KEY)
        doc = pdfium.PdfDocument(file_path)
        try:
            total_pages = len(doc)
            if total_pages == 0:
                return ""
            # Render all pages sequentially because pypdfium2 is not thread-safe.
            batches = []
            for start in range(0, total_pages, batch_size):
                end = min(start + batch_size, total_pages)
                batches.append([doc[idx].render(scale=1.2).to_pil() for idx in range(start, end)])
        finally:
            doc.close()

        total_batches = len(batches)
        results = [""] * total_batches
        with ThreadPoolExecutor(max_workers=4) as executor:
            futures = {
                executor.submit(PDFService._transcribe_images, imgs, idx, total_batches): idx
                for idx, imgs in enumerate(batches)
            }
            for future, idx in futures.items():
                results[idx] = future.result()

        return "\n\n".join(part for part in results if part)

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
