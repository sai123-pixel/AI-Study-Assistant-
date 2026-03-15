import google.generativeai as genai
import os
from dotenv import load_dotenv

load_dotenv()
api_key = os.getenv("GOOGLE_API_KEY")
genai.configure(api_key=api_key)

models_to_test = ["gemini-flash-latest", "gemini-flash-lite-latest", "gemini-pro-latest"]

for model_name in models_to_test:
    print(f"\nTesting {model_name}...")
    try:
        model = genai.GenerativeModel(model_name)
        response = model.generate_content("Say hello")
        print(f"SUCCESS: {response.text[:50]}")
    except Exception as e:
        print(f"FAILED: {e}")
