# 🛍️ Agentic Shopping Assistant (SPDD Demo)

A focused, fully runnable **TypeScript/Node.js demonstration** of an enterprise-style agentic shopping assistant.

This project is intentionally compact (demo scale) and showcases **SPDD (Structured Prompt-Driven Development)** principles with strong governance patterns:

- Agent orchestration with OpenAI
- Governed tool gateway
- Policy guards (safety, rate, budget)
- Structured audit logging
- Lightweight RAG retrieval for product recommendations

---

## ✨ Why this project exists

Most agent demos are powerful but under-governed. This repository demonstrates a pragmatic pattern:

> **Capability + Control + Observability**

You get useful behavior *and* enterprise-style boundaries.

---

## 🧭 SPDD + REASONS Canvas (implemented)

| REASONS Block | How this demo applies it |
|---|---|
| **Requirements** | Conversational shopping helper for search, compare, recommend, and optional cart add. |
| **Entities** | Product, ToolCall, PolicyDecision, AgentResponse, Session metadata, AuditEvent. |
| **Approach** | One coordinator orchestrator + OpenAI planner + governed gateway tools. |
| **Structure** | `agent/`, `tools/`, `guards/`, `audit/`, `config/`, `rag/`, `data/`. |
| **Operations** | Validate request → policy check → plan tool calls → execute via gateway → summarize response. |
| **Norms** | Type safety, schema validation (Zod), central tool boundary, structured NDJSON logs. |
| **Safeguards** | Blocked keyword check, per-session rate limit, tool-call budget, max cart budget. |

---

## 🏗️ Architecture

```text
Client
  |
  v
Express API (/chat)
  |
  v
Agent Orchestrator
  |-- request validation + message safety guard
  |-- rate limiting guard
  |-- LLM planner (OpenAI)
  |-- Governed Tool Gateway
       |-- product.search
       |-- product.comparePrices
       |-- product.recommend (lightweight RAG)
       |-- cart.addItem
  |
  v
Audit Service (logs/audit.ndjson)
```

Detailed view: [`docs/architecture.md`](./docs/architecture.md)

---

## 📦 Project structure

```text
src/
  agent/
    llmClient.ts
    orchestrator.ts
  audit/
    auditService.ts
  config/
    index.ts
  data/
    products.ts
  guards/
    policyGuards.ts
  rag/
    retriever.ts
  tools/
    catalog.ts
    gateway.ts
  index.ts
.env.example
README.md
```

---

## 🚀 Quick start

### 1) Install

```bash
npm install
```

### 2) Configure environment

```bash
cp .env.example .env
# then add your OPENAI_API_KEY
```

### 3) Run dev server

```bash
npm run dev
```

### 4) Smoke check

```bash
curl http://localhost:3000/health
```

---

## 💬 Chat API example

```bash
curl -X POST http://localhost:3000/chat \
  -H "Content-Type: application/json" \
  -d '{
    "sessionId": "s-1",
    "userId": "u-123",
    "message": "I need budget friendly running shoes under 150",
    "cartTotal": 0
  }'
```

### Example response shape

```json
{
  "sessionId": "s-1",
  "answer": "...assistant response...",
  "toolResults": [
    {
      "tool": "product.recommend",
      "ok": true,
      "data": [{ "id": "p-104", "name": "Atlas Pro Running Shoes" }]
    }
  ]
}
```

---

## 🔒 Governance highlights

- **No direct tool execution from orchestrator** — all calls route through gateway.
- **Input/output schemas** on every tool boundary.
- **Policy checks before execution**:
  - blocked keyword policy
  - per-session rate limit
  - max tool calls/request
  - max cart budget enforcement
- **Audit trail** for decisions, tool calls, policy blocks, and errors.

---

## 🧪 Demo limitations (intentional)

This is a **focused demo**, not a production commerce backend:

- In-memory/static product data
- Lightweight lexical retrieval (not external vector DB)
- No authentication or persistent user/cart store
- No real checkout/payment integration

---

## 🛠️ Scripts

- `npm run dev` — run in watch mode
- `npm run build` — compile TypeScript
- `npm run start` — run compiled app
- `npm run typecheck` — strict type checks

---

## 📘 Enterprise pattern takeaway

This repository demonstrates an SPDD-aligned principle:

> **Agents should be orchestrated systems with explicit safeguards and auditability, not free-form tool runners.**

That pattern scales better for compliance, trust, and operational reliability.
