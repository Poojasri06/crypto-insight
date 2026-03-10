import { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

interface MetricCardProps {
  title: string;
  value: string | ReactNode;
  trend?: "up" | "down" | "neutral";
  trendValue?: string;
  icon?: ReactNode;
  className?: string;
  delay?: number;
}

export function MetricCard({ title, value, trend, trendValue, icon, className, delay = 0 }: MetricCardProps) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
      className={cn(
        "glass-card rounded-2xl p-6 relative overflow-hidden group hover:border-white/10 transition-colors",
        className
      )}
    >
      <div className="flex justify-between items-start mb-4">
        <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">{title}</h3>
        {icon && (
          <div className="p-2 bg-primary/10 rounded-lg text-primary group-hover:bg-primary/20 transition-colors">
            {icon}
          </div>
        )}
      </div>
      
      <div className="space-y-1">
        <div className="text-2xl font-bold font-mono tracking-tight text-foreground">
          {value}
        </div>
        
        {trendValue && (
          <div className={cn(
            "flex items-center text-xs font-medium mt-2",
            trend === "up" ? "text-green-500" : 
            trend === "down" ? "text-red-500" : "text-muted-foreground"
          )}>
            {trend === "up" && "↑ "}
            {trend === "down" && "↓ "}
            {trendValue}
            <span className="text-muted-foreground ml-1 font-normal">vs last 24h</span>
          </div>
        )}
      </div>
      
      {/* Decorative gradient blob */}
      <div className="absolute -bottom-4 -right-4 w-24 h-24 bg-primary/5 rounded-full blur-2xl group-hover:bg-primary/10 transition-colors pointer-events-none" />
    </motion.div>
  );
}
