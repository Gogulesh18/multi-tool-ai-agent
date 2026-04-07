import os
from dotenv import load_dotenv
from langchain_groq import ChatGroq

# Load env variables
load_dotenv()

# Initialize Groq LLM (LATEST MODEL)
llm = ChatGroq(
    model_name="llama-3.1-8b-instant"
)

# Test prompt
response = llm.invoke("Explain AI agent in one line")

print(response.content)