/**
 * X API wrapper — search, threads, profiles, single tweets.
 * Uses xAI Responses API with x-search tool (FREE vs X API's $100/month)
 * Modified from original to use xAI instead of X Bearer token
 */

import { readFileSync } from "fs";

const XAI_BASE = "https://api.x.ai/v1";

function getToken(): string {
  // Try env first
  if (process.env.XAI_API_KEY) return process.env.XAI_API_KEY;

  // Try global.env
  try {
    const envFile = readFileSync(
      `${process.env.HOME}/.config/env/global.env`,
      "utf-8"
    );
    const match = envFile.match(/XAI_API_KEY=["']?([^"'\n]+)/);
    if (match) return match[1];
  } catch {}

  // Try openclaw agent config
  try {
    const authFile = readFileSync(
      `${process.env.HOME}/.openclaw/agents/xai-grok-4-1-fast-reasoning/agent/auth-profiles.json`,
      "utf-8"
    );
    const auth = JSON.parse(authFile);
    if (auth.profiles?.["xai:default"]?.key) {
      return auth.profiles["xai:default"].key;
    }
  } catch {}

  throw new Error(
    "XAI_API_KEY not found in env, ~/.config/env/global.env, or OpenClaw auth"
  );
}

export interface Tweet {
  id: string;
  text: string;
  author_id: string;
  username: string;
  name: string;
  created_at: string;
  conversation_id: string;
  metrics: {
    likes: number;
    retweets: number;
    replies: number;
    quotes: number;
    impressions: number;
    bookmarks: number;
  };
  urls: string[];
  mentions: string[];
  hashtags: string[];
  tweet_url: string;
}

interface XAIResponse {
  id: string;
  choices: {
    message: {
      role: string;
      content: string;
      tool_calls?: {
        id: string;
        type: string;
        function: {
          name: string;
          arguments: string;
        };
      }[];
    };
  }[];
  citations?: {
    id: string;
    type: string;
    url?: string;
    title?: string;
    content?: string;
  }[];
}

/**
 * Call xAI Responses API with x-search tool
 */
async function xaiSearch(query: string): Promise<XAIResponse> {
  const token = getToken();
  
  const res = await fetch(`${XAI_BASE}/chat/completions`, {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "grok-4-1-fast-reasoning",
      messages: [
        {
          role: "user",
          content: query
        }
      ],
      tools: [
        {
          type: "function",
          function: {
            name: "x-search",
            description: "Search X/Twitter for posts"
          }
        }
      ],
      tool_choice: "auto"
    }),
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`xAI API ${res.status}: ${body.slice(0, 200)}`);
  }

  return res.json();
}

/**
 * Parse xAI response content into Tweet-like structure
 * Since xAI returns text + citations, we parse those
 */
function parseXAIResponse(response: XAIResponse): Tweet[] {
  const citations = response.citations || [];
  const content = response.choices?.[0]?.message?.content || "";
  
  const tweets: Tweet[] = [];
  
  // Extract tweet URLs and build tweet objects from citations
  for (const cite of citations) {
    if (cite.type === "x-post" || cite.url?.includes("x.com")) {
      const match = cite.url?.match(/x\.com\/([^\/]+)\/status\/(\d+)/);
      if (match) {
        tweets.push({
          id: match[2],
          text: cite.content || "",
          author_id: "",
          username: match[1],
          name: match[1],
          created_at: new Date().toISOString(),
          conversation_id: match[2],
          metrics: {
            likes: 0,
            retweets: 0,
            replies: 0,
            quotes: 0,
            impressions: 0,
            bookmarks: 0,
          },
          urls: cite.url ? [cite.url] : [],
          mentions: [],
          hashtags: [],
          tweet_url: cite.url || `https://x.com/${match[1]}/status/${match[2]}`,
        });
      }
    }
  }
  
  return tweets;
}

/**
 * Search recent tweets using xAI X search
 */
export async function search(
  query: string,
  opts: {
    maxResults?: number;
    pages?: number;
    sortOrder?: "relevancy" | "recency";
    since?: string;
  } = {}
): Promise<Tweet[]> {
  // Build enhanced query with filters
  let enhancedQuery = query;
  
  if (opts.since) {
    enhancedQuery += ` in the last ${opts.since}`;
  }
  
  const response = await xaiSearch(enhancedQuery);
  return parseXAIResponse(response);
}

/**
 * Fetch a thread by tweet ID using xAI
 */
export async function thread(
  conversationId: string,
  opts: { pages?: number } = {}
): Promise<Tweet[]> {
  const query = `Show me the full conversation thread for tweet ${conversationId}`;
  const response = await xaiSearch(query);
  return parseXAIResponse(response);
}

/**
 * Get recent tweets from a user using xAI
 */
export async function profile(
  username: string,
  opts: { count?: number; includeReplies?: boolean } = {}
): Promise<{ user: any; tweets: Tweet[] }> {
  const replyText = opts.includeReplies ? "including replies" : "excluding replies";
  const query = `Show me the ${opts.count || 20} most recent posts from @${username} ${replyText}`;
  
  const response = await xaiSearch(query);
  const tweets = parseXAIResponse(response);
  
  return {
    user: {
      username,
      name: username,
    },
    tweets,
  };
}

/**
 * Get a single tweet using xAI
 */
export async function getTweet(tweetId: string): Promise<Tweet | null> {
  const query = `Show me the tweet with ID ${tweetId}`;
  const response = await xaiSearch(query);
  const tweets = parseXAIResponse(response);
  return tweets[0] || null;
}

/**
 * Sort tweets by engagement metric.
 */
export function sortBy(
  tweets: Tweet[],
  metric: "likes" | "impressions" | "retweets" | "replies" = "likes"
): Tweet[] {
  return [...tweets].sort((a, b) => b.metrics[metric] - a.metrics[metric]);
}

/**
 * Filter tweets by minimum engagement.
 */
export function filterEngagement(
  tweets: Tweet[],
  opts: { minLikes?: number; minImpressions?: number }
): Tweet[] {
  return tweets.filter((t) => {
    if (opts.minLikes && t.metrics.likes < opts.minLikes) return false;
    if (opts.minImpressions && t.metrics.impressions < opts.minImpressions)
      return false;
    return true;
  });
}

/**
 * Deduplicate tweets by ID.
 */
export function dedupe(tweets: Tweet[]): Tweet[] {
  const seen = new Set<string>();
  return tweets.filter((t) => {
    if (seen.has(t.id)) return false;
    seen.add(t.id);
    return true;
  });
}
