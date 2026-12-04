import json
from pydantic import ValidationError
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import StrOutputParser
from .models import ProcessTicketResponse

PROMPT = ChatPromptTemplate.from_messages([
    ("system",
        "you are a support ticket classifier. "
        "Return ONLY valid JSON, no extra text. "
        "Allowed category values: Technical, Billing, Sales. "
        "Allowed sentiment values: Positive, Neutral, Negative. "),
    ("user",
    "Ticket text:\n{description}\n\n"
    "Return JSON with exactly these keys:\n"
    "{{"
    "\"category\": \"Technical|Billing|Sales\", "
    "\"sentiment\": \"Positive|Neutral|Negative\""
    "}}")

])

class LLMClassifier:
    def __init__(self, chat_model):
        self.chat_model = chat_model
        self.chain = PROMPT | self.chat_model | StrOutputParser()

    def classify(self, description: str) -> ProcessTicketResponse:
        raw = self.chain.invoke({"description": description}).strip()
        raw = raw.strip("` \n`")
        if raw.lower().startswith("json"):
            raw = raw[4:].strip()

        try:
            data = json.loads(raw)
            return ProcessTicketResponse(**data)
        except (json.JSONDecodeError, ValidationError):
            repair = (
                "Fix into valid JSON ONLY with keys category and sentiment. "
                "No extra keys.\n\nBad output:\n" + raw
            )
            repaired = (self.chat_model | StrOutputParser()).invoke(repair).strip()
            repaired = repaired.strip("` \n`")
            data = json.loads(repaired)
            return ProcessTicketResponse(**data)