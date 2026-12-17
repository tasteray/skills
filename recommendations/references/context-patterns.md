# Context Patterns

Techniques for building schema-valid, high-signal recommendation context from conversation for `/v1/choose`, `/v1/recommend`, and `/v1/explain`.

## Core Principle

**Context quality determines recommendation quality.**

The TasteRay API is stateless—every request is only as sharp as the `context` object you send. Rich, accurate context produces personalized picks and calibrated `match_percent` / `confidence` scores; sparse or contradictory context produces generic results.

---

## Billing-Aware Context Sizing

Understand how context size maps to automatic profile-tier billing:

| Profile tier | Trigger rule | Credit multiplier |
|---|---|---|
| `anonymous` | No `user_id`, no `history`, no `history_text`, `profile <= 400` chars, `preferences` / `user_preferences <= 8` items | Lowest rate (`0.5 cr` Instant / `1 cr` Fast / `4 cr` Deep rec / `2 cr` Deep explain) |
| `personal_profile` | Any `user_id`, `history` (up to 50 items), `history_text`, `profile > 400` chars (up to **4,000** chars), or `> 8` preference items | Personal profile rate (`1 cr` Instant / `2 cr` Fast / `6 cr` Deep rec / `3 cr` Deep explain) |
| `tasteray_linked` | Verified `context.tasteray_profile_token` (`tr_prof_*`) | Waives personal-profile surcharge (bills at anonymous rate) |

---

## Preference Extraction

> **Field name reminder:** Use `context.preferences` on `POST /v1/choose` and `POST /v1/recommend`, and `context.user_preferences` on `POST /v1/explain`.

### Listening for Preferences

**Explicit preferences:**
> "I love dark comedies" → `"dark comedies"`
> "I can't stand jump scares" → `"dislikes: jump scares"`
> "Looking for something like Severance" → `"similar to Severance"`

**Implicit preferences:**
> "That movie was way too long" → preference `"shorter runtime"` (ask for an explicit cutoff before setting a hard `runtime_max` constraint)
> "I always fall asleep during slow movies" → `"faster pacing"`
> "The ending was so predictable" → `"dislikes: predictable endings"`

### Preference Framing

| User Statement | Preference String |
|---|---|
| "I love X" / "I really enjoy X" | `"X"` |
| "Something like X" | `"similar to X"` |
| "I hate X" / "I avoid X" | `"dislikes: X"` |
| "X is too much" | `"dislikes: excessive X"` |
| "Not too X" | `"moderate X"` or `"dislikes: heavy X"` |
| "I prefer X over Y" | `"X"`, `"dislikes: Y"` |

Three to seven focused preference strings is the sweet spot. Beyond ~8 traits, additional strings dilute signal rather than sharpen it.

---

## Profile Construction

`context.profile` accepts up to **4,000 characters** of free-form narrative text describing values, mood, identity themes, and sensitivities.

### From Conversation

Build incrementally across turns:
- **Turn 1:** `"Drawn to underdog narratives."`
- **Turn 3:** `"Drawn to underdog narratives with personal resonance around outsider identity. Prefers restrained emotion and moral ambiguity over tidy resolutions."`

### From Elicitation

| Elicitation Finding | Profile Text |
|---|---|
| Redemption narrative theme | `"Responds to stories of transformation and growth from adversity."` |
| High agency motivation | `"Values protagonists who take control of their circumstances."` |
| Communion values | `"Drawn to stories about belonging and shared creative work."` |
| Achievement values | `"Appreciates craft, competence, and quiet mastery."` |

### Profile Length Guidelines

- **Minimum effective:** ~50 characters
- **Fast anonymous session sweet spot:** 150–400 characters (stays in `anonymous` tier)
- **Rich personal profile sweet spot:** 400–1,200 characters
- **Hard API limit:** **4,000 characters** (requests over 4,000 chars return `400 INVALID_REQUEST`)

---

## Constraint Extraction

`context.constraints` is an **open JSON object** — any machine-checkable key works across any vertical.

### Hard vs. Soft

- **Hard constraints** belong in `context.constraints`:
  - `"I'm vegetarian"` → `{ "dietary_restrictions": ["vegetarian"] }`
  - `"Budget is $20"` → `{ "max_price": 20 }`
  - `"Needs to be under 2 hours"` → `{ "runtime_max": 120 }`
  - `"Steam Deck on Steam GLOBAL"` → `{ "platform": "Steam", "region": "GLOBAL" }`
