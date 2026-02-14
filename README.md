# x-research-xai

X/Twitter research agent for OpenClaw. **Modified to use xAI's FREE X search instead of X API's $100/month paid tier.**

## What Changed

- **Original:** Uses X API Bearer Token ($100/month minimum)
- **This fork:** Uses xAI API key (FREE with Grok)

## Install

```bash
cd ~/clawd/skills
git clone https://github.com/shellbybot/x-research-xai.git x-research-xai
cd x-research-xai
```

## Setup

Uses your existing xAI API key (same one Grok subagents use):

```bash
# Already configured via OpenClaw, or set explicitly:
export XAI_API_KEY="your-xai-key"
```

The tool auto-detects your key from:
1. `XAI_API_KEY` env var
2. `~/.config/env/global.env`
3. OpenClaw's xAI agent auth profile

## Usage

Same CLI as original:

```bash
# Search X
bun run x-search.ts search "your query" --sort likes --limit 10

# Get a thread
bun run x-search.ts thread TWEET_ID

# Profile
bun run x-search.ts profile username

# Single tweet
bun run x-search.ts tweet TWEET_ID
```

## Cost

**FREE** — Uses xAI's X search tool (included with Grok API access).

## Differences from Original

| Feature | Original (X API) | This Fork (xAI) |
|---------|------------------|-----------------|
| Cost | $100+/month | FREE |
| Rate limits | 450 req/15min | xAI limits |
| Metrics | Full metrics | Limited/no metrics |
| Real-time | Yes | Slight delay (index) |

## Credits

Original by [rohunvora](https://github.com/rohunvora/x-research-skill). Modified to use xAI's free X search.
