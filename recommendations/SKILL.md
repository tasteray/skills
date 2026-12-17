---
name: recommendations
description: 'TasteRay Business - Recommendation API integration for sub-300ms reranking (/v1/choose on Ray Instant), 500–1M+ SKU Catalog Grounding (/v1/catalogs/*), explainable recommendations (/v1/recommend on Ray Fast / Ray Deep), single-item fit verdicts (/v1/explain), outcome attribution (/v1/outcomes), keyless demo routes (/v1/demo/*), and Remote MCP across any open vertical. Use when you need to: (1) recommend or rerank items in any vertical (movies, games, restaurants, electronics, products, travel, books, jobs, etc.), (2) answer "what would I like?" or "is this for me?" questions, (3) explain why an item fits or misses a user''s taste, (4) build recommendation context from conversation or psychological profiles, or (5) integrate TasteRay''s API, Catalog Grounding, MCP server, or ForMe widget.'
license: MIT
metadata:
  author: tasteray
  version: "2.0.0"
---

# Recommendations

Personalized recommendations, sub-300ms reranking, Catalog Grounding, and explainable fit verdicts through the **TasteRay Business - Recommendation API** (`https://api.tasteray.com`).

## Goal

When making recommendations or reviewing recommendation integrations—whether API payloads, context building, reranking pipelines, or conversational presentation—**aim for a 10/10 score**:

- Embodies the core principle (**understanding precedes recommendation**)
- Builds rich, schema-valid context before calling the API (string `rating` in `context.history`, options nested under `"options"`, object `item` + `context.user_preferences` on `/v1/explain`)
- Chooses the right model tier (`Ray Instant`, `Ray Fast`, or `Ray Deep`) and grounding mode (`false`, `"catalog"`, `"standard"`, `"deep"`) for the latency and credit budget
- Presents recommendations with honest, personalized explanations and calibrated confidence/caveats
- Handles edge cases cleanly (epoch-ms `X-RateLimit-Reset`, uppercase error codes, `attribution_token` tracking, fewer-than-`count` catalog returns)

---

## Core Principle

**Understanding precedes recommendation.**

Great recommendations come from deep understanding of the person—their preferences, constraints, history, and mood. Never call the API without first building meaningful context from the conversation. The API is completely **stateless**: it stores no user profiles or sessions, so every request carries the full context you choose to send.

---

## API Overview & Discovery

- **Base URL:** `https://api.tasteray.com`
- **Authentication:** `X-API-Key: reco_live_...` header (server-to-server only; never expose in browser/mobile bundles). Get a free self-serve key — **1,000 credits/month, 500 synced SKUs** — at `https://api.tasteray.com/generate-key`.
- **Open verticals:** `vertical` is any non-empty string (`movies`, `games`, `restaurants`, `headphones`, `books`, `travel`, `jobs`, `sourdough starters`). All API keys work across **every** vertical.
- **Keyless demo routes (no API key, IP-limited 5 req/min, 25 req/day):** `POST /v1/demo/choose`, `/v1/demo/recommend`, `/v1/demo/explain`, `/v1/demo/discover` (including built-in demo catalogs `demo-games-catalog`, `demo-movies-catalog`, `demo-electronics-catalog`).
- **Remote Streamable-HTTP MCP (`2025-03-26`):** `https://api.tasteray.com/mcp` (optional auth; falls back to keyless demo without a key).
- **Local stdio MCP (`@tasteray/business-mcp@0.4.0`, 13 tools):** Prefer the Remote Streamable-HTTP MCP above; when running stdio locally alongside `TASTERAY_API_KEY`, pin a verified tag or commit (`npx github:tasteray/business-mcp#<tag-or-sha>`).
- **Machine-readable specs:** `https://api.tasteray.com/SKILL.md`, `https://api.tasteray.com/docs.md`, `https://api.tasteray.com/openapi.json`, `https://api.tasteray.com/.well-known/ai-catalog.json`.
- **Embeddable PDP widget (`TasteRay ForMe`):** `https://forme.tasteray.com/widget.js` (`$0` Co-branded — optional 50/50 affiliate CPS for 100k+ monthly visit publishers — or `1 credit / session` White-Label on Growth+; see `https://forme.tasteray.com/SKILL.md`).

### Core Endpoints

