import { useQuery } from "@tanstack/react-query";
import { z } from "zod";

// Define the schema for the market data based on implementation notes
export const marketItemSchema = z.object({
  id: z.string(),
  name: z.string(),
  symbol: z.string(),
  current_price: z.number(),
  price_inr: z.number(),
  price_change_percentage_24h: z.number(),
  market_cap: z.number(),
  sentiment: z.enum(["Positive", "Neutral", "Negative"]),
  sentiment_score: z.number().optional(), // 0-100
});

export type MarketItem = z.infer<typeof marketItemSchema>;

export const marketResponseSchema = z.array(marketItemSchema);

export function useMarketData() {
  return useQuery({
    queryKey: ["/api/market"],
    queryFn: async () => {
      // In a real app, this would fetch from the backend which proxies CoinGecko + adds sentiment
      // For now, we simulate the fetch to match the provided requirements
      const res = await fetch("/api/market");
      if (!res.ok) {
        throw new Error("Failed to fetch market data");
      }
      return marketResponseSchema.parse(await res.json());
    },
    refetchInterval: 30000, // 30 seconds polling
    staleTime: 10000,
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
