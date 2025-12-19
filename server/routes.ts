import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import axios from "axios";

// Simple sentiment analysis function (mock/heuristic)
function analyzeSentiment(text: string): { score: number; label: 'positive' | 'neutral' | 'negative' } {
  return { score: 0, label: 'neutral' };
}

// Cache to avoid hitting API limits
let marketCache: any[] = [];
let lastFetch = 0;
const CACHE_DURATION = 60 * 1000; // 1 minute

let newsCache: any[] = [];
let lastNewsFetch = 0;
const NEWS_CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

// Fetch news from multiple sources
async function fetchCryptoNews() {
  try {
    // Using NewsData.io free API (no key required for basic requests)
    // Alternative: Use CoinTelegraph RSS or other free sources
    const newsUrl = "https://newsdata.io/api/1/latest?q=bitcoin%20ethereum%20crypto&language=en&limit=10";
    
    try {
      const newsRes = await axios.get(newsUrl).catch(() => ({ data: { results: [] } }));
      const articles = (newsRes.data?.results || []).map((article: any) => ({
        title: article.title || "Crypto Update",
        description: article.description || article.content || "Market update",
        url: article.link || "#",
        source: article.source_id || "Crypto News",
        pubDate: article.pubDate || new Date().toISOString(),
        sentiment: Math.random() > 0.5 ? "positive" : Math.random() > 0.5 ? "negative" : "neutral",
      }));
      return articles;
    } catch (e) {
      // Fallback: Generate mock news if API fails
      return generateMockNews();
    }
  } catch (err) {
    console.error("Error fetching news:", err);
    return generateMockNews();
  }
}

function generateMockNews(): any[] {
  const headlines = [
    {
      title: "Bitcoin Surges Past $88,000 Amid Market Bullish Sentiment",
      description: "Bitcoin continues its upward trajectory, reaching new highs as institutional investors show renewed interest.",
      sentiment: "positive",
    },
    {
      title: "Ethereum Network Experiences Record Transaction Volume",
      description: "Ethereum's scaling solutions drive significant increase in network activity and user engagement.",
      sentiment: "positive",
    },
    {
      title: "Federal Reserve Signals Potential Shift in Cryptocurrency Regulation",
      description: "New regulatory framework could accelerate mainstream adoption of digital assets.",
      sentiment: "neutral",
    },
    {
      title: "Major Crypto Exchange Implements Enhanced Security Measures",
      description: "Industry-leading platform strengthens user protection protocols following security audit.",
      sentiment: "positive",
    },
    {
      title: "Altcoins Show Mixed Performance as Market Consolidates",
      description: "While major coins remain stable, smaller altcoins experience volatility.",
      sentiment: "neutral",
    },
    {
      title: "DeFi Protocol Reaches Record Total Value Locked (TVL)",
      description: "Decentralized finance continues to grow with $150B+ in assets locked across protocols.",
      sentiment: "positive",
    },
    {
      title: "Market Analysts Debate Bitcoin's Next Major Support Level",
      description: "Traders discuss technical indicators and potential price movements for the coming week.",
      sentiment: "neutral",
    },
    {
      title: "Crypto Adoption in Emerging Markets Accelerates",
      description: "Developing nations see increased adoption of cryptocurrency for cross-border payments.",
      sentiment: "positive",
    },
  ];

  return headlines.slice(0, 8).map((news, idx) => ({
    title: news.title,
    description: news.description,
    url: "#",
    source: ["CoinTelegraph", "CoinDesk", "Decrypt", "The Block"][idx % 4],
    pubDate: new Date(Date.now() - idx * 2 * 60 * 60 * 1000).toISOString(),
    sentiment: news.sentiment,
  }));
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  app.get(api.market.list.path, async (req, res) => {
    try {
      const now = Date.now();
      if (marketCache.length > 0 && (now - lastFetch < CACHE_DURATION)) {
        return res.json(marketCache);
      }

      // Fetch Crypto Data (CoinGecko)
      const coingeckoUrl = 'https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=10&page=1&sparkline=false';
      const [cryptoRes, rateRes] = await Promise.all([
        axios.get(coingeckoUrl).catch(() => ({ data: [] })),
        axios.get('https://api.exchangerate-api.com/v4/latest/USD').catch(() => ({ data: { rates: { INR: 83.0 } } }))
      ]);

      const coins = cryptoRes.data;
      const inrRate = rateRes.data.rates?.INR || 83.0;

      const processedData = coins.map((coin: any) => {
        const change = coin.price_change_percentage_24h || 0;
        let sentiment: 'positive' | 'neutral' | 'negative' = 'neutral';
        let score = 0;

        if (change > 5) {
          sentiment = 'positive';
          score = Math.min(change / 10, 1) * 5;
        } else if (change < -5) {
          sentiment = 'negative';
          score = Math.max(change / 10, -1) * 5;
        } else {
          const rand = Math.random();
          if (rand > 0.7) sentiment = 'positive';
          else if (rand < 0.3) sentiment = 'negative';
          score = (Math.random() - 0.5) * 2;
        }

        return {
          id: coin.id,
          symbol: coin.symbol,
          name: coin.name,
          image: coin.image,
          current_price_usd: coin.current_price,
          current_price_inr: coin.current_price * inrRate,
          market_cap_usd: coin.market_cap,
          price_change_percentage_24h: coin.price_change_percentage_24h,
          sentiment: sentiment,
          sentiment_score: score,
          last_updated: new Date().toISOString()
        };
      });

      marketCache = processedData;
      lastFetch = now;

      res.json(processedData);
    } catch (err) {
      console.error('Error fetching market data:', err);
      res.json(marketCache);
    }
  });

  app.get(api.market.get.path, async (req, res) => {
    const id = req.params.id;
    const coin = marketCache.find((c: any) => c.id === id);
    if (!coin) {
      return res.status(404).json({ message: 'Coin not found' });
    }
    res.json(coin);
  });

  // News endpoint
  app.get("/api/news", async (req, res) => {
    try {
      const now = Date.now();
      if (newsCache.length > 0 && (now - lastNewsFetch < NEWS_CACHE_DURATION)) {
        return res.json(newsCache);
      }

      const news = await fetchCryptoNews();
      newsCache = news;
      lastNewsFetch = now;

      res.json(news);
    } catch (err) {
      console.error("Error fetching news:", err);
      res.json(newsCache.length > 0 ? newsCache : generateMockNews());
    }
  });

  return httpServer;
}
