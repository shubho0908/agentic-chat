# Jev Decision Layer

Optional typed decision checkpoints for planner, tool routing, cache, retrieval, and human-in-the-loop decisions.

## Phases

- Phase 0: shared TypeSafe API client, typed questions and answers, deadlines, retry, response validation, circuit breaking, and fail-open fallbacks
- Phase 1: planner shadow evaluation compares Jev decisions with the production planner without changing the route
- Phase 2: tool-router shadow evaluation records routing comparisons and diagnoses failed tool rounds without changing execution
- Phase 3: the RAG reranker supports deterministic A/B cohorts and an active Jev path, with Cohere fallback
- Phase 4: the passage gate runs after reranking; shadow and A/B modes observe, while active mode filters passages
- Phase 5: the cache gate can veto a semantic-cache hit in active mode, and HITL escalation can add review when the deterministic blocklist did not
- Jev can add a HITL interrupt but cannot suppress one required by the deterministic dangerous-action blocklist
- Redacted decision metadata is stored in `jev_decisions`; raw evaluation state is not stored there
- Owner-only `GET /api/jev/stats` reports outcomes, fallback rate, and p50/p95 latency by checkpoint for a 1-90 day window

## Configuration

Set `TYPESAFE_API_KEY` in deployment secrets to enable Jev calls. Each checkpoint has its own mode variable. Every checkpoint defaults to `off` when its variable is missing or invalid.

| Checkpoint | Environment variable | Implemented modes |
|------------|----------------------|-------------------|
| Planner | `JEV_PLANNER_MODE` | `off`, `shadow` |
| Tool router | `JEV_TOOL_ROUTER_MODE` | `off`, `shadow` |
| RAG reranker | `JEV_RERANK_MODE` | `off`, `ab`, `active` |
| Passage gate | `JEV_PASSAGE_GATE_MODE` | `off`, `shadow`, `ab`, `active` |
| Cache gate | `JEV_CACHE_GATE_MODE` | `off`, `shadow`, `ab`, `active` |
| HITL escalation | `JEV_HITL_ESCALATION_MODE` | `off`, `shadow`, `ab`, `active` |

The shared mode parser accepts `off`, `shadow`, `ab`, and `active`. A checkpoint only changes production behavior in the modes listed above. Shadow and A/B gate modes record decisions without filtering. Provider errors fail open. The RAG reranker falls back to Cohere when a Jev request fails.

Use `GET /api/jev/stats?days=30` for all checkpoints or add `&checkpoint=planner` to filter the report. The endpoint requires a signed-in user whose email matches `JEV_STATS_ALLOWED_EMAIL`; any other user gets 403, and if the variable is unset or blank every request gets 403. Responses are reused in memory for `JEV_STATS_CACHE_TTL_SECONDS` (default 30, max 300, 0 always reads fresh). `days` defaults to 30 and is capped at 90.
