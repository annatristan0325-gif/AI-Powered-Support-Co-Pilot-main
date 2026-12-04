# AI-Powered Support Co-Pilot

A comprehensive full-stack AI system for processing support tickets with real-time categorization, sentiment analysis, and automated notifications.

## 🏗️ Architecture Overview

This project consists of four main components:

1. **Database (Supabase)**: Stores tickets with real-time capabilities
2. **AI Microservice (Python + FastAPI)**: Processes tickets using LLM for categorization and sentiment analysis
3. **Low-Code Automation (n8n)**: Orchestrates the workflow and triggers notifications
4. **Dashboard Frontend (React + TypeScript)**: Real-time ticket monitoring interface

## 📁 Repository Structure

```
.
├── supabase/
│   └── setup.sql          # Database schema and RLS policies
├── python-api/
│   ├── app/
│   │   ├── main.py        # FastAPI application
│   │   ├── models.py      # Pydantic models
│   │   └── llm.py         # LLM classification logic
│   ├── Dockerfile         # Container configuration
│   └── requirements.txt  # Python dependencies
├── n8nworkflow/
│   └── workflow.json      # n8n workflow configuration
└── frontend/
    ├── src/
    │   ├── App.tsx        # Main React component
    │   ├── components/
    │   │   └── TicketList.tsx
    │   └── main.tsx
    ├── package.json
    └── vite.config.ts
```

## 🚀 Deployment URLs

### Python API
**URL**: https://ai-powered-support-co-pilot-yl5c.onrender.com 
**Platform**: Render.com  
**Status**: ✅ Live

**Endpoints**:
- `GET /health` - Health check
- `POST /process-ticket` - Process ticket and return category/sentiment

### Dashboard Frontend
**URL**: https://aipoweredsupportcopilottest.netlify.app/  
**Platform**: Netlify  
**Status**: ✅ Live

**Features**:
- Real-time ticket monitoring via Supabase Realtime
- Automatic updates without page refresh
- Visual indicators for category, sentiment, and processing status

## 🧠 Prompt Engineering Strategy

The LLM classification uses a **structured JSON extraction approach**:

### Key Design Decisions

1. **System Prompt**: Explicitly defines the model as a "support ticket classifier" with strict JSON-only output constraints
2. **Value Constraints**: Limits category to `Technical|Billing|Sales` and sentiment to `Positive|Neutral|Negative`
3. **Error Recovery**: Two-stage parsing with fallback repair mechanism if initial JSON parsing fails
4. **Output Cleaning**: Strips markdown code blocks and formatting artifacts before parsing

### Classification Logic

**Categories**:
- **Technical**: Software bugs, system errors, technical functionality issues
- **Billing**: Payment, subscription, invoice, refund queries
- **Sales**: Product inquiries, pricing, feature requests, new business

**Sentiment**:
- **Positive**: Appreciation, satisfaction, compliments
- **Neutral**: Factual inquiries, standard requests
- **Negative**: Complaints, frustration, anger, dissatisfaction

### Why This Works

- **Explicit constraints** reduce hallucination by limiting output space
- **Pydantic validation** ensures type safety and data integrity
- **Resilient parsing** handles malformed LLM outputs gracefully
- **Efficient**: Single-pass classification with minimal token usage

## 🔄 End-to-End Workflow

1. **Ticket Creation**: A new ticket is inserted into Supabase `tickets` table
2. **n8n Trigger**: n8n workflow is triggered via webhook or Supabase "New Row" event
3. **API Processing**: n8n calls the Python API `/process-ticket` endpoint
4. **AI Classification**: The API uses LangChain + OpenAI to extract category and sentiment
5. **Database Update**: The API updates the ticket in Supabase with results and `processed: true`
6. **Notification**: If sentiment is "Negative", n8n triggers an email notification
7. **Real-time Display**: Frontend dashboard receives real-time updates via Supabase channels
8. **User View**: Tickets appear instantly on the dashboard without page refresh

## 🛠️ Quick Setup

### Prerequisites
- Python 3.11+, Node.js 18+, Supabase account, OpenAI API key, n8n account

### Database Setup
1. Create Supabase project
2. Run `supabase/setup.sql` to create `tickets` table with RLS policies
3. Note your Supabase URL and API keys

### Local Development

**Python API**:
```bash
cd python-api
pip install -r requirements.txt
# Create .env with OPENAI_API_KEY, SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY
uvicorn app.main:app --reload
```

**Frontend**:
```bash
cd frontend
npm install
# Create .env with VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY
npm run dev
```

### n8n Workflow
1. Import `n8nworkflow/workflow.json` into n8n
2. Configure webhook URL and Python API endpoint
3. Set Supabase credentials
4. Configure negative sentiment notification (email simulation)

## 📊 API Documentation

### `POST /process-ticket`
Processes a ticket and returns AI-classified category and sentiment.

**Request**:
```json
{
  "ticket_id": "uuid-optional",
  "description": "The app keeps crashing when I try to save"
}
```

**Response**:
```json
{
  "category": "Technical",
  "sentiment": "Negative"
}
```

### `GET /health`
Health check endpoint. Returns `{"ok": true}` if service is running.

## 🎨 Key Features

- **Real-time Dashboard**: Supabase Realtime channels for instant ticket updates
- **AI Classification**: LLM-powered category and sentiment analysis
- **Automated Workflow**: n8n orchestrates processing and notifications
- **Modern UI**: Tailwind CSS with responsive design and visual status indicators

## 🔒 Security

- **RLS Policies**: Row Level Security enabled on Supabase tables
- **Key Separation**: Service role key (backend) vs anon key (frontend)
- **Environment Variables**: All secrets stored securely, never committed

## 📝 Project Deliverables

✅ **End-to-End Functionality**: Complete pipeline from ticket creation → AI processing → real-time display  
✅ **Microservice Quality**: Error handling, type safety (Pydantic), efficient LLM usage  
✅ **Ecosystem Integration**: Seamless Supabase, n8n, and React integration  
✅ **DevOps**: Production deployments on Render.com and Netlify  

---

**Tech Stack**: FastAPI, LangChain, React 18, TypeScript, Supabase, n8n, Tailwind CSS