# AI Insights Assistant

A secure AI-powered internal analytics assistant that answers business questions using multiple private data sources: a relational database, PDF reports, and CSV datasets.

Built for a fictional entertainment company's leadership to gain insights into movie performance, audience engagement, marketing effectiveness, and strategic recommendations.

---

## Architecture Overview

```
┌──────────────────────────────────────────────────────────────────────┐
│                         Frontend (React + Vite)                      │
│  ┌──────────┐  ┌──────────────┐  ┌──────────┐  ┌────────────────┐   │
│  │ Chat UI  │  │ Insights     │  │ Charts   │  │ Tool Trace     │   │
│  │          │  │ Panel        │  │ (Recharts)│  │ (Explainable)  │   │
│  └──────────┘  └──────────────┘  └──────────┘  └────────────────┘   │
└───────────────────────────┬──────────────────────────────────────────┘
                            │ REST API
┌───────────────────────────▼──────────────────────────────────────────┐
│                      Backend (FastAPI + Python)                      │
│  ┌────────────────────────────────────────────────────────────────┐  │
│  │                    Security Middleware                          │  │
│  │         Rate Limiting · Input Sanitization · Logging           │  │
│  └────────────────────────────────────────────────────────────────┘  │
│  ┌────────────────────────────────────────────────────────────────┐  │
│  │                    AI Orchestrator                              │  │
│  │          OpenAI Function Calling / Fallback Mode               │  │
│  └────────────┬──────────────┬──────────────┬────────────────────┘  │
│               │              │              │                        │
│  ┌────────────▼───┐ ┌───────▼───────┐ ┌───▼────────────────┐       │
│  │ SQL Tool       │ │ Document Tool │ │ Analytics Tool     │       │
│  │ (Parameterized │ │ (TF-IDF      │ │ (Pre-computed      │       │
│  │  queries only) │ │  search)     │ │  aggregations)     │       │
│  └────────┬───────┘ └───────┬───────┘ └───┬────────────────┘       │
│           │                 │             │                         │
│  ┌────────▼───┐    ┌───────▼──────┐  ┌───▼──────┐                  │
│  │ SQLite DB  │    │ PDF Store    │  │ CSV Data │                  │
│  │ (6 tables) │    │ (5 reports)  │  │ (loaded) │                  │
│  └────────────┘    └──────────────┘  └──────────┘                  │
└──────────────────────────────────────────────────────────────────────┘
```

## Key Design Decisions

### Tool-Based Access Architecture
The AI model does **not** receive raw data or execute arbitrary SQL. Instead, it calls pre-defined tools:
- **`query_database`** — Parameterized query templates (top movies, genre performance, regional stats, etc.)
- **`search_documents`** — TF-IDF vector search over parsed PDF documents
- **`get_analytics_summary`** — Pre-computed analytics aggregations

This prevents prompt injection into database queries and limits data exposure.

### Security Measures
- **No raw SQL execution** — All database access is via parameterized query templates
- **Input sanitization** — SQL injection patterns and XSS stripped from user input
- **Rate limiting** — Configurable per-minute request cap per client IP
- **PII aggregation** — Viewer data is always presented in aggregate (demographics by group, not individual records)
- **Security headers** — X-Content-Type-Options, X-Frame-Options, X-XSS-Protection
- **CORS restriction** — Only allowed origins can access the API

### Multi-Source Reasoning
The AI orchestrator uses OpenAI's function calling to intelligently decide which tools to invoke:
1. Numerical questions → `query_database`
2. Strategic/qualitative questions → `search_documents`
3. Trend/comparison questions → `get_analytics_summary`
4. Complex questions → Multiple tools combined

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Vite, Recharts, react-markdown |
| Backend | Python 3.12, FastAPI, SQLite, scikit-learn |
| AI | OpenAI GPT-4o (function calling) |
| PDF | PyPDF2 (reading) |
| Search | TF-IDF vectorization + cosine similarity |
| Deploy | Docker, docker-compose, nginx |

---

## Setup Instructions

### Prerequisites
- Python 3.11+ 
- Node.js 18+
- (Optional) Docker & Docker Compose
- OpenAI API key

### Option 1: Local Development

**Backend:**
```bash
cd backend

# Install dependencies
pip install -r requirements.txt

# Configure environment
cp ../.env.example .env
# Edit .env and add your OPENAI_API_KEY

# Start server
python -m uvicorn app.main:app --reload --port 8000
```

**Frontend:**
```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173

### Option 2: Docker

```bash
# Set your API key
export OPENAI_API_KEY=your-key-here

# Build and start
docker-compose up --build

