import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Newspaper, TrendingUp, TrendingDown, Minus } from "lucide-react";
import { cn } from "@/lib/utils";

interface NewsArticle {
  title: string;
  description: string;
  url: string;
  source: string;
  pubDate: string;
  sentiment: "positive" | "negative" | "neutral";
}

export function CryptoNews() {
  const { data: news, isLoading } = useQuery({
    queryKey: ["/api/news"],
    queryFn: async () => {
      const res = await fetch("/api/news");
      if (!res.ok) throw new Error("Failed to fetch news");
      return (await res.json()) as NewsArticle[];
    },
    refetchInterval: 5 * 60 * 1000, // 5 minutes
  });

  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString);
      const now = new Date();
      const diffMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));

      if (diffMinutes < 60) return `${diffMinutes}m ago`;
      if (diffMinutes < 1440) return `${Math.floor(diffMinutes / 60)}h ago`;
      return `${Math.floor(diffMinutes / 1440)}d ago`;
    } catch {
      return "Recently";
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-3">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="h-24 bg-card/30 animate-pulse rounded-xl" />
        ))}
      </div>
    );
  }

  if (!news || news.length === 0) {
    return (
      <div className="glass-card rounded-xl p-6 border border-white/10 text-center">
        <p className="text-muted-foreground">No recent news available</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {news.slice(0, 5).map((article, idx) => (
        <motion.a
          key={idx}
          href={article.url}
          target="_blank"
          rel="noopener noreferrer"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: idx * 0.05 }}
          className="glass-card rounded-xl p-4 border border-white/10 hover:border-primary/50 transition-all cursor-pointer block"
        >
          <div className="flex gap-3 items-start">
            <div className={cn(
              "flex-shrink-0 p-2 rounded-lg",
              article.sentiment === "positive" ? "bg-green-500/20" :
              article.sentiment === "negative" ? "bg-red-500/20" : "bg-gray-500/20"
            )}>
              {article.sentiment === "positive" ? (
                <TrendingUp className="w-4 h-4 text-green-400" />
              ) : article.sentiment === "negative" ? (
                <TrendingDown className="w-4 h-4 text-red-400" />
              ) : (
                <Minus className="w-4 h-4 text-gray-400" />
              )}
            </div>
            
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-2 mb-1">
                <h4 className="font-semibold text-sm text-white line-clamp-2">
                  {article.title}
                </h4>
              </div>
              
              <p className="text-xs text-muted-foreground line-clamp-2 mb-2">
                {article.description}
              </p>
              
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <span className="px-2 py-1 rounded bg-white/5 text-primary">
                  {article.source}
                </span>
                <span>{formatDate(article.pubDate)}</span>
              </div>
            </div>
          </div>
        </motion.a>
      ))}
    </div>
  );
}
