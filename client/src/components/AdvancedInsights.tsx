import { MarketItem } from "@/hooks/use-market";
import { motion } from "framer-motion";
import { Lightbulb, TrendingUp, AlertCircle, Activity } from "lucide-react";

interface AdvancedInsightsProps {
  data: MarketItem[];
}

export function AdvancedInsights({ data }: AdvancedInsightsProps) {
  if (!data.length) return null;

  // Calculate various insights
  const topGainer = data.reduce((prev, current) =>
    current.price_change_percentage_24h > prev.price_change_percentage_24h ? current : prev
  );

  const topLoser = data.reduce((prev, current) =>
    current.price_change_percentage_24h < prev.price_change_percentage_24h ? current : prev
  );

  const avgVolatility = data.reduce((sum, c) => sum + Math.abs(c.price_change_percentage_24h), 0) / data.length;
  const volatilityLevel = avgVolatility > 3 ? "High" : avgVolatility > 1.5 ? "Moderate" : "Low";

  const sentimentCounts = {
    positive: data.filter((c) => c.sentiment === "positive").length,
    neutral: data.filter((c) => c.sentiment === "neutral").length,
    negative: data.filter((c) => c.sentiment === "negative").length,
  };

  const dominantSentiment = Object.entries(sentimentCounts).reduce((a, b) => a[1] > b[1] ? a : b);

  const totalMarketCap = data.reduce((sum, c) => sum + c.market_cap_usd, 0);
  const marketCapTrend = data.reduce((sum, c) => sum + (c.price_change_percentage_24h * c.market_cap_usd), 0) / totalMarketCap;

  const insights = [
    {
      icon: <TrendingUp className="w-4 h-4" />,
      title: "Best Opportunity",
      value: topGainer.name,
      detail: `+${topGainer.price_change_percentage_24h.toFixed(2)}% in 24h`,
      color: "from-green-500/20 to-emerald-600/20",
      action: "This coin is outperforming the market. Consider monitoring entry points.",
    },
    {
      icon: <AlertCircle className="w-4 h-4" />,
      title: "Market Risk",
      value: topLoser.name,
      detail: `${topLoser.price_change_percentage_24h.toFixed(2)}% in 24h`,
      color: "from-red-500/20 to-rose-600/20",
      action: "This asset is underperforming. Watch for support levels.",
    },
    {
      icon: <Activity className="w-4 h-4" />,
      title: "Volatility",
      value: volatilityLevel,
      detail: `${avgVolatility.toFixed(2)}% average change`,
      color: "from-yellow-500/20 to-orange-600/20",
      action: volatilityLevel === "High" ? "Market is highly volatile. Use proper risk management." : "Market is relatively stable. Good for consistent trading.",
    },
    {
      icon: <Lightbulb className="w-4 h-4" />,
      title: "Market Sentiment",
      value: (dominantSentiment[0] as string).charAt(0).toUpperCase() + (dominantSentiment[0] as string).slice(1),
      detail: `${dominantSentiment[1]} coins showing ${dominantSentiment[0]} sentiment`,
      color: "from-purple-500/20 to-pink-600/20",
      action: "Market is leaning " + (dominantSentiment[0] === "positive" ? "bullish. Expect upside movements." : "bearish. Be cautious with new positions."),
    },
  ];

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-white flex items-center gap-2">
        <Lightbulb className="w-5 h-5 text-primary" />
        Advanced Market Insights
      </h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {insights.map((insight, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.05 }}
            className={`glass-card rounded-xl p-4 bg-gradient-to-br ${insight.color} border border-white/10 hover:border-white/20 transition-colors`}
          >
            <div className="flex items-start justify-between mb-3">
              <div className="p-2 bg-white/10 rounded-lg text-primary">
                {insight.icon}
              </div>
              <span className="text-xs font-medium text-muted-foreground uppercase">
                {insight.title}
              </span>
            </div>

            <div className="mb-3">
              <div className="text-2xl font-bold text-white mb-1">
                {insight.value}
              </div>
              <div className="text-xs text-muted-foreground">
                {insight.detail}
              </div>
            </div>

            <div className="pt-3 border-t border-white/10">
              <p className="text-xs text-muted-foreground leading-relaxed">
                💡 {insight.action}
              </p>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Summary Card */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="glass-card rounded-xl p-4 border border-white/10 bg-gradient-to-br from-blue-500/20 to-cyan-600/20"
      >
        <h4 className="font-semibold text-white mb-2">Market Summary</h4>
        <p className="text-sm text-muted-foreground leading-relaxed">
          The crypto market is currently <span className="text-primary font-semibold">{dominantSentiment[0]}</span> with {sentimentCounts.positive} coins showing positive momentum 
          and {sentimentCounts.negative} coins declining. Market volatility is <span className="text-primary font-semibold">{volatilityLevel}</span>, 
          and the overall market cap trend is <span className={marketCapTrend > 0 ? "text-green-400" : "text-red-400"}>
            {marketCapTrend > 0 ? "upward" : "downward"}
          </span> at <span className="text-primary font-semibold">{marketCapTrend.toFixed(2)}%</span>.
        </p>
      </motion.div>
    </div>
  );
}
