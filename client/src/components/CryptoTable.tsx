import { MarketItem } from "@/hooks/use-market";
import { cn } from "@/lib/utils";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";

interface CryptoTableProps {
  data: MarketItem[];
  isLoading: boolean;
  currency: string;
}

export function CryptoTable({ data, isLoading, currency }: CryptoTableProps) {
  if (isLoading) {
    return (
      <div className="space-y-4">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="h-16 w-full bg-card/30 animate-pulse rounded-xl" />
        ))}
      </div>
    );
  }

  if (!data || data.length === 0) {
    return (
      <div className="glass-card rounded-2xl p-8 border border-white/5 text-center">
        <p className="text-muted-foreground">No coins found matching your criteria.</p>
      </div>
    );
  }

  const formatPrice = (priceUsd: number, priceInr: number) => {
    if (currency === "INR") {
      return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(priceInr);
    }
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2 }).format(priceUsd);
  };

  const formatMarketCap = (capUsd: number) => {
    if (currency === "INR") {
      return `₹${(capUsd * 83 / 1e9).toFixed(2)}B`;
    }
    return `$${(capUsd / 1e9).toFixed(2)}B`;
  };

  return (
    <div className="w-full overflow-hidden rounded-2xl glass-card border border-white/5">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-white/5 bg-white/[0.02]">
              <th className="p-4 pl-6 text-xs font-medium text-muted-foreground uppercase tracking-wider">Rank</th>
              <th className="p-4 text-xs font-medium text-muted-foreground uppercase tracking-wider">Asset</th>
              <th className="p-4 text-xs font-medium text-muted-foreground uppercase tracking-wider text-right">
                Price ({currency})
              </th>
              <th className="p-4 text-xs font-medium text-muted-foreground uppercase tracking-wider text-right">1h %</th>
              <th className="p-4 text-xs font-medium text-muted-foreground uppercase tracking-wider text-right">24h %</th>
              <th className="p-4 text-xs font-medium text-muted-foreground uppercase tracking-wider text-right hidden md:table-cell">Market Cap</th>
              <th className="p-4 text-xs font-medium text-muted-foreground uppercase tracking-wider text-right hidden lg:table-cell">Volume (24h)</th>
              <th className="p-4 pr-6 text-xs font-medium text-muted-foreground uppercase tracking-wider text-right">Sentiment</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {data.map((item, index) => (
              <motion.tr 
                key={item.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: index * 0.05 }}
                className="group hover:bg-white/[0.02] transition-colors"
              >
                <td className="p-4 pl-6 text-sm font-medium text-muted-foreground">
                  {index + 1}
                </td>
                <td className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-xs border border-primary/20">
                      {item.symbol.substring(0, 1).toUpperCase()}
                    </div>
                    <div>
                      <div className="font-medium text-foreground text-sm">{item.name}</div>
                      <div className="text-xs text-muted-foreground uppercase">{item.symbol}</div>
                    </div>
                  </div>
                </td>
                <td className="p-4 text-right font-mono text-sm font-bold text-foreground">
                  {formatPrice(item.current_price_usd, item.current_price_inr)}
                </td>
                <td className="p-4 text-right text-sm text-muted-foreground">
                  <span className="text-gray-400">-</span>
                </td>
                <td className="p-4 text-right">
                  <div className={cn(
                    "inline-flex items-center gap-1 text-sm font-medium px-2.5 py-1 rounded-full",
                    item.price_change_percentage_24h > 0 ? "text-green-400 bg-green-400/10" : 
                    item.price_change_percentage_24h < 0 ? "text-red-400 bg-red-400/10" : "text-gray-400 bg-gray-400/10"
                  )}>
                    {item.price_change_percentage_24h > 0 ? <TrendingUp className="w-3 h-3" /> : 
                     item.price_change_percentage_24h < 0 ? <TrendingDown className="w-3 h-3" /> : <Minus className="w-3 h-3" />}
                    {Math.abs(item.price_change_percentage_24h).toFixed(2)}%
                  </div>
                </td>
                <td className="p-4 text-right font-mono text-sm text-muted-foreground hidden md:table-cell">
                  {formatMarketCap(item.market_cap_usd)}
                </td>
                <td className="p-4 text-right font-mono text-sm text-muted-foreground hidden lg:table-cell">
                  ${(item.market_cap_usd / 1e9).toFixed(2)}B
                </td>
                <td className="p-4 pr-6 text-right">
                  <Badge 
                    variant="outline" 
                    className={cn(
                      "border-0 font-normal",
                      item.sentiment === "positive" ? "bg-green-500/20 text-green-400 hover:bg-green-500/30" :
                      item.sentiment === "negative" ? "bg-red-500/20 text-red-400 hover:bg-red-500/30" :
                      "bg-gray-500/20 text-gray-400 hover:bg-gray-500/30"
                    )}
                  >
                    {item.sentiment.charAt(0).toUpperCase() + item.sentiment.slice(1)}
                  </Badge>
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
