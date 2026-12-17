# TasteRay Business - Recommendation API Reference

Complete reference for **TasteRay Business - Recommendation API** (`https://api.tasteray.com`), Remote & local MCP servers, Catalog Grounding, Outcome Attribution, and the TasteRay ForMe widget.

- **Base URL:** `https://api.tasteray.com`
- **Authentication:** `X-API-Key: reco_live_...` header (server-to-server only; free self-serve key at `https://api.tasteray.com/generate-key`).
- **Content-Type:** `application/json`
- **Verticals:** Open — `vertical` accepts **any** non-empty string (`movies`, `games`, `restaurants`, `electronics`, `books`, `travel`, `jobs`, `coffee`, etc.). Every API key works across all verticals.
- **Live machine-readable specs:** `https://api.tasteray.com/openapi.json` · `https://api.tasteray.com/docs.md` · `https://api.tasteray.com/SKILL.md` · `https://api.tasteray.com/.well-known/ai-catalog.json` · `https://forme.tasteray.com/SKILL.md`
- **Support:** `hello@tasteray.com` (include `meta.request_id`).

---

## Credit Plans, Credit Matrix & Latency Ranges

Only HTTP `200` responses consume credits (`4xx`, `5xx`, and retries cost `0` credits). Catalog ingestion (`/v1/catalogs/*`) and outcome telemetry (`POST /v1/outcomes`) cost `0` credits.

### Credit Plans (20% off annual billing)

| Plan | Monthly / Annual | Monthly Credits | Synced Catalog SKUs | Rate Limit | Notes |
|---|---|---:|---:|---:|---|
| **Free** | `$0` | 1,000 cr | Up to 500 SKUs | 10 req/min | Hard cap · All verticals · Self-serve at `/generate-key` |
| **Starter** | `$49` / `$39` mo | 5,000 cr | Up to 5,000 SKUs | 60 req/min | `$10/1k` overage · Email support |
| **Growth** *(Recommended)* | `$249` / `$199` mo | 30,000 cr | Up to 50,000 SKUs | 250 req/min | `$8.00/1k` overage · Analytics · ForMe White-Label · Priority support |
| **Scale** | `$799` / `$649` mo | 120,000 cr | Up to 250,000 SKUs | 600 req/min | `$6.50/1k` overage · **99.9% uptime SLA** · ForMe White-Label |
| **Enterprise** | From `$2,500/mo` *(or `$1,500` 60-day pilot)* | 500,000+ cr | 1,000,000+ SKUs + Live Stock API | 1,500+ req/min | Custom catalog training · White-label · DPA & SLA · Optional CPS/Outcome track (`$0.0040/cr` Wholesale Compute Floor, `$99/mo` min; `$1,500` pilot includes 250k credits, 100% credited toward annual) |

### Credit Consumption Matrix

| Operation | Model / Mode | Anonymous / Session | Personal Profile | Connect TasteRay (`tr_prof_*`) |
|---|---|---|---|---|
| `POST /v1/choose` (1–25 items; 26–50 = `2x`) | **Ray Instant** (decision model) | `0.5` cr | `1` cr | `0.5` cr |
| `POST /v1/recommend` (1–10 items) | **Ray Fast** (`fast: true`) | `1` cr | `2` cr | `1` cr |
| `POST /v1/recommend` (1–10 items) | **Ray Deep** (`fast: false`) | `4` cr | `6` cr | `4` cr |
| `POST /v1/explain` (1 item verdict) | **Ray Fast** (`fast: true`) | `1` cr | `2` cr | `1` cr |
| `POST /v1/explain` (1 item verdict) | **Ray Deep** (`fast: false`) | `2` cr | `3` cr | `2` cr |
| **Catalog Grounding** (`catalog_id` / `grounding: "catalog"`) | All models | `+1` cr | `+1` cr | `+1` cr |
| **Web Search:** `grounding: false` *(default)* | All models | `+0` cr | `+0` cr | `+0` cr |
| **Web Search:** `grounding: "standard"` (or `true`) | Ray Deep only | `+3` cr | `+3` cr | `+3` cr |
| **Web Search:** `grounding: "deep"` | Ray Deep only | `+10` cr | `+10` cr | `+10` cr |
| **ForMe Widget** (`forme.tasteray.com/widget.js`) | Co-branded / White-Label | `$0` / `1` cr per session | `$0` / `1` cr per session | `$0` / `1` cr per session |

