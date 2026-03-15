from langchain_huggingface import HuggingFaceEmbeddings
import logging

logging.basicConfig(level=logging.INFO)
print("Initializing Local Embeddings...")
try:
    embeddings = HuggingFaceEmbeddings(model_name="all-MiniLM-L6-v2")
    print("Local Embeddings initialized. Testing...")
    vec = embeddings.embed_query("Hello world")
    print(f"Success! Vector length: {len(vec)}")
except Exception as e:
    print(f"Failed to initialize local embeddings: {str(e)}")
