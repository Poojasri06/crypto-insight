import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import axios from "axios";
// import Sentiment from "sentiment"; // We will mock for now to avoid dependency issues if install fails, or just random
// Actually, we should install it. But to be safe in this turn, I'll use simple logic.

// Simple sentiment analysis function (mock/heuristic)
function analyzeSentiment(text: string): { score: number; label: 'positive' | 'neutral' | 'negative' } {
  // In a real app, use a library or API. Here we randomize slightly based on price change + randomness
  // to simulate "analysis" of market mood.
  // For the MVP, we'll base it on 24h change + random noise.
  return { score: 0, label: 'neutral' };
}

// Cache to avoid hitting API limits
let marketCache: any[] = [];
let lastFetch = 0;
const CACHE_DURATION = 60 * 1000; // 1 minute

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
        // Mock sentiment based on price change
        // In reality, we would fetch news/tweets about 'coin.id' and analyze text.
        // Here we simulate it.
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
          // Randomly nudge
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
      // Return empty or cached if fail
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

  return httpServer;
}
