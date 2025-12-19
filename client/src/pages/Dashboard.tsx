import { useMarketData, useTopGainers, useMarketSentiment } from "@/hooks/use-market";
import { CryptoTable } from "@/components/CryptoTable";
import { MarketOverviewCards } from "@/components/MarketOverviewCards";
import { InsightsBar } from "@/components/InsightsBar";
import { Header } from "@/components/Header";
import { AlertCircle } from "lucide-react";
import { motion } from "framer-motion";

export default function Dashboard() {
  const { data: marketData, isLoading, error } = useMarketData();
  const { data: topGainer } = useTopGainers();
  const { sentiment } = useMarketSentiment();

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
      
      <main className="max-w-full px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Market Overview Cards */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <MarketOverviewCards data={marketData || []} isLoading={isLoading} />
        </motion.div>

        {/* Insights Bar */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
        >
          <InsightsBar />
        </motion.div>

        {/* Main Crypto Table Section */}
        <motion.section
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="space-y-4"
        >
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-white">Live Prices</h2>
              <p className="text-sm text-muted-foreground mt-1">Real-time market data updates every 3 seconds</p>
            </div>
            <div className="text-xs text-muted-foreground bg-green-500/10 border border-green-500/20 px-3 py-1.5 rounded-full">
              <span className="inline-block w-2 h-2 bg-green-500 rounded-full mr-2 animate-pulse"></span>
              Live Updates
            </div>
          </div>
          
          <CryptoTable data={marketData || []} isLoading={isLoading} />
        </motion.section>
      </main>
    </div>
  );
}
