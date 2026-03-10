import { useMarketData, useTopGainers, useMarketSentiment, type MarketItem } from "@/hooks/use-market";
import { CryptoTable } from "@/components/CryptoTable";
import { MarketOverviewCards } from "@/components/MarketOverviewCards";
import { InsightsBar } from "@/components/InsightsBar";
import { AdvancedInsights } from "@/components/AdvancedInsights";
import { CryptoNews } from "@/components/CryptoNews";
import { Header } from "@/components/Header";
import { AlertCircle } from "lucide-react";
import { motion } from "framer-motion";
import { useState, useMemo } from "react";

export default function Dashboard() {
  const { data: marketData, isLoading, error } = useMarketData();
  const { data: topGainer } = useTopGainers();
  const { sentiment } = useMarketSentiment();

  const [activeTab, setActiveTab] = useState("Top");
  const [currency, setCurrency] = useState("USD");
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState<"price" | "change" | "sentiment" | "market_cap">("price");

  // Filter and sort data based on active tab, search, and sort preference
  const filteredData = useMemo(() => {
    if (!marketData) return [];

    let filtered = [...marketData];

    // Apply search filter
    if (search.trim()) {
      const query = search.toLowerCase();
      filtered = filtered.filter(
        (coin) =>
          coin.name.toLowerCase().includes(query) ||
          coin.symbol.toLowerCase().includes(query)
      );
    }

    // Apply tab-based filters
    switch (activeTab) {
      case "Gainers":
        filtered = filtered.filter((coin) => coin.price_change_percentage_24h > 0);
        break;
      case "Most Active":
        filtered = filtered.sort((a, b) => b.market_cap_usd - a.market_cap_usd).slice(0, 10);
        break;
      case "Trending":
        filtered = filtered.filter((coin) => coin.sentiment === "positive");
        break;
      case "Most Visited":
        // Sort by market cap (proxy for "visited")
        filtered = filtered.sort((a, b) => b.market_cap_usd - a.market_cap_usd);
        break;
      case "Sentiment":
        filtered = filtered.filter((coin) => coin.sentiment !== "neutral");
        break;
      case "Compare":
        filtered = filtered.slice(0, 2); // Show top 2 for comparison
        break;
      default: // "Top"
        break;
    }

    // Apply sorting
    switch (sortBy) {
      case "change":
        filtered.sort((a, b) => b.price_change_percentage_24h - a.price_change_percentage_24h);
        break;
      case "sentiment":
        const sentimentOrder = { positive: 3, neutral: 2, negative: 1 };
        filtered.sort(
          (a, b) => sentimentOrder[b.sentiment] - sentimentOrder[a.sentiment]
        );
        break;
      case "market_cap":
        filtered.sort((a, b) => b.market_cap_usd - a.market_cap_usd);
        break;
      case "price":
      default:
        filtered.sort((a, b) => b.current_price_usd - a.current_price_usd);
        break;
    }

    return filtered;
  }, [marketData, activeTab, search, sortBy]);

  if (error) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="glass-card p-8 rounded-2xl max-w-md w-full text-center">
          <div className="mx-auto w-12 h-12 bg-red-500/20 rounded-full flex items-center justify-center mb-4">
            <AlertCircle className="w-6 h-6 text-red-500" />
          </div>
          <h2 className="text-xl font-bold mb-2">Connection Error</h2>
          <p className="text-muted-foreground mb-6">Failed to load market data. Please check your connection and try again.</p>
          <button 
            onClick={() => window.location.reload()}
            className="px-6 py-2 bg-primary text-primary-foreground rounded-lg font-medium hover:bg-primary/90 transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground font-sans">
      <Header
        activeTab={activeTab}
        onTabChange={setActiveTab}
        currency={currency}
        onCurrencyChange={setCurrency}
        search={search}
        onSearchChange={setSearch}
      />
      
      <main className="max-w-full px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Market Overview Cards */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <MarketOverviewCards data={marketData || []} isLoading={isLoading} currency={currency} />
        </motion.div>

        {/* Insights Bar */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
        >
          <InsightsBar data={filteredData} />
        </motion.div>

        {/* Advanced Insights & News Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Advanced Insights */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.15 }}
            className="lg:col-span-2"
          >
            <AdvancedInsights data={filteredData} />
          </motion.div>

          {/* Live News */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.2 }}
            className="space-y-4"
          >
            <h3 className="text-lg font-semibold text-white flex items-center gap-2">
              <span className="text-xl">📰</span>
              Live Crypto News
            </h3>
            <CryptoNews />
          </motion.div>
        </div>

        {/* Main Crypto Table Section */}
        <motion.section
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="space-y-4"
        >
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <h2 className="text-2xl font-bold text-white">
                {activeTab === "Top" ? "Live Prices" : activeTab}
              </h2>
              <p className="text-sm text-muted-foreground mt-1">
                {filteredData.length} coins • Updates every 3 seconds
              </p>
            </div>
            <div className="flex items-center gap-2">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-sm text-foreground hover:border-white/20 transition-colors cursor-pointer"
              >
                <option value="price">Sort by Price</option>
                <option value="change">Sort by 24h Change</option>
                <option value="sentiment">Sort by Sentiment</option>
                <option value="market_cap">Sort by Market Cap</option>
              </select>
              <div className="text-xs text-muted-foreground bg-green-500/10 border border-green-500/20 px-3 py-1.5 rounded-full">
                <span className="inline-block w-2 h-2 bg-green-500 rounded-full mr-2 animate-pulse"></span>
                Live
              </div>
            </div>
          </div>
          
          <CryptoTable 
            data={filteredData} 
            isLoading={isLoading} 
            currency={currency}
          />
        </motion.section>
      </main>
    </div>
  );
}
