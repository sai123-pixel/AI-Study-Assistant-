print("Loading HuggingFaceEmbeddings...")
try:
    from langchain_huggingface import HuggingFaceEmbeddings
    model = HuggingFaceEmbeddings(model_name="all-MiniLM-L6-v2")
    print("Model loaded successfully!")
    test_query = "Hello world"
    vec = model.embed_query(test_query)
    print(f"Embedding successful! Vector size: {len(vec)}")
except Exception as e:
    import traceback
    traceback.print_exc()
