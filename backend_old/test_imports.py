try:
    from langchain.chains import create_retrieval_chain
    from langchain.chains.combine_documents import create_stuff_documents_chain
    print("Standard LangChain detected")
except ImportError:
    print("Standard LangChain failed")
