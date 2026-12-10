import google.generativeai as genai
import json
import re
from app.core.config import Config

if Config.GOOGLE_API_KEY:
    genai.configure(api_key=Config.GOOGLE_API_KEY)

class AIService:
    def __init__(self):
        if Config.GOOGLE_API_KEY:
            genai.configure(api_key=Config.GOOGLE_API_KEY)

    @staticmethod
    def _parse_json(text: str):
        # Extract JSON from markdown blocks if present
        match = re.search(r'```json\s*(.*?)\s*```', text, re.DOTALL)
        if match:
            text = match.group(1)
        try:
            return json.loads(text)
        except:
            return None

    @staticmethod
    async def generate_summary(context: str):
        model = genai.GenerativeModel(Config.DEFAULT_MODEL)
        prompt = f"""
        Act as an expert academic assistant. Summarize the following document content into a clear, structured JSON format.
        Focus on key concepts, definitions, and main takeaways.
        
        Required JSON Structure:
        {{
            "short_summary": "1-2 sentences overview",
            "detailed_summary": "In-depth paragraph",
            "key_points": ["point 1", "point 2", ...],
            "topics_covered": ["topic 1", "topic 2", ...]
        }}

        CONTEXT:
        {context}
        """
        response = model.generate_content(prompt)
        return AIService._parse_json(response.text)

    @staticmethod
    async def generate_quiz(context: str, count: int = 5):
        model = genai.GenerativeModel(Config.DEFAULT_MODEL)
        prompt = f"""
        Create {count} high-quality multiple-choice questions (MCQs) based on the context provided.
        Return ONLY a JSON array.

        Required JSON Structure for each item:
        {{
            "question": "The question text",
            "options": {{
                "A": "Option text",
                "B": "Option text",
                "C": "Option text",
                "D": "Option text"
            }},
            "correct_answer": "A/B/C/D",
            "explanation": "Brief explanation of why it is correct",
            "difficulty": "Easy/Medium/Hard"
        }}

        CONTEXT:
        {context}
        """
        response = model.generate_content(prompt)
        return AIService._parse_json(response.text)

    @staticmethod
    async def generate_flashcards(context: str, count: int = 5):
        model = genai.GenerativeModel(Config.DEFAULT_MODEL)
        prompt = f"""
        Create {count} flashcards for study based on the context. 
        Focus on definitions, formulas, or key dates.
        Return ONLY a JSON array.

        Required JSON Structure for each item:
        {{
            "front": "Question or Term",
            "back": "Answer or Definition"
        }}

        CONTEXT:
        {context}
        """
        response = model.generate_content(prompt)
        return AIService._parse_json(response.text)

    @staticmethod
    async def chat(context: str, query: str):
        model = genai.GenerativeModel(Config.DEFAULT_MODEL)
        prompt = f"""
        You are a helpful AI Study Assistant. Answer the user's question based ONLY on the provided document context.
        If the answer is not in the context, politely say you don't know based on the document.
        Use markdown for formatting.

        CONTEXT:
        {context}

        USER QUESTION:
        {query}
        """
        response = model.generate_content(prompt)
        return response.text

    @staticmethod
    async def generate_lecture(context: str):
        model = genai.GenerativeModel(Config.DEFAULT_MODEL)
        prompt = f"""
        Act as a professional university professor. Create an engaging, structured lecture based on the following document content.
        Break it down into logical parts and use an educational tone.
        
        Required JSON Structure:
        {{
            "title": "Clear and engaging lecture title",
            "introduction": "Engaging intro setting the stage",
            "sections": [
                {{
                    "heading": "Topic heading",
                    "content": "Detailed explanation with examples",
                    "key_takeaway": "One sentence summary of this section"
                }}
            ],
            "analogy": "A simple real-world analogy to explain the core concept",
            "conclusion": "Final wrap-up points",
            "practice_prompt": "A reflective question for the student"
        }}

        CONTEXT:
        {context}
        """
        response = model.generate_content(prompt)
        return AIService._parse_json(response.text)
