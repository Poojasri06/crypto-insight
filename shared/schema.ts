import { pgTable, text, serial, integer, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).omit({ id: true });

export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;

// Types for API responses (not stored in DB, but shared types)
export const CryptoDataSchema = z.object({
  id: z.string(),
  symbol: z.string(),
  name: z.string(),
  image: z.string().optional(),
  current_price_usd: z.number(),
  current_price_inr: z.number(),
  market_cap_usd: z.number(),
  price_change_percentage_24h: z.number(),
  sentiment: z.enum(['positive', 'neutral', 'negative']),
  sentiment_score: z.number(),
  last_updated: z.string(),
});

export type CryptoData = z.infer<typeof CryptoDataSchema>;
