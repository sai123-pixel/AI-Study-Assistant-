import httpx
import pytest
import os
import time
import asyncio

BASE_URL = "http://127.0.0.1:8000"
TEST_PDF = r"c:\Users\saiba\Downloads\Antigravity\Ai assistant\uploads\test.pdf"

@pytest.mark.asyncio
async def test_health():
    async with httpx.AsyncClient(timeout=60.0) as client:
        response = await client.get(f"{BASE_URL}/health")
        assert response.status_code == 200
        assert response.json()["status"] == "Active"

@pytest.mark.asyncio
async def test_upload():
    if not os.path.exists(TEST_PDF):
        # Create a dummy PDF if it doesn't exist
        from reportlab.pdfgen import canvas
        c = canvas.Canvas(TEST_PDF)
        c.drawString(100, 750, "This is a test PDF for AI Study Assistant.")
        c.drawString(100, 730, "Operating System is a software that manages hardware.")
        c.save()

    async with httpx.AsyncClient(timeout=60.0) as client:
        with open(TEST_PDF, "rb") as f:
            files = {"file": ("test.pdf", f, "application/pdf")}
            response = await client.post(f"{BASE_URL}/upload", files=files)
        
        assert response.status_code == 200
        assert response.json()["filename"] == "test.pdf"
        assert response.json()["status"] == "Ready"

@pytest.mark.asyncio
async def test_summary():
    await asyncio.sleep(2)
    async with httpx.AsyncClient(timeout=60.0) as client:
        payload = {"filename": "test.pdf", "query": ""}
        response = await client.post(f"{BASE_URL}/summary", json=payload)
        
        # Could be 200 (Success) or 429 (Rate limit)
        assert response.status_code in [200, 429]
        if response.status_code == 200:
            data = response.json()
            assert "summary" in data
            assert "short_summary" in data["summary"]

@pytest.mark.asyncio
async def test_quiz():
    await asyncio.sleep(2)
    async with httpx.AsyncClient(timeout=60.0) as client:
        payload = {"filename": "test.pdf", "query": ""}
        response = await client.post(f"{BASE_URL}/quiz", json=payload)
        
        assert response.status_code in [200, 429]
        if response.status_code == 200:
            data = response.json()
            assert "quiz" in data
            assert isinstance(data["quiz"], list)

@pytest.mark.asyncio
async def test_flashcards():
    await asyncio.sleep(2)
    async with httpx.AsyncClient(timeout=60.0) as client:
        payload = {"filename": "test.pdf", "query": ""}
        response = await client.post(f"{BASE_URL}/flashcards", json=payload)
        
        assert response.status_code in [200, 429]
        if response.status_code == 200:
            data = response.json()
            assert "flashcards" in data
            assert isinstance(data["flashcards"], list)

@pytest.mark.asyncio
async def test_chat():
    await asyncio.sleep(2)
    async with httpx.AsyncClient(timeout=60.0) as client:
        payload = {"filename": "test.pdf", "query": "What is an Operating System?"}
        response = await client.post(f"{BASE_URL}/chat", json=payload)
        
        assert response.status_code == 200
        assert "answer" in response.json()
