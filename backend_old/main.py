import sys
import os
import asyncio
import logging
import re
import json
import shutil
import time
import random
from typing import List, Optional

from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import uvicorn

# PDF & Embeddings
import pypdf
import pypdfium2 as pdfium
import pdfplumber
from langchain_community.vectorstores import FAISS
from langchain_huggingface import HuggingFaceEmbeddings
from langchain_text_splitters import RecursiveCharacterTextSplitter
from dotenv import load_dotenv

# Direct Google AI
import google.generativeai as genai

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

load_dotenv()
API_KEY = os.getenv("GOOGLE_API_KEY")
if API_KEY:
    genai.configure(api_key=API_KEY)

# Global Config
AVAILABLE_MODELS = ["models/gemini-2.0-flash", "models/gemini-flash-latest", "models/gemini-pro-latest"]

# Directory Setup
UPLOAD_DIR, VECTOR_DIR, TEXT_DIR = "uploads", "vector_indices", "extracted_text"
for d in [UPLOAD_DIR, VECTOR_DIR, TEXT_DIR]:
    if not os.path.exists(d): os.makedirs(d)

# Global Cache
CACHE = {
    "summary": {},
    "quiz": {},
    "flashcards": {}
}

# Reliable Embedding Engine
_EMBEDDINGS = None
def get_embeddings():
    global _EMBEDDINGS
    if _EMBEDDINGS is None:
        logger.info("Initializing Local Embeddings (all-MiniLM-L6-v2)...")
        _EMBEDDINGS = HuggingFaceEmbeddings(model_name="all-MiniLM-L6-v2")
    return _EMBEDDINGS

def normalize_json(data):
    if not data: return None
    if isinstance(data, str):
        # Extract from markdown
        match = re.search(r'```json\s*(.*?)\s*```', data, re.DOTALL)
        if match:
            try: return json.loads(match.group(1))
            except: pass
        try: return json.loads(data)
        except: return None
    
    if isinstance(data, dict):
        for k in ["questions", "quiz", "flashcards", "cards", "data"]:
            if k in data and isinstance(data[k], list):
                return data[k]
    return data

async def call_gemini_safe(prompt_text, models_to_try=AVAILABLE_MODELS):
    """Robust AI Caller with rotation and pauses."""
    # Rotate models to distribute load
    random.shuffle(models_to_try)
    
    for model_name in models_to_try:
        for attempt in range(2):
            try:
                logger.info(f"AI Call: {model_name} (Attempt {attempt+1})")
                model = genai.GenerativeModel(model_name)
                # Use a separate thread for the synchronous block
                response = await asyncio.to_thread(model.generate_content, prompt_text)
                if response and response.text:
                    parsed = normalize_json(response.text)
                    if parsed: return parsed
            except Exception as e:
                err = str(e)
                if "429" in err or "quota" in err.lower():
                    logger.warning(f"Quota Hit for {model_name}. Attempting pause...")
                    await asyncio.sleep(4)
                else:
                    logger.error(f"AI Failure ({model_name}): {e}")
                    break
    return None

def clean_extracted_text(text):
    if not text: return ""
    # Fix tripled or doubled duplication errors
    if len(text) > 200:
        if len(re.findall(r'(.)\1\1', text[:200])) > 10:
            text = re.sub(r'(.)\1\1+', r'\1', text)
    
    # Generic noise removal
    noise = ["Physics Wallah", "PW experts", "support@pw.live", "www.pw.live", "ISBN:", "Copyright"]
    for p in noise:
        text = re.sub(p, "", text, flags=re.IGNORECASE)
    
    # Remove multiple spaces/newlines
    text = re.sub(r'\n\s*\n', '\n\n', text)
    return text.strip()

def extract_manual_features(text, mode="quiz"):
    """Deterministic fallback when AI is busy."""
    # Find sentences like 'Term is definition'
    patterns = [
        r'([A-Z][A-Za-z\s]{3,25})\s(?:is|means|refers to|is defined as)\s([^.!?]{20,150})',
        r'(?:Topic|Concept):\s*([A-Z][A-Za-z\s]{3,20})\n([^.!?]{20,150})'
    ]
    
    findings = []
    for p in patterns:
        f = re.findall(p, text)
        if f: findings.extend(f)
    
    # Shuffle to avoid same results
    random.shuffle(findings)
    results = []
    
    if mode == "quiz":
        for term, definition in findings[:5]:
            results.append({
                "question": f"Based on the document, what is the best definition for '{term}'?",
                "options": {
                    "A": definition.strip(),
                    "B": "A generic system component for data handling.",
                    "C": "A method for cloud-based storage allocation.",
                    "D": "A deprecated hardware interface protocol."
                },
                "correct_answer": "A",
                "difficulty": "Extracted"
            })
    else: # flashcards
        for term, definition in findings[:5]:
            results.append({"front": term.strip(), "back": definition.strip()})
            
    return results

app = FastAPI(title="StudyBuddy Engine v9 - High Availability")
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_credentials=True, allow_methods=["*"], allow_headers=["*"])

@app.get("/health")
async def health(): return {"status": "Active", "models": AVAILABLE_MODELS}