| Method | Endpoint | Model / Role | Auth |
|---|---|---|---|
| `POST` | `/v1/choose` | **Ray Instant** sub-300ms reranker (`match_percent`, `confidence_percent`, `0/1` `is_good_pick` & `will_delight`, `satisfaction_tier`, 6 `issues` flags, up to 5 `custom_checks`, optional `explain_top: 1..3`) | Required (or `/v1/demo/choose`) |
| `POST` | `/v1/recommend` | **Ray Fast** (`fast: true`) or **Ray Deep** (`fast: false`) — generate 1–10 picks or rank your `items` / `catalog_id` with `why_match`, `key_factors`, `potential_concerns` | Required (or `/v1/demo/recommend`) |
| `POST` | `/v1/explain` | Single-item fit verdict (`summary`, `detailed_reasoning`, `potential_concerns`, optional `alternatives`) | Required (or `/v1/demo/explain`) |
| `GET / POST` | `/v1/catalogs` | List or register **Catalog Grounding** namespaces (`500–1,000,000+` SKUs, 0 ingestion credits) | Required |
| `GET / DELETE` | `/v1/catalogs/:catalog_id` | Inspect or delete a synced catalog | Required |
| `POST` | `/v1/catalogs/:catalog_id/items` | Batch upsert/delete up to 1,000 SKUs (`0` credits) | Required |
| `POST` | `/v1/catalogs/:catalog_id/sync` | Pull JSON, NDJSON, Shopify `products.json`, or Google Merchant XML (`0` credits) | Required |
| `POST` | `/v1/outcomes` | Record clicks, carts, purchases, refund clawbacks, streams, trials, saves (`0` credits) | Required |
| `GET` | `/v1/usage` | Monthly credit usage, model/profile breakdown, outcome rollup, tier (`0` credits) | Required |
| `GET` | `/v1/health` | Service health check | None |

See [API Reference](./references/api-reference.md) for full request/response schemas, credit tables, latency ranges, MCP tools, and error codes.

---

## Choosing the Right Endpoint & Model Tier

| Use case | Endpoint & options | Latency (p50–p90) | Credits (Anon / Profile / Linked) |
|---|---|---|---|
| Rerank 1–25 inline items with `0/1` flags & `issues` | `POST /v1/choose` (`Ray Instant`) | **150–300 ms** (`250–450 ms` for 26–50) | `0.5` / `1` / `0.5` cr (`2x` for 26–50) |
| Recall & rerank from 500–1M+ synced SKUs | `POST /v1/choose` + `catalog_id` (`Catalog Grounding`) | **220–420 ms** (`300–550 ms` + 180 ms `live_check_url`) | `1.5` / `2` / `1.5` cr |
| 3-stage pipeline (Recall → Rerank → Top 1–3 prose) | `POST /v1/choose` + `catalog_id` + `options.explain_top: 1..3` | **1.4–2.8 s** *(or 220–420 ms + lazy `/v1/explain`)* | `2.5` / `4` / `2.5` cr |
| Interactive recommendations with written explanations | `POST /v1/recommend` (`options.fast: true`, `grounding: false`) | **1.8–3.5 s** *(1.9–3.7 s with Catalog)* | `1` / `2` / `1` cr *(+1 cat)* |
| Interactive PDP single-item fit verdict | `POST /v1/explain` (`options.fast: true`, `grounding: false`) | **1.2–2.5 s** *(+70–150 ms Catalog)* | `1` / `2` / `1` cr *(+1 cat)* |
| Complex multi-constraint reasoning / live web freshness | `POST /v1/recommend` or `/v1/explain` (`options.fast: false`, optional `grounding: "standard"` `+3 cr` or `"deep"` `+10 cr`) | **4–12 s** off · **9–16 s** std web · **14–25 s** deep web | `4/6/4` rec · `2/3/2` explain *(+web)* |

---

## The Recommendation Flow

```
1. Build context from conversation (preferences, profile up to 4,000 chars, constraints, string-rated history)
   ↓
2. Pick the right path:
   - Sub-300ms reranking on supplied items or synced catalog_id  → POST /v1/choose (Ray Instant)
   - Ranked recommendations with written reasons                 → POST /v1/recommend (Ray Fast / Ray Deep)
   - Deep verdict on one specific item                           → POST /v1/explain
   ↓
3. Interpret scores & structured signals (match_percent / confidence / issues / potential_concerns)
   ↓
4. Present with personalized explanations connecting to their stated tastes & history
   ↓
5. Iterate on feedback & log conversions via POST /v1/outcomes (echoing meta.request_id + attribution_token)
```

### Step 1: Build Context