> **Profile tier detection:** A call bills as `anonymous` when `user_id`, `history`, and `history_text` are absent, `profile` is `<= 400` chars, and `preferences` / `user_preferences` has `<= 8` items. Exceeding any of these bills as `personal_profile` (supports up to `4,000`-char `profile` and `50` `history` items). Passing a verified `context.tasteray_profile_token` (`tr_prof_*`) bills as `tasteray_linked` and waives the personal-profile surcharge.
> **ForMe Widget:** `$0` Co-branded (no API key required; optional 50/50 affiliate CPS for 100k+ monthly visit publishers), or `1 credit / session` White-Label on Growth, Scale, and Enterprise (restricting fallback alternatives to your synced catalog).

### Response Time Ranges (p50–p90)

| Endpoint & pipeline | Model tier | Grounding | Expected p50–p90 |
|---|---|---|---:|
| `POST /v1/choose` (1–25 inline items) | Ray Instant | Off | **150–300 ms** |
| `POST /v1/choose` (26–50 inline items) | Ray Instant | Off | **250–450 ms** |
| `POST /v1/choose` + Catalog Grounding | Ray Instant | Catalog (`catalog_id`) | **220–420 ms** |
| `POST /v1/choose` + Catalog + Live Stock API | Ray Instant | Catalog + `live_check_url` (180 ms) | **300–550 ms** |
| 3-stage pipeline (`Catalog` → `/v1/choose` + `explain_top: 1..3`) | Ray Instant + Ray Fast | Catalog (`catalog_id`) | **1.4–2.8 s** |
| `POST /v1/explain` | Ray Fast (`fast: true`) | Off / Catalog | **1.2–2.5 s** *(+70–150 ms cat)* |
| `POST /v1/recommend` | Ray Fast (`fast: true`) | Off / Catalog | **1.8–3.5 s** *(1.9–3.7 s cat)* |
| `POST /v1/explain` | Ray Deep (`fast: false`) | Off / Catalog | **4–8 s** |
| `POST /v1/recommend` | Ray Deep (`fast: false`) | Off / Catalog | **6–12 s** *(6.2–12.5 s cat)* |
| `/v1/recommend` or `/v1/explain` + Standard Web | Ray Deep (`fast: false`) | `"standard"` / `true` (`+3 cr`) | **9–16 s** |
| `/v1/recommend` or `/v1/explain` + Deep Web | Ray Deep (`fast: false`) | `"deep"` (`+10 cr`) | **14–25 s** |

---

## Keyless Demo Routes (`/v1/demo/*`)

Test real live payloads without an API key (IP-limited: **5 req/min, 25 req/day** shared bucket):

- `POST /v1/demo/choose` — `Ray Instant`, up to 12 items (supports built-in `demo-games-catalog`, `demo-movies-catalog`, `demo-electronics-catalog`; clamps `explain_top: 0`).
- `POST /v1/demo/recommend` — `Ray Fast`, up to 3 recommendations (`grounding: false` or `"catalog"` on built-in demo catalogs).
- `POST /v1/demo/explain` — `Ray Fast`, single-item fit verdict.
- `POST /v1/demo/discover` — `{ "catalog": "Line 1\nLine 2...", "theme": "..." }` mood discovery over a newline-separated title list.

---

## POST /v1/choose (Ray Instant Reranker)

Sub-300ms discriminative reranker and structured evaluator. Pass 1–50 inline `items` OR a `catalog_id` to recall automatically from 500–1,000,000+ SKUs.

### Request Parameters

