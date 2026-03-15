import requests
import json
import time

BASE_URL = "http://localhost:8000"

def test_api():
    print("Testing API...")
    # 1. Health
    res = requests.get(f"{BASE_URL}/health")
    print("Health:", res.json())

    # 2. Create dummy txt simulating PDF (API might accept any file and try to extract text)
    # Actually wait, app/services/pdf_service.py might strictly require a PDF file. Let's send a valid empty/small pdf.
    from reportlab.pdfgen import canvas
    c = canvas.Canvas("test_study.pdf")
    c.drawString(100, 750, "Machine Learning is the study of computer algorithms that can improve automatically through experience.")
    c.drawString(100, 730, "Important concepts include Supervised Learning, Unsupervised Learning, and Reinforcement Learning.")
    c.save()

    # 3. Upload PDF
    with open("test_study.pdf", "rb") as f:
        res = requests.post(f"{BASE_URL}/upload", files={"file": f})
    print("Upload:", res.json())

    filename = "test_study.pdf"

    # 4. Summary
    res = requests.post(f"{BASE_URL}/summary", json={"filename": filename})
    print("Summary:", json.dumps(res.json(), indent=2)[:500])

    # 5. Quiz
    res = requests.post(f"{BASE_URL}/quiz", json={"filename": filename})
    if res.status_code == 200:
        print("Quiz success:", json.dumps(res.json(), indent=2)[:500])
    else:
        print("Quiz failed:", res.text)

    # 6. Flashcards
    res = requests.post(f"{BASE_URL}/flashcards", json={"filename": filename})
    if res.status_code == 200:
        print("Flashcards success:", json.dumps(res.json(), indent=2)[:500])
    else:
        print("Flashcards failed:", res.text)

if __name__ == "__main__":
    test_api()
