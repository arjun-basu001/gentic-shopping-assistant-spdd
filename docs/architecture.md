# Architecture (Focused Demo)

```text
Client/API
   |
   v
Express /chat endpoint
   |
   v
AgentOrchestrator
   |--> Policy Guards (request safety + rate limit + budget)
   |--> LLM Planner (OpenAI)
   |--> Governed Tool Gateway
             |--> product.search
             |--> product.comparePrices
             |--> product.recommend (lightweight RAG)
             |--> cart.addItem (optional cart op)
   |
   v
Audit Service (NDJSON structured log)
```

## Enterprise patterns shown

1. **Separation of concerns** across `agent/`, `tools/`, `guards/`, `audit/`, and `config/`.
2. **Governed tool boundary**: all tool calls pass through a single gateway with schema validation and policy checks.
3. **Policy-first operation**: checks run before execution and can block unsafe or over-budget actions.
4. **Observability by default**: request lifecycle and tool events are audit-logged.
5. **Graceful degradation**: blocked actions return safe user-facing fallback messages.