| Field | Type | Required | Description |
|---|---|---|---|
| `vertical` | string | Yes | Any non-empty domain string (`"games"`, `"coffee"`, `"electronics"`, etc.). |
| `context` | object | Yes | Same `context` shape as `/v1/recommend` (`preferences` and/or `profile` up to 4,000 chars, optional `constraints`, `history` max 50 with string `rating`, `history_text`, `user_id`, `tasteray_profile_token`). |
| `items` | object[] | Conditional | `1–50` candidates (`{ id, name, description?, metadata? }`). Required unless `catalog_id` is set. `1–25` items = `1x`, `26–50` = `2x` credits. |
| `catalog_id` | string | Conditional | Synced catalog ID from `POST /v1/catalogs` or built-in `demo-games-catalog`, `demo-movies-catalog`, `demo-electronics-catalog`. Activates Catalog Grounding (`+1 cr`). |
| `custom_checks` | object[] | No | Up to `5` custom `0/1` yes/no questions: `{ id: string (1–40 chars), question: string (5–240 chars) }`. |
| `options.count` | integer | No | Max ranked results to return (`1–50`; defaults to all evaluated candidates). |
| `options.recall_limit` | integer | No | Candidates recalled from `catalog_id` before reranking (`5–50`, default `25`). |
| `options.grounding` | `false \| "off" \| "catalog"` | No | Set `"catalog"` with `catalog_id`, or `false`/`"off"` with inline `items`. |
| `options.explain_top` | integer | No | Optional Stage-L3 `Ray Fast` prose on top `1–3` winners (`0–3`, default `0`; `+1 cr` anon / `+2 cr` profile). |
| `options.language` | string | No | Locale code for optional `explain_top` prose (default `"en_US"`). |

### Example Request (`POST /v1/demo/choose` or `/v1/choose`)

```bash
curl -sS -X POST https://api.tasteray.com/v1/demo/choose \
  -H "Content-Type: application/json" \
  -d '{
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
    "options": { "count": 5, "recall_limit": 10, "grounding": "catalog" }
  }'
```

### Response Schema

```json
{
  "results": [
    {
      "rank": 1,
      "item": {
        "id": "game-hades-steam",
        "name": "Hades (Steam Key - GLOBAL)",
        "vertical": "games",
        "description": "Fast, responsive isometric action roguelite...",
        "metadata": { "price_usd": 12.49, "platform": "Steam", "region": "GLOBAL" }
      },
      "match_percent": 94,
      "confidence_percent": 88,
      "is_good_pick": 1,
      "good_pick_probability": 0.94,
      "will_delight": 1,
      "delight_probability": 0.89,
      "satisfaction_tier": "top_pick",
      "issues": {
        "active": [],
        "flags": {
          "too_expensive": 0,
          "too_long": 0,
          "too_intense": 0,
          "too_complex": 0,
          "style_mismatch": 0,
          "constraint_conflict": 0
        },
        "probabilities": {
          "too_expensive": 0.02,
          "too_long": 0.03,
          "too_intense": 0.05,
          "too_complex": 0.04,
          "style_mismatch": 0.02,
          "constraint_conflict": 0.01
        }
      },
      "custom_checks": {
        "good_for_gift": { "value": 1, "probability": 0.92, "confidence_percent": 92 }
      },
      "explanation": {
        "why_match": "Present on top 1..3 winners when options.explain_top > 0.",
        "key_factors": ["Under $20 Steam GLOBAL key", "35-minute Steam Deck Verified loop"]
      },
      "attribution_token": "tr_attr_..."
    }
  ],
  "summary": {
    "evaluated_count": 10,
    "returned_count": 5,
    "good_picks_count": 4,
    "delight_picks_count": 3
  },
  "meta": {
    "request_id": "req_1772370000000_a1b2c3d4e",
    "timestamp": "2026-12-18T00:00:00.000Z",
    "processing_time_ms": 295,
    "catalog_grounding": {
      "catalog_id": "demo-games-catalog",
      "total_catalog_items": 30,
      "recalled_candidates": 10,
      "recall_time_ms": 2,
      "recall_mode": "demo_builtin",
      "live_check_used": false
    },
    "billing": {
      "credits_charged": 1.5,
      "base_credits": 0.5,
      "grounding_credits": 1,
      "model_tier": "instant",
      "profile_tier": "anonymous",
      "grounding_tier": "catalog",
      "billing_mode": "credits"
    },
    "attribution_token": "tr_attr_..."
  }
}
```

