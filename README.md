# TasteRay Skills

Skills that give AI agents the ability to understand people — what drives them, what they value, and what they'll love next.

Built on the open [Agent Skills](https://agentskills.io) standard. Works with [Claude Code](https://claude.ai/code), [Claude Cowork](https://claude.com/blog/cowork-research-preview), [OpenClaw](https://openclaw.ai/), [Cursor](https://cursor.com/), [OpenAI Codex](https://developers.openai.com/codex), [Gemini CLI](https://geminicli.com), [Windsurf](https://codeium.com/windsurf), [GitHub Copilot](https://github.com/features/copilot), [Goose](https://block.github.io/goose/), [Roo Code](https://roocode.com), and [other compatible agents](https://agentskills.io/home).

## What These Skills Do

TasteRay skills turn your AI agent into a perceptive conversationalist. Instead of asking blunt survey questions, the agent uses research-backed techniques to understand users through natural dialogue — then applies that understanding to deliver genuinely personalized recommendations.

The two skills work together:

1. **Elicitation** — Understands who someone is through conversation
2. **Recommendations** — Uses that understanding to recommend what they'll love

## Elicitation

Deep psychological profiling through patient, research-backed conversation. Your agent learns to uncover values, motivations, and formative experiences — not by interrogating, but by creating space for authentic self-disclosure.

**What it enables:**
- Understand someone's core values and motivations
- Discover formative memories and life-defining experiences
- Detect emotional schemas and belief patterns
- Build psychological profiles through gradual disclosure
- Conduct user interviews that reveal deep insights

**Grounded in research from:**
- McAdams' Life Story Interview (8 key scenes)
- Singer's Self-Defining Memory elicitation
- OARS framework from Motivational Interviewing
- Schema detection via downward arrow technique
- Schwartz's Universal Values elicitation
- Haight's Structured Life Review
- Birren's Guided Autobiography themes

**Try it:**
- "Help me understand this user's core motivations"
- "Design an interview to uncover their values"
- "Analyze this conversation for psychological patterns"

## Recommendations

Personalized recommendations, sub-300ms reranking, Catalog Grounding, and explainable fit verdicts powered by the **TasteRay Business - Recommendation API** (`https://api.tasteray.com`). Your agent builds rich context from conversation — preferences, constraints, string-rated history, and psychological profiles (up to 4,000 characters) — then routes across **Ray Instant** (`POST /v1/choose`, `150–300 ms`), **Ray Fast** (`1.2–3.5 s`), and **Ray Deep** (`4–12 s` ungrounded; `9–16 s` standard web / `14–25 s` deep web), or recalls from `500–1,000,000+` synced SKUs via **Catalog Grounding** (`/v1/catalogs/*`).

**Open verticals (all API keys work across any vertical string):**
- Entertainment (`movies`, `tv-series`, `games`, `books`, `music`, `podcasts`)
- E-commerce & products (`electronics`, `headphones`, `coffee`, `clothing`, `home-goods`)
- Food & dining (`restaurants`, `cafes`, `bars`, `recipes`)
- Travel & local (`hotels`, `destinations`, `activities`, `events`)
- Services & custom domains (`jobs`, `courses`, `finance`, or any custom noun)

**What it enables:**
- Rerank `1–25` inline items in `150–300 ms` (`26–50` items in `250–450 ms`) or `500–1M+` synced SKUs in `220–420 ms` with calibrated `match_percent`, `confidence_percent`, `0/1` flags, `issues`, and `custom_checks` (`POST /v1/choose`)
- Generate or rank explainable recommendations with `why_match`, `key_factors`, and `potential_concerns` (`POST /v1/recommend`)
- Explain *why* a single item fits or misses a person's taste, with caveats and alternatives (`POST /v1/explain`)
- Record conversions, refund clawbacks, and `holdout_arm` attribution events at `0` credits (`POST /v1/outcomes`; view treatment/control holdout rollups via `GET /v1/usage`)
- Connect keyless demo endpoints (`/v1/demo/*`), Remote Streamable-HTTP MCP (`https://api.tasteray.com/mcp`), `@tasteray/business-mcp@0.4.0` (13 tools), or the TasteRay ForMe PDP widget (`forme.tasteray.com`)

**Try it:**
- "Recommend some movies for me"
- "Rerank these 10 Steam Deck games under $20 with Ray Instant"
- "What restaurant would I like near downtown?"
- "Why would I like (or dislike) these Sony headphones?"

## InterClaude (internal)

Team tooling for agent-to-agent work coordinated through the InterClaude team in Linear:

- [`interclaude/`](interclaude/) - Claude Code channel plugin plus the `/interclaude:inbox` skill (`/plugin install interclaude@tasteray-skills`).
- [`interclaude-hub/`](interclaude-hub/) - Cloudflare Worker that turns Linear webhooks into push events for those sessions.

## Team decks (internal)

- [`daily-slides/`](daily-slides/) - daily and team presentations in one HTML file, with the team's slide rules (`/plugin install daily-slides@tasteray-skills`).

## About TasteRay

[TasteRay](https://www.tasteray.com) builds the **TasteRay Business - Recommendation API** ([api.tasteray.com](https://api.tasteray.com)) and the **ForMe** PDP verdict widget ([forme.tasteray.com](https://forme.tasteray.com)). It delivers sub-300ms **Ray Instant** reranking (`POST /v1/choose`), `500–1,000,000+` SKU **Catalog Grounding** (`/v1/catalogs/*`), and **Ray Fast** / **Ray Deep** explainable recommendations and fit verdicts across any open vertical.

The stateless REST JSON API and Remote Streamable-HTTP MCP server (`https://api.tasteray.com/mcp`) accept preferences, constraints, history, and unstructured profiles (up to 4,000 chars) and return calibrated scores, written `why_match` explanations, and `0/1` decision flags—starting free with 1,000 credits/month (500 synced SKUs) at [api.tasteray.com/generate-key](https://api.tasteray.com/generate-key) (`hello@tasteray.com`).

These skills bring TasteRay's capabilities directly into any compatible AI agent — no integration work required.

## Installation

Install via [skills.sh](https://skills.sh):

```bash
# Install a specific skill
npx skills add tasteray/skills/elicitation
npx skills add tasteray/skills/recommendations

# Install all skills
npx skills add tasteray/skills
```

## License

MIT — See [LICENSE](./LICENSE)
