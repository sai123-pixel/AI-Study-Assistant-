import google.generativeai as genai
import os
from dotenv import load_dotenv
import json
import re

load_dotenv()

class AIService:
    def __init__(self):
        api_key = os.getenv("GOOGLE_API_KEY")
        if api_key:
            genai.configure(api_key=api_key)
        self.model = genai.GenerativeModel("gemini-1.5-flash") # Using flash for speed

    async def generate_summary(self, text: str):
        prompt = f"""
        Extract a professional summary from the following PDF content. 
        Format the output as a valid JSON object with the following structure:
        {{
            "title": "Document Title (Guess based on content)",
            "one_liner": "A single sentence summary",
            "overview": "A detailed 2-3 paragraph overview",
            "key_takeaways": ["point 1", "point 2", "point 3", "point 4", "point 5"],
            "tone": "Brief description of the document's tone"
        }}

        TEXT CONTENT:
        {text[:15000]} # Limiting to first 15k chars for prompt safety
        """
        
        try:
            response = self.model.generate_content(prompt)
            # Clean JSON response from markdown blocks if present
            clean_text = re.sub(r'```json\s*(.*?)\s*```', r'\1', response.text, flags=re.DOTALL)
            return json.loads(clean_text)
        except Exception as e:
            print(f"AI Error: {e}")
            return {{
                "error": "Failed to generate summary",
                "details": str(e)
            }}