Extract from the conversation:
- **`preferences`** (`user_preferences` on `/v1/explain`): 3–7 focused taste traits (e.g. `"dark comedies"`, `"dislikes: jump scares"`). Up to 8 items stay in the `anonymous` billing tier.
- **`profile`**: Free-form narrative/psychological profile up to **4,000 characters** (up to 400 chars stay `anonymous`; >400 chars bill as `personal_profile`).
- **`constraints`**: Open key-value object for hard limits (`max_price`, `runtime_max`, `platform`, `region`, `dietary_restrictions`).
- **`history`** / **`history_text`**: Up to 50 past items. Every `history` entry MUST use a **string** `rating` (e.g. `"loved"`, `"5/5"`, `"8/10"`, `"disliked"` — **never** a bare number like `5`).

### Step 2: Call the API (Schema-Valid Payloads)

#### A. Explainable Recommendations (`POST /v1/recommend`)

All options MUST sit inside `"options"` (never top-level `count`, `explain`, or `diversity`):

```json
POST /v1/recommend
{
  "vertical": "movies",
  "context": {
    "preferences": ["dark comedies", "complex characters", "dislikes: jump scares"],
    "profile": "Values authenticity and moral ambiguity. Drawn to outsider narratives.",
    "constraints": { "runtime_max": 135 },
    "history": [
      { "item": "Parasite", "rating": "loved", "metadata": { "year": 2019 } },
      { "item": "The Lobster", "rating": "4/5", "metadata": { "year": 2015 } }
    ]
  },
  "options": {
    "count": 3,
    "fast": true,
    "grounding": false,
    "explanation_depth": "detailed"
  }
}
```

#### B. Sub-300ms Decision Reranking & Catalog Grounding (`POST /v1/choose`)

Pass 1–50 inline `items` OR a synced `catalog_id` (such as built-in `"demo-games-catalog"`, `"demo-movies-catalog"`, or `"demo-electronics-catalog"`):

```json
POST /v1/choose
{
  "vertical": "games",
  "catalog_id": "demo-games-catalog",
  "context": {
    "profile": "Plays 35 minutes on weekday nights on Steam Deck. Loved Hades; wants crisp runs under $20.",
    "preferences": ["roguelite", "crisp combat", "short session"],
    "constraints": { "max_price": 20, "platform": "Steam", "region": "GLOBAL" }
  },
  "custom_checks": [
    { "id": "good_for_gift", "question": "Is this a safe, high-delight gift for a Steam Deck player?" }
  ],
  "options": {
    "count": 5,
    "recall_limit": 25,
    "grounding": "catalog",
    "explain_top": 2
  }
}
```

#### C. Single-Item Fit Verdict (`POST /v1/explain`)

> **Important parameter differences from `/v1/recommend`:**
> - `item` MUST be an object `{ "name": "...", "type": "...", "metadata"?: {...} }` — never a bare string.
> - Use `context.user_preferences` (not `context.preferences`) and/or `context.profile`.
> - Use `options.depth` (`"brief"` | `"detailed"`), not `options.explanation_depth`.

```json
POST /v1/explain
{
  "vertical": "movies",
  "item": {
    "name": "Parasite",
    "type": "film",
    "metadata": { "year": 2019, "runtime_minutes": 132 }
  },
  "context": {
    "user_preferences": ["dark comedies", "complex characters", "sharp social satire"],
    "profile": "Values authenticity and moral ambiguity. Drawn to outsider narratives."
  },
  "options": {
    "depth": "detailed",
    "include_alternatives": true,
    "fast": true,
    "grounding": false
  }
}
```

### Step 3: Interpret Scores & Signals

**For `/v1/recommend` & `/v1/explain` (`confidence` in `0.0–1.0`):**

| Confidence | Meaning | Action |
|---|---|---|
| `0.90+` | Strong match | Lead with this recommendation |
| `0.70–0.89` | Good match | Present confidently with any caveats from `potential_concerns` |
| `0.50–0.69` | Moderate match | Present with explicit caveats on fit trade-offs |
| `<0.50` | Weak match | Omit or frame clearly as a stretch pick |

**For `/v1/choose` (`Ray Instant`):**
- Use `match_percent` (`0–100`), `confidence_percent` (`0–100`), binary `0/1` `is_good_pick` and `will_delight`, and `satisfaction_tier` (`skip` | `weak` | `solid` | `great` | `top_pick`).
- Inspect `issues.active` (from the 6 closed issue flags: `too_expensive`, `too_long`, `too_intense`, `too_complex`, `style_mismatch`, `constraint_conflict`) and `custom_checks[id].value` (`0 | 1`) to badge or filter results cleanly.