- **`satisfaction_tier` enum:** `"skip"` | `"weak"` | `"solid"` | `"great"` | `"top_pick"`.
- **Closed `issues` flags (6 codes):** `too_expensive`, `too_long`, `too_intense`, `too_complex`, `style_mismatch`, `constraint_conflict`.

---

## POST /v1/recommend

Generate `1–10` personalized recommendations or rank supplied `items` / synced `catalog_id` with written explanations.

### Request Parameters

| Field | Type | Required | Description |
|---|---|---|---|
| `vertical` | string | Yes | Any non-empty vertical string (`"movies"`, `"restaurants"`, `"products"`, `"travel"`, `"jobs"`, `"games"`, etc.). |
| `context.preferences` | string[] | Conditional | Trait strings (positive or `"dislikes: ..."`). Required unless `context.profile` is set. `<= 8` items stay `anonymous`. |
| `context.profile` | string | Conditional | Free-text user/psychological profile (max **4,000 characters**). Required unless `context.preferences` is set. `<= 400` chars stay `anonymous`. |
| `context.constraints` | object | No | Open key-value hard filters (price, runtime, location, platform, dietary, `avoid`). |
| `context.history` | object[] | No | Up to `50` past items: `{ item: string, rating: string, metadata?: object }`. **`rating` MUST be a string** (`"loved"`, `"5/5"`, `"8/10"`, `"disliked"` — never numeric). |
| `context.history_text` | string | No | Unstructured history summary. |
| `context.user_id` | string | No | Pseudonymous logged-in user ID (max 256 chars; triggers `personal_profile` tier). |
| `context.tasteray_profile_token` | string | No | Verified Connect TasteRay token (`tr_prof_*`; waives `personal_profile` surcharge). |
| `items` | object[] | No | Candidate list to rank (`[{ id, name, description?, metadata? }]`). Returned results come strictly from your list. |
| `catalog_id` | string | No | Synced catalog ID or built-in demo catalog (`+1 cr` Catalog Grounding). |
| `options.count` | integer | No | `1–10` (default `3`). **Always inside `options`**, never top-level. |
| `options.fast` | boolean | No | `true` = **Ray Fast** (`1.8–3.5 s`, `1–2 cr`, disables web grounding, keeps Catalog Grounding); `false` (default) = **Ray Deep**. |
| `options.grounding` | boolean \| string | No | `false` (default, `+0 cr`), `"catalog"` (`+1 cr`), `true` / `"standard"` (`+3 cr`, Ray Deep only), or `"deep"` (`+10 cr`, Ray Deep only). |
| `options.explanation_depth` | `"brief" \| "detailed"` | No | Explanation detail level (default `"detailed"`). |
| `options.include_alternatives` | boolean | No | Whether explanations may mention alternatives (default `true`). |
| `options.language` | string | No | Locale code such as `"en_US"`, `"es_ES"`, `"ja_JP"`, `"pl_PL"` (default `"en_US"`). |

### Example Request (`POST /v1/demo/recommend` or `/v1/recommend`)

```bash
curl -sS -X POST https://api.tasteray.com/v1/demo/recommend \
  -H "Content-Type: application/json" \
  -d '{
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
      "explanation_depth": "brief"
    }
  }'
```

### Response Schema

