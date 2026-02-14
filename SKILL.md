# X Research (xAI Edition)

X/Twitter research skill using xAI's free X search — no $100/month X API required.

## What it does

Search X/Twitter, fetch threads, monitor accounts using xAI's Grok with X search tool.

- Search with natural language
- Pull full conversation threads
- Monitor account posts
- Cache results to avoid repeat calls

## Setup

```bash
# Clone to skills directory
cd ~/clawd/skills
git clone https://github.com/shellbybot/x-research-xai.git x-research-xai

# Uses existing xAI API key — no extra setup needed!
# Key auto-detected from OpenClaw config or XAI_API_KEY env
```

## Tools

### x-search

Search X/Twitter and return formatted results.

```json
{
  "command": "search",
  "query": "OpenClaw skills",
  "limit": 10,
  "sort": "likes"
}
```

**Parameters:**
- `command`: "search" | "thread" | "profile" | "tweet"
- `query`: Search query or tweet ID
- `limit`: Max results (default: 15)
- `sort`: "likes" | "impressions" | "retweets" | "recent"

### x-thread

Fetch full conversation thread.

```json
{
  "command": "thread",
  "tweet_id": "1234567890"
}
```

### x-profile

Get recent posts from a user.

```json
{
  "command": "profile",
  "username": "elonmusk",
  "count": 10
}
```

## CLI Usage

```bash
cd skills/x-research-xai

# Search
bun run x-search.ts search "AI agents" --sort likes --limit 10

# Thread
bun run x-search.ts thread 1234567890

# Profile
bun run x-search.ts profile elonmusk --count 5

# Single tweet
bun run x-search.ts tweet 1234567890
```

## Cost

**FREE** — Uses xAI's included X search tool. No X Developer account needed.

## Notes

- Slight delay vs real-time (X index lag)
- Metrics (likes, etc.) may be estimates or unavailable
- Rate limited by xAI (not X API)

## Fork Info

Original: https://github.com/rohunvora/x-research-skill  
Modified by: shellbybot  
Changes: Replaced X API ($100/month) with xAI's free X search
