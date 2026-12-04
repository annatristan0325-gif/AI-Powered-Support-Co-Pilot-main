from pydantic import BaseModel, Field
from typing import Literal

Category = Literal["Technical", "Billing", "Sales"]
Sentiment = Literal["Positive", "Neutral", "Negative"]

class ProcessTicketRequest(BaseModel):
    ticket_id: str | None = None
    description: str = Field(..., min_length=3)

class ProcessTicketResponse(BaseModel):
    category: Category
    sentiment: Sentiment