```json
{
  "recommendations": [
    {
      "item": {
        "id": "optional-caller-id-when-items-or-catalog-sent",
        "name": "The Banshees of Inisherin",
        "vertical": "movies",
        "type": "film",
        "metadata": {
          "creator": "Martin McDonagh",
          "year": 2022,
          "genre": ["Dark Comedy", "Drama"],
          "runtime_minutes": 114
        }
      },
      "explanation": {
        "why_match": "Pairs dry, bleak humor with two stubborn outsiders spiraling into an absurdist feud.",
        "key_factors": [
          "Morally ambiguous leads without easy villains",
          "Sharp dark-comedy dialogue under 120 minutes"
        ],
        "potential_concerns": [
          "Deliberately melancholic tone in the final act"
        ]
      },
      "confidence": 0.92,
      "attribution_token": "tr_attr_...",
      "metadata": {
        "taste_match_score": 92,
        "mood_match": "wry, melancholic",
        "emotional_appeal": "bittersweet outsider comedy",
        "reasoning": "Bridges Parasite's bleak wit and The Lobster's absurdism"
      }
    }
  ],
  "meta": {
    "request_id": "req_1772370000000_a1b2c3d4e",
    "timestamp": "2026-12-18T00:00:00.000Z",
    "processing_time_ms": 1480,
    "prompt_version": "v2.1",
    "total_results": 3,
    "billing": {
      "credits_charged": 2,
      "base_credits": 2,
      "grounding_credits": 0,
      "model_tier": "fast",
      "profile_tier": "personal_profile",
      "grounding_tier": "off",
      "billing_mode": "credits"
    },
    "attribution_token": "tr_attr_..."
  }
}
```

---

## POST /v1/explain

Explain why one specific item fits or misses a user's taste, with structured reasoning, caveats, and optional alternatives.

> **Key differences from `/v1/recommend`:**
> 1. `item` MUST be an object `{ "name": "...", "type": "...", "metadata"?: {...} }`.
> 2. Send `context.user_preferences` (NOT `context.preferences`) and/or `context.profile`.
> 3. Send `options.depth` (`"brief"` | `"detailed"`), NOT `options.explanation_depth`.

### Request Parameters

| Field | Type | Required | Description |
|---|---|---|---|
| `vertical` | string | Yes | Any non-empty vertical string. |
| `item.name` | string | Yes | Name of the item to evaluate. |
| `item.type` | string | Yes | Subtype (`"film"`, `"product"`, `"bistro"`, `"book"`, `"game"`, etc.). |
| `item.metadata` | object | No | Known item attributes (`price`, `year`, `runtime_minutes`, specs). |
| `context.user_preferences` | string[] | Conditional | Trait strings. Required unless `context.profile` is set. |
| `context.profile` | string | Conditional | Free-text user description (max 4,000 chars). Required unless `context.user_preferences` is set. |
| `context.constraints` / `history` / `history_text` / `user_id` / `tasteray_profile_token` | — | No | Same rules as `/v1/recommend` (string `rating` on `history`). |
| `catalog_id` | string | No | Optional synced or demo catalog ID to ground `alternatives` inside your catalog (`+1 cr`). |
| `options.depth` | `"brief" \| "detailed"` | No | Verdict depth (default `"detailed"`). |
| `options.include_alternatives` | boolean | No | Return `explanation.alternatives` (default `false`). |
| `options.fast` | boolean | No | `true` = **Ray Fast** (`1.2–2.5 s`, `1–2 cr`); `false` (default) = **Ray Deep** (`4–8 s`, `2–3 cr`). |
| `options.grounding` | boolean \| string | No | `false` (default), `"catalog"` (`+1 cr`), `true` / `"standard"` (`+3 cr`, Deep), `"deep"` (`+10 cr`, Deep). |
| `options.language` | string | No | Locale code (default `"en_US"`). |

### Example Request (`POST /v1/demo/explain` or `/v1/explain`)

