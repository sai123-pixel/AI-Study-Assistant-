print("Testing imports...")
try:
    from app.core.config import Config
    print("Config imported")
    from app.services.pdf_service import PDFService
    print("PDFService imported")
    from app.services.vector_service import VectorService
    print("VectorService imported")
    from app.services.ai_service import AIService
    print("AIService imported")
    print("All imports successful!")
except Exception as e:
    import traceback
    traceback.print_exc()
