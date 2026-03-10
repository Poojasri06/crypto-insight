import { useQuery } from "@tanstack/react-query";
import { z } from "zod";
import { offlineManager } from "@/lib/offline";
import { useState, useEffect } from "react";

// Define the schema for the market data based on implementation notes
export const marketItemSchema = z.object({
  id: z.string(),
  name: z.string(),
  symbol: z.string(),
  image: z.string().optional(),
  current_price_usd: z.number(),
  current_price_inr: z.number(),
  price_change_percentage_24h: z.number(),
  market_cap_usd: z.number(),
  sentiment: z.enum(["positive", "neutral", "negative"]),
  sentiment_score: z.number(),
  last_updated: z.string(),
});

export type MarketItem = z.infer<typeof marketItemSchema>;

export const marketResponseSchema = z.array(marketItemSchema);

export function useMarketData() {
  const [isOnline, setIsOnline] = useState(() => offlineManager.getIsOnline());

  useEffect(() => {
    const unsubscribe = offlineManager.subscribe(setIsOnline);
    return unsubscribe;
  }, []);

  return useQuery({
    queryKey: ["/api/market"],
    queryFn: async () => {
      try {
        // In a real app, this would fetch from the backend which proxies CoinGecko + adds sentiment
        // For now, we simulate the fetch to match the provided requirements
        const res = await fetch("/api/market");
        if (!res.ok) {
          throw new Error("Failed to fetch market data");
        }
        const data = marketResponseSchema.parse(await res.json());
        
        // Cache the data for offline use
        offlineManager.cacheData("marketData", data, 3600000); // 1 hour TTL
        offlineManager.setLastSyncTime(Date.now());
        
        return data;
      } catch (error) {
        // Try to get cached data if network fails
        const cachedData = offlineManager.getCachedData("marketData");
        if (cachedData) {
          console.log("Using cached market data due to network error");
          return cachedData;
        }
        throw error;
      }
    },
    refetchInterval: isOnline ? 3000 : undefined, // Only refetch when online
    staleTime: 1000,
    retry: isOnline ? 3 : 1, // Fewer retries when offline
  });
}

// Derived hooks for specific views
export function useTopGainers() {
  const { data, ...rest } = useMarketData();
  const topGainer = data ? [...data].sort((a, b) => b.price_change_percentage_24h - a.price_change_percentage_24h)[0] : null;
  return { data: topGainer, ...rest };
}

export function useMarketSentiment() {
  const { data, ...rest } = useMarketData();
  
  const sentimentCounts = data?.reduce((acc, item) => {
    acc[item.sentiment] = (acc[item.sentiment] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  let dominantSentiment = "Neutral";
  let maxCount = 0;

  if (sentimentCounts) {
    Object.entries(sentimentCounts).forEach(([sentiment, count]) => {
      if (count > maxCount) {
        maxCount = count;
        dominantSentiment = sentiment;
      }
    });
  }

  return { sentiment: dominantSentiment, ...rest };
}
