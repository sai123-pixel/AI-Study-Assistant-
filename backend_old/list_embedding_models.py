import google.generativeai as genai
import os
import json
from dotenv import load_dotenv

load_dotenv()
api_key = os.getenv("GOOGLE_API_KEY")
genai.configure(api_key=api_key)

models = []
try:
    for m in genai.list_models():
        if 'embedContent' in m.supported_generation_methods:
            models.append({"name": m.name, "display_name": m.display_name})
    with open("embedding_models.json", "w") as f:
        json.dump(models, f, indent=2)
    print("Embedding models saved to embedding_models.json")
except Exception as e:
    print(f"Error: {e}")