# Access at http://localhost
```

---

## Data Sources

### Source A — SQL Database (SQLite)
Six tables loaded from generated CSV data:
| Table | Records | Description |
|-------|---------|-------------|
| movies | 20 | Title catalog with budget, revenue, ratings |
| viewers | 200 | Anonymized viewer profiles |
| watch_activity | ~1,200 | Viewing sessions with completion data |
| reviews | ~300 | User reviews with sentiment labels |
| marketing_spend | ~60 | Campaign spend by channel |
| regional_performance | ~500 | City-level performance metrics |

### Source B — PDF Documents
Five internal reports parsed and indexed for search:
- Quarterly Executive Report (Q1 2025)
- Campaign Performance Summary
- Content Roadmap 2025-2026
- Data Access & Privacy Policy
- Audience Behavior Analysis

### Source C — CSV Files
Same data as Source A, loaded into SQLite at startup. The CSV files serve as the raw data that gets ingested into the database.

---

## Example Questions & Expected Behavior

| Question | Tools Used | Data Sources |
|----------|-----------|--------------|
| Which titles performed best in 2025? | query_database(top_movies) | SQL |
| Why is Stellar Run trending? | query_database + search_documents | SQL + PDF |
| Compare Dark Orbit vs Last Kingdom | get_analytics_summary(content_comparison) | SQL |
| Which city had strongest engagement? | query_database(regional_stats) | SQL |
| What explains weak comedy performance? | query_database + search_documents | SQL + PDF |
| Recommendations for leadership? | search_documents + get_analytics_summary | PDF + SQL |

---

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/chat` | Main chat endpoint (AI-powered) |
| GET | `/api/data/movies` | Movie list with filters |
| GET | `/api/data/movies/{title}` | Movie details |
| GET | `/api/data/genres` | Genre performance |
| GET | `/api/data/regions` | Regional stats |
| GET | `/api/data/marketing` | Marketing ROI data |
| GET | `/api/analytics/summary/{metric}` | Analytics summaries |
| GET | `/api/analytics/compare?titles=A,B` | Title comparison |
| GET | `/api/analytics/documents/search?q=...` | Document search |
| GET | `/api/health` | Health check |

---

## Assumptions & Tradeoffs

### Assumptions
1. **Single-tenant system** — Designed for internal use by one organization
2. **English-only** — All data and documents are in English
3. **Read-only workload** — No data mutation through the assistant
4. **SQLite is sufficient** — For demo scale; PostgreSQL recommended for production
5. **In-memory rate limiting** — Adequate for single-instance deployment

### Tradeoffs
1. **TF-IDF vs embeddings** — Chose TF-IDF for simplicity and zero external API dependency. Production would use vector embeddings (e.g., OpenAI Ada) for better semantic search.
2. **SQLite vs PostgreSQL** — Simpler setup; production should use PostgreSQL for concurrent access.
3. **In-memory state** — Rate limiter and document store are in-memory. Production should use Redis.
4. **No authentication** — This is an internal tool demo. Production needs OAuth2/SSO.
5. **API key required** — OpenAI API key must be configured for the assistant to answer questions.

---

## Project Structure

```
Assignment/
├── backend/
│   ├── app/
│   │   ├── main.py              # FastAPI application
│   │   ├── config.py            # Configuration management
│   │   ├── database.py          # SQLite database layer
│   │   ├── models.py            # Pydantic request/response models
│   │   ├── routers/
│   │   │   ├── chat.py          # Chat API endpoint
│   │   │   └── data.py          # Data & analytics endpoints
│   │   ├── services/
│   │   │   ├── ai_orchestrator.py  # AI reasoning with function calling
│   │   │   ├── tools.py         # Tool implementations & definitions
│   │   │   └── document_store.py   # PDF parsing & TF-IDF search
│   │   └── security/
│   │       └── middleware.py     # Rate limiting, sanitization, headers
│   ├── data/
│   │   ├── csv/                 # Business data files
│   │   └── pdfs/                # Internal report documents
│   ├── requirements.txt
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── App.jsx              # Main application
│   │   ├── api.js               # API client
│   │   └── components/
│   │       ├── ChatPanel.jsx    # Chat interface
│   │       ├── ChartPanel.jsx   # Recharts visualizations
│   │       ├── InsightsPanel.jsx # Source attribution
│   │       ├── FilterBar.jsx    # Data filters
│   │       └── SourceTrace.jsx  # Tool call transparency
│   ├── package.json
│   ├── vite.config.js
│   ├── Dockerfile
│   └── nginx.conf
├── docker-compose.yml
├── .env.example
└── README.md
```

---

## License

Internal use only — not for distribution.
