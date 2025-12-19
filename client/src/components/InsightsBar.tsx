import { HelpCircle } from "lucide-react";
import { motion } from "framer-motion";

const insights = [
  { icon: "🔍", text: "Why did Bitcoin move today?" },
  { icon: "💬", text: "Which coins have high sentiment activity?" },
  { icon: "📊", text: "Which assets show high volatility?" },
  { icon: "😊", text: "What is the overall market mood?" },
];

export function InsightsBar() {
  return (
    <div className="glass-card rounded-xl p-4 border border-white/10">
      <div className="flex items-center gap-3 mb-3">
        <HelpCircle className="w-5 h-5 text-primary" />
        <h3 className="text-sm font-semibold text-white">Market Insights</h3>
      </div>
      <div className="flex gap-2 overflow-x-auto pb-2">
        {insights.map((insight, idx) => (
          <motion.button
            key={idx}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: idx * 0.05 }}
            className="px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-xs text-muted-foreground hover:text-foreground hover:border-primary/50 transition-colors whitespace-nowrap"
          >
            <span className="mr-1">{insight.icon}</span>
            {insight.text}
          </motion.button>
        ))}
      </div>
    </div>
  );
}
