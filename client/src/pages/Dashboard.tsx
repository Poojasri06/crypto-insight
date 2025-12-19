import { useMarketData, useTopGainers, useMarketSentiment } from "@/hooks/use-market";
import { CryptoTable } from "@/components/CryptoTable";
import { MetricCard } from "@/components/MetricCard";
import { Header } from "@/components/Header";
import { TrendingUp, BarChart3, Globe, AlertCircle } from "lucide-react";
import { motion } from "framer-motion";

export default function Dashboard() {
  const { data: marketData, isLoading, error } = useMarketData();
  const { data: topGainer } = useTopGainers();
  const { sentiment } = useMarketSentiment();

  // Loading state placeholder if needed, though individual components handle their own loading often.
  // We'll let the skeleton loaders in components do the work for a better UX.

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
      <Header />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Intro Section */}
        <div className="space-y-2">
          <motion.h1 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="text-3xl font-bold tracking-tight text-white"
          >
            Market Overview
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="text-muted-foreground"
          >
            Real-time cryptocurrency insights and sentiment analysis.
          </motion.p>
        </div>

        {/* Metrics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <MetricCard
            title="Market Sentiment"
            value={sentiment.charAt(0).toUpperCase() + sentiment.slice(1)}
            icon={<BarChart3 className="w-5 h-5" />}
            trend="neutral"
            trendValue="Stable"
            delay={0.1}
            className={
              sentiment === "positive" ? "border-green-500/20 bg-green-500/5" :
              sentiment === "negative" ? "border-red-500/20 bg-red-500/5" : undefined
            }
          />
          
          <MetricCard
            title="Top Gainer (24h)"
            value={topGainer ? topGainer.name : "—"}
            trendValue={topGainer ? `${topGainer.price_change_percentage_24h.toFixed(2)}%` : "—"}
            trend={topGainer && topGainer.price_change_percentage_24h > 0 ? "up" : "down"}
            icon={<TrendingUp className="w-5 h-5" />}
            delay={0.2}
          />
          
          <MetricCard
            title="Active Assets"
            value={marketData ? marketData.length : 0}
            trend="up"
            trendValue="Updated just now"
            icon={<Globe className="w-5 h-5" />}
            delay={0.3}
          />
        </div>

        {/* Main Table */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-white">Live Prices</h2>
            <div className="text-xs text-muted-foreground">
              Auto-refreshing every 30s
            </div>
          </div>
          
          <CryptoTable data={marketData || []} isLoading={isLoading} />
        </section>
      </main>
    </div>
  );
}