```bash
curl -sS -X POST https://api.tasteray.com/v1/demo/explain \
  -H "Content-Type: application/json" \
  -d '{
    "vertical": "headphones",
    "item": {
      "name": "Sony WH-1000XM5",
      "type": "over-ear wireless",
      "metadata": { "price_usd": 349, "anc": true, "foldable": false, "battery_hours": 30 }
    },
    "context": {
      "user_preferences": ["active noise cancellation", "long-haul flights", "compact folding case"],
      "profile": "Flies weekly with a small carry-on sling bag and works in loud offices.",
      "constraints": { "budget_max": 400 }
    },
    "options": {
      "depth": "detailed",
      "include_alternatives": true,
      "fast": true,
      "grounding": false
    }
  }'
```

### Response Schema

```json
{
  "explanation": {
    "summary": "Class-leading noise cancellation inside your $400 ceiling, but the non-folding headband makes it bulky for a small sling bag.",
    "detailed_reasoning": {
      "taste_alignment": [
        "Top-tier active noise cancellation quiets cabin hum and open-office chatter.",
        "30-hour battery comfortably outlasts back-to-back long-haul flights."
      ],
      "constraint_satisfaction": [
        "$349 sits below your $400 maximum budget."
      ],
      "unique_factors": [
        "Light clamping force suits multi-hour work sessions."
      ]
    },
    "potential_concerns": [
      "Does not fold flat, requiring a noticeably larger carrying case than folding rivals."
    ],
    "alternatives": [
      {
        "name": "Bose QuietComfort Ultra",
        "reason": "Comparable flight-grade ANC with a compact folding hinge.",
        "key_difference": "Folds down cleanly to fit inside a small sling bag."
      }
    ]
  },
  "confidence": 0.94,
  "meta": {
    "request_id": "req_1772370300000_f5g6h7i8j",
    "timestamp": "2026-12-18T00:00:00.000Z",
    "processing_time_ms": 980,
    "billing": {
      "credits_charged": 1,
      "base_credits": 1,
      "grounding_credits": 0,
      "model_tier": "fast",
      "profile_tier": "anonymous",
      "grounding_tier": "off",
      "billing_mode": "credits"
    },
    "attribution_token": "tr_attr_..."
  }
}
```

---

## Catalog Grounding (`/v1/catalogs/*`)

Sync **500 to 1,000,000+ SKUs** into TasteRay's edge hybrid semantic + BM25 + SQL filter index at **`0` ingestion credits** (`+1 cr` surcharge per grounded query across all model tiers). Optional `live_check_url` verifies real-time stock/Buy-Box prices on only the top 25–50 recalled candidates (`180 ms` timeout, fail-open).

### Endpoints

| Method | Path | Purpose | Credits |
|---|---|---|---|
| `GET` | `/v1/catalogs` | List your catalogs plus the 3 built-in demo catalogs | `0` |
| `POST` | `/v1/catalogs` | Register/update catalog (`catalog_id`, `name`, `vertical`, `feed_url?`, `feed_format?`, `live_check_url?`) | `0` |
| `GET` | `/v1/catalogs/:catalog_id` | Inspect catalog stats, SKU count, and plan limit | `0` |
| `DELETE` | `/v1/catalogs/:catalog_id` | Delete a catalog and its indexed SKUs | `0` |
| `POST` | `/v1/catalogs/:catalog_id/items` | Batch upsert up to `1,000` SKUs (`items`) and/or `delete_ids` | `0` |
| `POST` | `/v1/catalogs/:catalog_id/sync` | Pull feed (`auto`, `json`, `ndjson`, `shopify_json`, `google_merchant_xml`) | `0` |

### Built-in Public Demo Catalogs

Available immediately on `/v1/demo/choose`, `/v1/demo/recommend`, `/v1/demo/explain`, and authenticated `/v1/*`:
- `demo-games-catalog`
- `demo-movies-catalog`
- `demo-electronics-catalog`

---

## POST /v1/outcomes (Attribution & Holdout Telemetry)

Report server-to-server conversion, engagement, retention, and refund clawback events (`0` credits).

### Parameters

