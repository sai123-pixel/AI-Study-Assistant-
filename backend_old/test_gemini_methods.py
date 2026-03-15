import google.generativeai as genai
import os
import asyncio
from dotenv import load_dotenv

load_dotenv()
genai.configure(api_key=os.getenv("GOOGLE_API_KEY"))

async def test():
    try:
        model = genai.GenerativeModel("gemini-1.5-flash")
        print(f"Testing {model.model_name}")
        # Try async call
        res = await model.generate_content_async("Say hi")
        print(f"Result: {res.text}")
    except Exception as e:
        print(f"Async failed: {e}")
        # Try sync call
        try:
            res = model.generate_content("Say hi")
            print(f"Sync Result: {res.text}")
        except Exception as e2:
            print(f"Sync failed: {e2}")

asyncio.run(test())
