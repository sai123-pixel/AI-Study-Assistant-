# StudyBuddy AI v2: Premium Learning System

A state-of-the-art AI Study Assistant built with a clean modular architecture and high-end design.

## ✨ Premium Features
- **Glassmorphic UI**: Contemporary design with blur effects and vibrant gradients.
- **Gemini-2.0 Powered**: Leverages the latest generative models for summarization, quizzes, and flashcards.
- **Local Embeddings**: Fast and private document vectorization using `all-MiniLM-L6-v2`.
- **RAG Chat**: Real-time context-aware chat with document grounding.
- **Active Recall**: 3D animated flashcards for better memory retention.

## 🛠 Tech Stack
- **Frontend**: Next.js 14, Framer Motion, Lucide Icons, Vanilla CSS.
- **Backend**: FastAPI, LangChain, FAISS, Pypdfium2.
- **AI**: Google Gemini Pro & Flash.

## 🚀 Quick Start

### Backend
1. `cd backend`
2. `python -m venv venv`
3. `venv\Scripts\activate`
4. `pip install -r requirements.txt`
5. Create `.env` with `GOOGLE_API_KEY`
6. `python run.py`

### Frontend
1. `cd frontend`
2. `npm install`
3. `npm run dev`

## 📂 Project Structure
- `/backend`: FastAPI application with modular services.
- `/frontend`: Next.js application with a premium design system.
- `/uploads`: Temporary storage for study materials.
- `/vector_indices`: Local FAISS databases for each document.
