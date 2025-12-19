import { HelpCircle } from "lucide-react";
import { motion } from "framer-motion";
import { MarketItem } from "@/hooks/use-market";
import { useState } from "react";

interface InsightsBarProps {
  data: MarketItem[];
}

export function InsightsBar({ data }: InsightsBarProps) {
  const [selectedInsight, setSelectedInsight] = useState<string | null>(null);

  const getInsights = () => {
    if (!data.length) return [];

    // Calculate metrics
    const avgSentiment = {
      positive: data.filter((c) => c.sentiment === "positive").length,
      neutral: data.filter((c) => c.sentiment === "neutral").length,
      negative: data.filter((c) => c.sentiment === "negative").length,
    };

    const topGainer = data.reduce((prev, current) =>
      current.price_change_percentage_24h > prev.price_change_percentage_24h ? current : prev
    );

    const topLoser = data.reduce((prev, current) =>
      current.price_change_percentage_24h < prev.price_change_percentage_24h ? current : prev
    );

    const avgVolatility = (data.reduce((sum, c) => sum + Math.abs(c.price_change_percentage_24h), 0) / data.length).toFixed(2);

    return [
      {
        icon: "📈",
        text: `Top Gainer: ${topGainer.name} (+${topGainer.price_change_percentage_24h.toFixed(2)}%)`,
        detail: `${topGainer.name} is leading the market with a ${topGainer.price_change_percentage_24h.toFixed(2)}% increase in the last 24 hours.`,
        key: "topGainer",
      },
      {
        icon: "📉",
        text: `Top Loser: ${topLoser.name} (${topLoser.price_change_percentage_24h.toFixed(2)}%)`,
        detail: `${topLoser.name} is the biggest loser with a ${topLoser.price_change_percentage_24h.toFixed(2)}% decrease today.`,
        key: "topLoser",
      },
      {
        icon: "😊",
        text: `Sentiment: ${avgSentiment.positive}P/${avgSentiment.neutral}N/${avgSentiment.negative}Ne`,
        detail: `Market sentiment: ${avgSentiment.positive} positive, ${avgSentiment.neutral} neutral, ${avgSentiment.negative} negative.`,
        key: "sentiment",
      },
      {
        icon: "⚡",
        text: `Avg Volatility: ${avgVolatility}%`,
        detail: `Average 24h volatility across all coins is ${avgVolatility}%, indicating ${parseFloat(avgVolatility) > 2 ? "high" : "moderate"} market volatility.`,
        key: "volatility",
      },
    ];
  };

  const insights = getInsights();

  return (
    <div className="glass-card rounded-xl p-4 border border-white/10">
      <div className="flex items-center gap-3 mb-3">
        <HelpCircle className="w-5 h-5 text-primary" />
        <h3 className="text-sm font-semibold text-white">Market Insights</h3>
      </div>
      <div className="space-y-2">
        <div className="flex gap-2 overflow-x-auto pb-2">
          {insights.map((insight, idx) => (
            <motion.button
              key={idx}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.05 }}
              onClick={() => setSelectedInsight(selectedInsight === insight.key ? null : insight.key)}
              className={`px-3 py-2 rounded-lg text-xs text-white whitespace-nowrap transition-all ${
                selectedInsight === insight.key
                  ? "bg-primary border border-primary text-primary-foreground"
                  : "bg-white/5 border border-white/10 hover:border-primary/50"
              }`}
            >
              <span className="mr-1">{insight.icon}</span>
              {insight.text}
            </motion.button>
          ))}
        </div>
        {selectedInsight && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-3 p-3 rounded-lg bg-white/5 border border-white/10 text-xs text-muted-foreground"
          >
            {insights.find((i) => i.key === selectedInsight)?.detail}
          </motion.div>
        )}
      </div>
    </div>
  );
}
