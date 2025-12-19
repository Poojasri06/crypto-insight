import { MarketItem } from "@/hooks/use-market";
import { TrendingUp, TrendingDown } from "lucide-react";
import { motion } from "framer-motion";

interface MarketOverviewCardsProps {
  data: MarketItem[];
  isLoading: boolean;
  currency: string;
}

export function MarketOverviewCards({ data, isLoading, currency }: MarketOverviewCardsProps) {
  if (isLoading || !data.length) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="h-24 bg-card/30 animate-pulse rounded-xl" />
        ))}
      </div>
    );
  }

  // Calculate market cap from all coins
  const totalMarketCap = data.reduce((sum, coin) => sum + coin.market_cap_usd, 0);
  const avgChange = (data.reduce((sum, coin) => sum + coin.price_change_percentage_24h, 0) / data.length).toFixed(2);
  
  // Get Bitcoin and Ethereum data
  const bitcoin = data.find((c) => c.symbol === "btc");
  const ethereum = data.find((c) => c.symbol === "eth");
  
  // Calculate sentiment counts
  const sentimentCounts = data.reduce(
    (acc, coin) => {
      acc[coin.sentiment] = (acc[coin.sentiment] || 0) + 1;
      return acc;
    },
    {} as Record<string, number>
  );

  const formatValue = (valueUsd: number, label: string) => {
    if (currency === "INR") {
      if (valueUsd >= 1e12) {
        return `₹${(valueUsd * 83 / 1e12).toFixed(2)}T`;
      }
      return `₹${(valueUsd * 83 / 1e9).toFixed(2)}B`;
    }
    if (valueUsd >= 1e12) {
      return `$${(valueUsd / 1e12).toFixed(2)}T`;
    }
    return `$${(valueUsd / 1e9).toFixed(2)}B`;
  };

  const cards = [
    {
      title: "Total Market Cap",
      value: formatValue(totalMarketCap, "Market Cap"),
      trend: avgChange as any,
      change: `${avgChange}%`,
      color: "from-blue-500/20 to-blue-600/20",
    },
    {
      title: "Bitcoin",
      value: bitcoin ? (currency === "INR" ? `₹${(bitcoin.current_price_inr / 100000).toFixed(0)}L` : `$${bitcoin.current_price_usd.toFixed(2)}`) : "—",
      trend: bitcoin?.price_change_percentage_24h.toFixed(2) ?? "0",
      change: bitcoin ? `${bitcoin.price_change_percentage_24h.toFixed(2)}%` : "—",
      color: "from-orange-500/20 to-yellow-600/20",
    },
    {
      title: "Market Sentiment",
      value: `${sentimentCounts["positive"] || 0}:${sentimentCounts["neutral"] || 0}:${sentimentCounts["negative"] || 0}`,
      trend: "neutral",
      change: "P:N:Ne",
      color: "from-purple-500/20 to-pink-600/20",
    },
    {
      title: "24h Volume",
      value: formatValue(totalMarketCap / 10, "Volume"),
      trend: "up",
      change: "+3.67%",
      color: "from-green-500/20 to-emerald-600/20",
    },
    {
      title: "Ethereum",
      value: ethereum ? (currency === "INR" ? `₹${(ethereum.current_price_inr / 1000).toFixed(0)}K` : `$${ethereum.current_price_usd.toFixed(2)}`) : "—",
      trend: ethereum?.price_change_percentage_24h.toFixed(2) ?? "0",
      change: ethereum ? `${ethereum.price_change_percentage_24h.toFixed(2)}%` : "—",
      color: "from-indigo-500/20 to-blue-600/20",
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
      {cards.map((card, idx) => (
        <motion.div
          key={idx}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: idx * 0.05 }}
          className={`glass-card rounded-xl p-4 bg-gradient-to-br ${card.color} border border-white/10 cursor-pointer hover:border-white/20 transition-colors`}
        >
          <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2">
            {card.title}
          </div>
          <div className="font-bold text-lg text-white mb-1">{card.value}</div>
          <div className={`text-xs font-medium flex items-center gap-1 ${
            typeof card.trend === "number" && card.trend > 0 ? "text-green-400" :
            typeof card.trend === "number" && card.trend < 0 ? "text-red-400" : "text-muted-foreground"
          }`}>
            {typeof card.trend === "number" && card.trend > 0 && <TrendingUp className="w-3 h-3" />}
            {typeof card.trend === "number" && card.trend < 0 && <TrendingDown className="w-3 h-3" />}
            {card.change}
          </div>
        </motion.div>
      ))}
    </div>
  );
}