| Field | Type | Required | Description |
|---|---|---|---|
| `request_id` | string | Yes | `meta.request_id` from `/v1/choose`, `/v1/recommend`, or `/v1/explain`. |
| `event` | enum | Yes | `"clicked"` \| `"add_to_cart"` \| `"purchased"` \| `"refunded"` \| `"engaged_stream"` \| `"trial_converted"` \| `"churn_saved"`. |
| `item_id` | string | No | Catalog item ID or title that received the action. |
| `attribution_token` | string | No | HMAC-signed `tr_attr_*` token returned on the item or in `meta.attribution_token`. |
| `order_id` | string | Conditional | **Required** for `"purchased"` and `"refunded"` (90-day idempotency dedup & refund clawback). |
| `value_usd` | number | No | Net item transaction value in USD (excluding VAT/sales tax and payment fees). |
| `currency` | string | No | 3-letter ISO 4217 currency code of original transaction. |
| `holdout_arm` | `"treatment" \| "control"` | No | Randomized 85/15 holdout experiment arm. |
| `key_revealed` | boolean | No | Digital-marketplace flag confirming activation key delivery. |
| `metadata` | object | No | Optional structured attributes (placement, category, campaign). |

Returns `200`: `{ "recorded": true, "duplicate": false, "event": "purchased", "request_id": "...", "meta": { "request_id": "...", "timestamp": "..." } }`.

---

## GET /v1/usage & GET /v1/health

- **`GET /v1/usage`** (requires `X-API-Key`, `0` credits): Returns current monthly `usage` (`requests_made`, `credits_used`, `credits_limit`, `credits_remaining`, `billing_mode`, `reset_date`), `breakdown_by_vertical`, `credits_by_vertical`, `breakdown_by_model_tier` (`instant`, `fast`, `deep`), `breakdown_by_profile_tier` (`anonymous`, `personal_profile`, `tasteray_linked`), `breakdown_by_day`, `outcomes` rollup (gross/refunded/net USD + holdout treatment/control), and `tier`.
- **`GET /v1/health`** (no auth): Returns `200` when `status` is `"healthy"` or `"degraded"` (`503` when `"unhealthy"`), with `checks` for `ai_service`, `fast_ai_service`, `decision_service`, `catalog_grounding`, `analytics`, and `cache`.

---

## Remote MCP & `@tasteray/business-mcp@0.4.0`

### Remote Streamable-HTTP MCP (`2025-03-26`)

Connect directly with zero local installation (omit `headers` to run keyless against `/v1/demo/*`):

```json
{
  "mcpServers": {
    "tasteray-business": {
      "type": "http",
      "url": "https://api.tasteray.com/mcp",
      "headers": {
        "X-API-Key": "${TASTERAY_API_KEY}"
      }
    }
  }
}
```

### Local stdio MCP (`@tasteray/business-mcp@0.4.0` — 13 tools)

Prefer the zero-install Remote Streamable-HTTP endpoint (`https://api.tasteray.com/mcp`) above. If running locally via stdio alongside `TASTERAY_API_KEY`, pin a verified release tag or commit SHA rather than running an unpinned branch head:

```bash
npx github:tasteray/business-mcp#<tag-or-sha>
```

Exposes **13 tools** covering the complete API & ForMe surface:
1. `choose_catalog_items` (`POST /v1/choose` / `/v1/demo/choose`)
2. `recommend_catalog_items` (`POST /v1/recommend` / `/v1/demo/recommend`)
3. `explain_catalog_item` (`POST /v1/explain` / `/v1/demo/explain`)
4. `discover_catalog_rows` (`POST /v1/demo/discover`)
5. `list_catalogs` (`GET /v1/catalogs`)
6. `get_catalog` (`GET /v1/catalogs/:catalog_id`)
7. `configure_catalog` (`POST /v1/catalogs`)
8. `upsert_catalog_items` (`POST /v1/catalogs/:catalog_id/items`)
9. `sync_catalog` (`POST /v1/catalogs/:catalog_id/sync`)
10. `delete_catalog` (`DELETE /v1/catalogs/:catalog_id`)
11. `record_outcome` (`POST /v1/outcomes`)
12. `get_api_usage` (`GET /v1/usage`)
13. `generate_forme_widget_snippet` (Shopify Liquid, WooCommerce PHP, React, Astro, HTML embeds for `forme.tasteray.com/widget.js`)