- **Soft preferences** belong in `preferences` / `user_preferences`:
  - `"I usually prefer shorter films"` → `"tight pacing"`
  - `"Craving Italian"` → `"Italian"` (unless they say *"only Italian"*)

Specific, numeric, or enumerated keys (`{ "max_price": 20, "platform": "Steam" }`) also power SQL pre-filtering during **Catalog Grounding** (`/v1/catalogs/*`).

---

## History Curation (String Ratings Only!)

`context.history` accepts up to **50 entries**. Every entry MUST provide string `item` and **string** `rating`, plus optional `metadata` object:

```json
"history": [
  { "item": "The Grand Budapest Hotel", "rating": "loved", "metadata": { "year": 2014 } },
  { "item": "Transformers", "rating": "1/5", "metadata": { "finished": false } },
  { "item": "Moonlight", "rating": "5/5", "metadata": { "year": 2016 } }
]
```

> **Validation rule:** Never send numeric `rating: 5` or top-level `id`/`timestamp` on `history` entries — `rating` MUST be a non-empty string (`"loved"`, `"5/5"`, `"8/10"`, `"disliked"`, `"bounced off"`), and extra attributes belong inside `metadata`.

### Extracting String Ratings

| User Statement | String `rating` |
|---|---|
| "Loved it", "Amazing", "One of my favorites" | `"loved"` or `"5/5"` |
| "Really liked it", "Great" | `"4/5"` or `"really liked"` |
| "It was good", "Solid" | `"3/5"` or `"solid"` |
| "Meh", "Didn't grab me" | `"2/5"` or `"meh"` |
| "Hated it", "Bounced off it" | `"disliked"` or `"1/5"` |

Alternatively, pass unstructured history prose in `context.history_text`:

```json
"history_text": "Loved Arrival and Hades; bounced off Tenet and noisy open-world checklists."
```

---

## Open-Vertical Context Examples

All API keys work across **any** non-empty `vertical` string. Well-worn examples:

- **Games (`"games"`):** `preferences`: `["roguelite", "crisp combat", "short session"]`; `constraints`: `{ "max_price": 20, "platform": "Steam", "region": "GLOBAL" }`
- **Movies & TV (`"movies"`, `"tv-series"`):** `preferences`: `["slow-burn sci-fi", "intimate drama", "dislikes: jump scares"]`; `constraints`: `{ "runtime_max": 120, "release_year_min": 2010, "platforms": ["Netflix", "Max"] }`
- **Restaurants (`"restaurants"`):** `preferences`: `["Italian", "quiet ambiance", "authentic"]`; `constraints`: `{ "location": "Seattle, WA", "price_range": "$$$", "dietary_restrictions": ["vegetarian"] }`
- **Products (`"headphones"`, `"coffee"`, `"electronics"`):** `preferences`: `["active noise cancellation", "long battery"]`; `constraints`: `{ "max_price": 400, "brand_exclude": ["..."] }`
- **Travel (`"travel"`):** `preferences`: `["walkable neighborhoods", "local food", "off-peak"]`; `constraints`: `{ "budget_total": 3000, "duration_days": 10, "region": "Portugal", "season": "spring" }`
- **Jobs / B2B / Niche (`"jobs"`, `"books"`, `"sourdough starters"`):** Any noun works; pair 3–7 taste traits with concrete hard constraints.

---

## Context Refinement Across Turns

When a user says *"Not quite — too similar to things I've already seen"*:
1. Add explicit preference adjustments (e.g. `"unexpected angle"`, `"less mainstream"`, `"dislikes: formulaic plots"`).
2. Add the rejected item to `context.history` with `"rating": "skipped"` or `"disliked"` (or exclude it from your submitted `items` list).
3. Tighten `context.constraints` if a hard limit was violated.
4. Note: `/v1/recommend` does **not** have a `diversity` parameter — steer freshness through `preferences`, `profile`, `history`, and `constraints` (or pass `custom_checks` on `/v1/choose`).

---

## Common Pitfalls

- **Sending numeric `rating`:** `{ "item": "Hades", "rating": 5 }` fails validation (`400 INVALID_REQUEST`); use `"rating": "5/5"` or `"loved"`.
- **Over-extraction:** Treating `"I watched a horror movie"` as a preference before confirming they enjoyed it.
- **Stale context:** Appending contradictions instead of updating preferences when the user's mood shifts.
- **Unverified constraints:** Guessing dietary restrictions, budget, platform, or region without confirming.