@app.post("/upload")
async def upload(file: UploadFile = File(...)):
    try:
        path = os.path.join(UPLOAD_DIR, file.filename)
        with open(path, "wb") as b: shutil.copyfileobj(file.file, b)
        
        text = ""
        try:
            doc = pdfium.PdfDocument(path)
            for p in doc: text += p.get_textpage().get_text_range() + "\n"
        except Exception as e:
            logger.warning(f"Pdfium failed: {e}. Trying secondary extract.")
            with pdfplumber.open(path) as pdf:
                for p in pdf.pages: text += (p.extract_text() or "") + "\n"
        
        text = clean_extracted_text(text)
        txt_path = os.path.join(TEXT_DIR, f"{file.filename}.txt")
        with open(txt_path, "w", encoding="utf-8") as f: f.write(text)
        
        chunks = RecursiveCharacterTextSplitter(chunk_size=1000, chunk_overlap=200).split_text(text)
        vs = FAISS.from_texts(chunks, get_embeddings())
        vs.save_local(os.path.join(VECTOR_DIR, file.filename))
        
        # Invalidate caches
        for k in CACHE: CACHE[k].pop(file.filename, None)
        
        return {"filename": file.filename, "status": "Ready"}
    except Exception as e:
        logger.error(f"Total upload failure: {e}")
        raise HTTPException(status_code=500, detail=str(e))

class Query(BaseModel):
    filename: str
    query: Optional[str] = ""

@app.post("/summary")
async def summary(req: Query):
    if req.filename in CACHE["summary"]: return {"summary": CACHE["summary"][req.filename]}
    
    idx_p = os.path.join(VECTOR_DIR, req.filename)
    if not os.path.exists(idx_p): raise HTTPException(status_code=404, detail="Analysis missing")
    
    vs = FAISS.load_local(idx_p, get_embeddings(), allow_dangerous_deserialization=True)
    ctx = vs.similarity_search("Operating system overview, features, summary, introduction", k=8)
    context = "\n\n".join([d.page_content for d in ctx])
    
    prompt = f"Summarize this document accurately. Ignore publisher noise. Return JSON with 'short_summary', 'detailed_summary', 'key_points'. CONTEXT:\n{context}"
    
    data = await call_gemini_safe(prompt)
    if data and isinstance(data, dict) and "short_summary" in data:
        CACHE["summary"][req.filename] = data
        return {"summary": data}
    
    # Fallback to Text Scraping
    txt_p = os.path.join(TEXT_DIR, f"{req.filename}.txt")
    if os.path.exists(txt_p):
        with open(txt_p, "r", encoding="utf-8") as f:
            t = f.read(500)
            return {"summary": {"short_summary": f"Document Loaded: {t}...", "detailed_summary": "AI is momentarily busy. Use the Chat module for specific questions while the engine rests.", "key_points": ["System Indexed", "Technical Scan Active"]}, "status": "fallback"}
    
    raise HTTPException(status_code=429, detail="AI Engine Busy. Try again in 60s.")

@app.post("/quiz")
async def quiz(req: Query):
    if req.filename in CACHE["quiz"]: return {"quiz": CACHE["quiz"][req.filename]}
    
    idx_p = os.path.join(VECTOR_DIR, req.filename)
    vs = FAISS.load_local(idx_p, get_embeddings(), allow_dangerous_deserialization=True)
    ctx = vs.similarity_search("Definitions and key facts", k=10)
    context = "\n\n".join([d.page_content for d in ctx])
    
    prompt = f"Return a JSON array of 5 academic MCQs based on this context. Each question needs 'question', 'options' (object), 'correct_answer' (A/B/C/D), 'difficulty'.\n\nCONTEXT:\n{context}"
    
    data = await call_gemini_safe(prompt)
    if data and isinstance(data, list):
        CACHE["quiz"][req.filename] = data
        return {"quiz": data}
    
    # Local Logic Fallback
    txt_p = os.path.join(TEXT_DIR, f"{req.filename}.txt")
    if os.path.exists(txt_p):
        with open(txt_p, "r", encoding="utf-8") as f:
            local_quiz = extract_manual_features(f.read(), "quiz")
            if local_quiz: return {"quiz": local_quiz, "status": "extracted"}
            
    raise HTTPException(status_code=429, detail="AI Quota Reached. Please wait 1 minute.")

@app.post("/flashcards")
async def flashcards(req: Query):
    if req.filename in CACHE["flashcards"]: return {"flashcards": CACHE["flashcards"][req.filename]}
    
    idx_p = os.path.join(VECTOR_DIR, req.filename)
    vs = FAISS.load_local(idx_p, get_embeddings(), allow_dangerous_deserialization=True)
    ctx = vs.similarity_search("Glossary of terms", k=10)
    context = "\n\n".join([d.page_content for d in ctx])
    
    prompt = f"Return a JSON array of 5 front/back flashcards.\n\nCONTEXT:\n{context}"
    
    data = await call_gemini_safe(prompt)
    if data and isinstance(data, list):
        CACHE["flashcards"][req.filename] = data
        return {"flashcards": data}
        
    # Local Logic Fallback
    txt_p = os.path.join(TEXT_DIR, f"{req.filename}.txt")
    if os.path.exists(txt_p):
        with open(txt_p, "r", encoding="utf-8") as f:
            local_cards = extract_manual_features(f.read(), "flashcards")
            if local_cards: return {"flashcards": local_cards, "status": "extracted"}
            
    raise HTTPException(status_code=429, detail="AI Engine Busy.")

@app.post("/chat")
async def chat(req: Query):
    idx_p = os.path.join(VECTOR_DIR, req.filename)
    if not os.path.exists(idx_p): return {"answer": "Document not uploaded."}
    
    vs = FAISS.load_local(idx_p, get_embeddings(), allow_dangerous_deserialization=True)
    ctx = vs.similarity_search(req.query, k=5)
    context = "\n\n".join([d.page_content for d in ctx])
    
    prompt = f"Answer this question based ONLY on the provided context if possible. Context:\n{context}\n\nUser Question: {req.query}"
    
    # Try one fast model for chat
    try:
        model = genai.GenerativeModel("models/gemini-2.0-flash")
        res = await asyncio.to_thread(model.generate_content, prompt)
        return {"answer": res.text}
    except:
        return {"answer": "My AI thoughts are currently queued due to high volume. Please ask again in 10 seconds!"}

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)
