import google.generativeai as genai
import os
import asyncio
from dotenv import load_dotenv

load_dotenv()
genai.configure(api_key=os.getenv("GOOGLE_API_KEY"))

async def test():
    models = ["models/gemini-2.0-flash", "models/gemini-flash-latest"]
    for m in models:
        try:
            print(f"Testing {m}...")
            model = genai.GenerativeModel(m)
            res = model.generate_content("Say hi")
            print(f"Success {m}: {res.text}")
        except Exception as e:
            print(f"Failed {m}: {e}")

if __name__ == "__main__":
    asyncio.run(test())