### Step 4: Present Recommendations

Don't dump raw JSON or generic blurbs. Translate `explanation.why_match`, `explanation.key_factors`, `explanation.potential_concerns` (or `/v1/explain`'s `explanation.summary`, `explanation.detailed_reasoning`, `explanation.alternatives`) into grounded, human language that connects directly to what the user told you.

See: [Context Patterns](./references/context-patterns.md) · [Presentation Patterns](./references/presentation-patterns.md).

### Step 5: Iterate & Report Outcomes

- `"Tell me more about X"` → Call `POST /v1/explain` with `item: { name, type }` and `context.user_preferences` / `context.profile`.
- `"Not quite right"` → Capture what missed, add negative preferences (`"dislikes: ..."`), adjust `constraints`, and re-query.
- **Outcome attribution (0 credits):** In commerce/streaming apps, echo `meta.request_id` and `attribution_token` (`tr_attr_*`) to `POST /v1/outcomes` for `clicked`, `add_to_cart`, `purchased`, `refunded`, `engaged_stream`, `trial_converted`, or `churn_saved` (with `order_id` on `purchased`/`refunded` and `holdout_arm`: `"treatment"` | `"control"`).

---

## Integration with Elicitation

When paired with the `elicitation` skill, distill self-defining memories, core values, and emotional schemas into `context.profile` (up to 4,000 characters; 200–600 characters is typically the sharpest density):

```json
"profile": "Core value: authenticity over polish. Drawn to redemption narratives and understated emotion over melodrama. Values moral ambiguity and creative agency over status markers."
```

---

## Error Handling & Rate Limits

- Read `error.code` (always uppercase): `INVALID_REQUEST` (400), `MISSING_API_KEY` / `INVALID_API_KEY` (401), `CATALOG_FORBIDDEN` (403), `NOT_FOUND` / `CATALOG_NOT_FOUND` (404), `RATE_LIMIT_EXCEEDED` / `CREDIT_LIMIT_EXCEEDED` / `CATALOG_SKU_LIMIT_EXCEEDED` / `CPS_TELEMETRY_MISSING` (429), `INTERNAL_ERROR` (500).
- **`X-RateLimit-Reset` is Unix epoch milliseconds** (not seconds). Only retry HTTP `429` when `error.code === "RATE_LIMIT_EXCEEDED"` (honor `Retry-After` seconds or wait `Math.max(0, Number(headers.get('X-RateLimit-Reset')) - Date.now())`). Never retry-loop on `CREDIT_LIMIT_EXCEEDED`, `CATALOG_SKU_LIMIT_EXCEEDED`, or `CPS_TELEMETRY_MISSING` — stop immediately and surface the quota, SKU cap, or telemetry failure to the caller.
- Log `meta.request_id` on every request for tracing and support (`hello@tasteray.com`).
- Only HTTP `200` responses consume credits (`4xx`/`5xx` = `0` credits).

---

## Anti-Patterns

- **Broken request shapes:** Putting `count` or `explain` at top level, passing numeric `rating: 5` instead of string `"5/5"`, or sending bare string `item` / `context.preferences` to `/v1/explain` — all return `400 INVALID_REQUEST`.
- **Empty context calls:** Calling the API before gathering preferences, profile, constraints, or history.
- **Ignoring `X-RateLimit-Reset` units:** Treating epoch milliseconds as seconds causes huge incorrect delays.
- **Raw dumps & overconfident weak picks:** Presenting raw JSON or hiding caveats on `<0.7` confidence / `issues.active` items.
- **Exposing API keys client-side:** Never put `TASTERAY_API_KEY` in browser or mobile bundles; proxy server-side or use `TasteRay ForMe` (`forme.tasteray.com/widget.js`) for client-side PDP verdicts.

---

## References

- [API Reference](./references/api-reference.md) — Complete endpoints (`/v1/choose`, `/v1/recommend`, `/v1/explain`, `/v1/catalogs/*`, `/v1/outcomes`, `/v1/usage`, `/v1/health`, `/v1/demo/*`), MCP server (13 tools), Credit Plans, Credit Matrix, ForMe pricing, latency ranges, and error codes
- [Context Patterns](./references/context-patterns.md) — Extracting preferences, building 4,000-char profiles, hard vs. soft constraints, and string-rated history curation
- [Presentation Patterns](./references/presentation-patterns.md) — Confidence interpretation, explanation framing, and conversational iteration
