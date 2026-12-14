# SellerShield AI — E-Commerce Seller Protection & Risk Intelligence Platform

Full-stack AI web application designed to protect online merchants from fraudulent chargebacks, high-risk orders, and policy disputes using Retrieval-Augmented Generation (RAG), vector embeddings, risk scoring agents, and real-time execution tracing.

---

## 1. Project Planning & Architecture Overview

### Problem Statement
E-commerce sellers lose billions annually to friendly fraud, empty-box claims, and freight-forwarder redirects due to slow manual dispute responses and fragmented marketplace policies.

### Core Modules
1. **Frontend Dashboard (`index.html`)**: Responsive TailwindCSS web interface for risk evaluation, semantic policy search, order database auditing, and agent trace inspection.
2. **Authentication & Authorization (`/api/auth`)**: Stateless HMAC-SHA256 JWT token issuance and Bearer authorization headers.
3. **AI Risk & Dispute Agent (`/api/analyze`)**: Multi-step agent pipeline combining heuristic risk scoring, vector similarity search, and automated dispute representment letter generation (supports live OpenAI `gpt-4o-mini` via `OPENAI_API_KEY` or built-in deterministic fallback).
4. **RAG & Vector Embeddings Engine (`/api/rag`, `/api/_store.js`)**: Normalized 16-dimensional semantic vector embeddings with cosine similarity ranking across indexed seller protection policies.
5. **Audit Database & Telemetry Traces (`/api/orders`, `/api/traces`)**: Structured persistence of evaluated orders and step-by-step latency/execution logs.

---

## 2. System Design Flow

```text
[Client Browser (HTML/JS/Tailwind)]
       │
       ├── POST /api/auth     ──► Issues Signed JWT Token
       ├── POST /api/analyze  ──► [Step 1] Risk Heuristic Scorer
       │                      ──► [Step 2] Query Vector Embedding
       │                      ──► [Step 3] Cosine Similarity RAG Lookup
       │                      ──► [Step 4] Dispute Letter Synthesis + Trace Log
       ├── GET  /api/rag      ──► Semantic Policy Search
       ├── GET  /api/orders   ──► Persisted Risk Evaluation Records
       └── GET  /api/traces   ──► Agent Execution Logs & Latency Telemetry
```

---

## 3. Running Locally & Testing

```bash
# Run automated RAG & embedding unit tests
npm test

# Run locally with Vercel CLI (optional)
npx vercel dev
```

---

## 4. Deploying to GitHub & Vercel

1. Extract this ZIP archive into a folder.
2. Create a new repository on **GitHub** (e.g., `sellershield-ai`) and upload all extracted files (preserving the `api/` and `tests/` folders).
3. Go to **[vercel.com](https://vercel.com)** → **Add New Project** → Import your GitHub repository.
4. *(Optional)* Add `OPENAI_API_KEY` in Vercel Project Settings → Environment Variables to enable live GPT-4o-mini dispute generation.
5. Click **Deploy** — Vercel will automatically host both the frontend and all `/api/*` serverless endpoints.
