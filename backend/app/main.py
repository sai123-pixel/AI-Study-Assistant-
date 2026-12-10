from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import shutil
import os
import logging
from typing import Optional, List

from app.core.config import Config
from app.services.pdf_service import PDFService
from app.services.vector_service import VectorService
from app.services.ai_service import AIService

# Setup Logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(title="AI Study Assistant API", version="2.0")

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Models
class QueryRequest(BaseModel):
    filename: str
    query: Optional[str] = None

# Endpoints
@app.get("/health")
async def health():
    return {"status": "online", "engine": "Gemini-2.0"}

@app.post("/upload")
def upload_pdf(file: UploadFile = File(...)):
    try:
        file_path = os.path.join(Config.UPLOAD_DIR, file.filename)
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
        
        # 1. Extract Text
        text = PDFService.extract_text(file_path)
        if not text or not text.strip():
            raise HTTPException(
                status_code=400,
                detail="No readable text could be extracted from this PDF."
            )
        PDFService.save_extracted_text(file.filename, text)
        
        # 2. Vectorize
        VectorService.create_vector_store(text, file.filename)
        
        return {"filename": file.filename, "status": "processed"}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Upload error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/summary")
async def get_summary(req: QueryRequest):
    try:
        # Get context for summary (heuristic: search for basics)
        context = VectorService.get_relevant_context(req.filename, "overview, introduction, summary, main points", k=5)
        summary = await AIService.generate_summary(context)
        return {"summary": summary}
    except Exception as e:
        logger.error(f"Summary error: {e}")
        raise HTTPException(status_code=500, detail=f"Generation failed: {str(e)}")

@app.post("/quiz")
async def get_quiz(req: QueryRequest):
    try:
        context = VectorService.get_relevant_context(req.filename, "key facts, definitions, important concepts", k=5)
        quiz = await AIService.generate_quiz(context)
        return {"quiz": quiz}
    except Exception as e:
        logger.error(f"Quiz error: {e}")
        raise HTTPException(status_code=500, detail="Failed to generate quiz")

@app.post("/flashcards")
async def get_flashcards(req: QueryRequest):
    try:
        context = VectorService.get_relevant_context(req.filename, "glossary, terms, keywords, definitions", k=5)
        flashcards = await AIService.generate_flashcards(context)
        return {"flashcards": flashcards}
    except Exception as e:
        logger.error(f"Flashcards error: {e}")
        raise HTTPException(status_code=500, detail="Failed to generate flashcards")

@app.post("/chat")
async def chat(req: QueryRequest):
    if not req.query:
        raise HTTPException(status_code=400, detail="Query is required")
    try:
        context = VectorService.get_relevant_context(req.filename, req.query, k=5)
        answer = await AIService.chat(context, req.query)
        return {"answer": answer}
    except Exception as e:
        logger.error(f"Chat error: {e}")
        raise HTTPException(status_code=500, detail="Failed to get chat response")

@app.post("/lecture")
async def get_lecture(req: QueryRequest):
    try:
        context = VectorService.get_relevant_context(req.filename, "detailed explanation, core topics, main arguments, tutorial", k=10)
        lecture = await AIService.generate_lecture(context)
        return {"lecture": lecture}
    except Exception as e:
        logger.error(f"Lecture error: {e}")
        raise HTTPException(status_code=500, detail="Failed to generate lecture")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
