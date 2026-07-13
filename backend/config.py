import os
from dotenv import load_dotenv

load_dotenv()

MODEL_NAME      = os.getenv("MODEL_NAME",      "llama3-8b-8192")
FRONTEND_ORIGIN = os.getenv("FRONTEND_ORIGIN", "http://localhost:5173")
# GROQ_API_KEY is read directly in llm_client.py via os.environ