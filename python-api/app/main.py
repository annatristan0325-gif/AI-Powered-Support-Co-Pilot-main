import os
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
from langchain_openai import ChatOpenAI
from supabase import create_client, Client
from typing import Optional

from .models import ProcessTicketRequest, ProcessTicketResponse
from .llm import LLMClassifier

load_dotenv()

app = FastAPI(title="AI-Powered Support CoPilot API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

classifier: LLMClassifier | None = None
supabase: Client | None = None


@app.on_event("startup")
def startup():
    global classifier, supabase
    model = ChatOpenAI(
        model=os.getenv("LLM_MODEL", "gpt-4o-mini"),
        api_key=os.getenv("OPENAI_API_KEY"),
    )
    classifier = LLMClassifier(model)
    
    # Initialize Supabase client if credentials are provided
    supabase_url = os.getenv("SUPABASE_URL")
    supabase_key = os.getenv("SUPABASE_SERVICE_ROLE_KEY")
    if supabase_url and supabase_key:
        supabase = create_client(supabase_url, supabase_key)


@app.get("/health")
def health():
    return {"ok": True}


@app.post("/process-ticket")
def process_ticket(req: ProcessTicketRequest):
    if not req.description or len(req.description.strip()) < 3:
        raise HTTPException(status_code=422, detail="description is required")

    assert classifier is not None
    
    # Classify the ticket
    result = classifier.classify(req.description.strip())
    
    # Update Supabase if ticket_id is provided and Supabase is configured
    if req.ticket_id and supabase is not None:
        try:
            supabase.table("tickets").update({
                "category": result.category,
                "sentiment": result.sentiment,
                "processed": True
            }).eq("id", req.ticket_id).execute()
        except Exception as e:
            # Log error but don't fail the request
            print(f"Error updating Supabase: {e}")
    
    return result
