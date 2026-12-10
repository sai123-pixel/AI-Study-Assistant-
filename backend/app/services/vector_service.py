import os
from langchain_community.vectorstores import FAISS
from langchain_huggingface import HuggingFaceEmbeddings
from langchain_text_splitters import RecursiveCharacterTextSplitter
from app.core.config import Config

class VectorService:
    _embeddings = None

    @classmethod
    def get_embeddings(cls):
        if cls._embeddings is None:
            # Using a lightweight, high-quality local model
            cls._embeddings = HuggingFaceEmbeddings(model_name="all-MiniLM-L6-v2")
        return cls._embeddings

    @staticmethod
    def create_vector_store(text: str, filename: str):
        if not text or not text.strip():
            raise ValueError("Cannot create vector index from empty text.")

        text_splitter = RecursiveCharacterTextSplitter(
            chunk_size=1000,
            chunk_overlap=200
        )
        chunks = text_splitter.split_text(text)
        if not chunks:
            raise ValueError("No text chunks were produced for indexing.")
        
        vs = FAISS.from_texts(chunks, VectorService.get_embeddings())
        save_path = os.path.join(Config.VECTOR_DIR, filename)
        vs.save_local(save_path)
        return save_path

    @staticmethod
    def get_relevant_context(filename: str, query: str, k: int = 5) -> str:
        load_path = os.path.join(Config.VECTOR_DIR, filename)
        if not os.path.exists(load_path):
            raise FileNotFoundError(f"Vector index for {filename} not found.")
            
        vs = FAISS.load_local(
            load_path, 
            VectorService.get_embeddings(), 
            allow_dangerous_deserialization=True
        )
        docs = vs.similarity_search(query, k=k)
        return "\n\n".join([doc.page_content for doc in docs])
