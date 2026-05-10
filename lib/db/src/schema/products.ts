import { pgTable, serial, text, numeric, boolean, timestamp, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const trackedProductsTable = pgTable("tracked_products", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull(),
  url: text("url").notNull(),
  title: text("title").notNull(),
  imageUrl: text("image_url"),
  currentPrice: numeric("current_price", { precision: 12, scale: 2 }).notNull().default("0"),
  lowestPrice: numeric("lowest_price", { precision: 12, scale: 2 }).notNull().default("0"),
  highestPrice: numeric("highest_price", { precision: 12, scale: 2 }).notNull().default("0"),
  targetPrice: numeric("target_price", { precision: 12, scale: 2 }),
  currency: text("currency").notNull().default("USD"),
  inStock: boolean("in_stock").notNull().default(true),
  source: text("source"),
  isDemo: boolean("is_demo").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertTrackedProductSchema = createInsertSchema(trackedProductsTable).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertTrackedProduct = z.infer<typeof insertTrackedProductSchema>;
export type TrackedProduct = typeof trackedProductsTable.$inferSelect;