---

## Error Codes & Rate-Limit Headers

Every error uses a consistent envelope with an **uppercase** `error.code`:

```json
{
  "error": {
    "code": "RATE_LIMIT_EXCEEDED",
    "message": "Rate limit exceeded for your tier",
    "details": "Limit: 10 requests/minute",
    "suggestion": "Wait before retrying or upgrade to a higher tier"
  },
  "meta": {
    "request_id": "req_1772370000000_a1b2c3d4e",
    "timestamp": "2026-12-18T00:00:00.000Z"
  }
}
```

| HTTP | `error.code` | Cause | Recovery |
|---:|---|---|---|
| `400` | `INVALID_REQUEST` | Malformed JSON, missing required field, top-level options, numeric `history[].rating`, `profile` > 4,000 chars, or `count` out of bounds | Read `error.details`, fix payload; do not retry unchanged |
| `401` | `MISSING_API_KEY` | Missing `X-API-Key` header | Add `X-API-Key` (or use `/v1/demo/*`) |
| `401` | `INVALID_API_KEY` | Unknown or revoked key | Verify secret or mint a key at `/generate-key` |
| `403` | `CATALOG_FORBIDDEN` | `catalog_id` belongs to another API key | Use a unique `catalog_id` scoped to your org |
| `404` | `NOT_FOUND` | Unknown endpoint path | Verify URL path |
| `404` | `CATALOG_NOT_FOUND` | Unknown `catalog_id` | Create via `POST /v1/catalogs` or use `demo-games-catalog` |
| `429` | `RATE_LIMIT_EXCEEDED` | Exceeded per-minute sliding window | Honor `Retry-After` (sec) or epoch-ms `X-RateLimit-Reset` |
| `429` | `CREDIT_LIMIT_EXCEEDED` | Reached monthly credit cap | Upgrade plan, enable overage, or route to `Ray Instant` / `Ray Fast` |
| `429` | `CATALOG_SKU_LIMIT_EXCEEDED` | Synced SKUs exceed plan cap (`500` Free → `1M+` Enterprise) | Prune SKUs via `delete_ids` or upgrade plan |
| `429` | `CPS_TELEMETRY_MISSING` | CPS-mode key passed 5,000 monthly requests with `0` `/v1/outcomes` events | Restore `POST /v1/outcomes` webhook delivery |
| `500` | `INTERNAL_ERROR` | Server-side failure after fallback | Retry with exponential backoff; quote `meta.request_id` |
| `502` | `CATALOG_FEED_FETCH_FAILED` / `CATALOG_FEED_HTTP_ERROR` | Upstream catalog feed unreachable or non-2xx | Verify public HTTPS `feed_url` availability |
| `503` | `CATALOG_STORE_UNAVAILABLE` | Catalog index temporarily unavailable | Retry with backoff or pass inline `items` |

### Rate-Limit Headers

```http
X-RateLimit-Limit: 250
X-RateLimit-Remaining: 247
X-RateLimit-Reset: 1797552060000
```

> **Critical:** `X-RateLimit-Reset` is a **Unix timestamp in milliseconds** (13 digits, not seconds). Only wait and retry HTTP `429` when `error.code === "RATE_LIMIT_EXCEEDED"` (computing wait time as `Math.max(0, Number(res.headers.get('X-RateLimit-Reset')) - Date.now())` or using integer seconds in `Retry-After`). Do **not** retry `CREDIT_LIMIT_EXCEEDED`, `CATALOG_SKU_LIMIT_EXCEEDED`, or `CPS_TELEMETRY_MISSING` — stop and report the quota, SKU limit, or missing outcome telemetry.
