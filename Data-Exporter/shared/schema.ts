import { pgTable, text, serial, integer, jsonb, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// We'll use a table to cache search results so we can export them without re-fetching
export const searchResults = pgTable("search_results", {
  id: serial("id").primaryKey(),
  query: text("query").notNull(),
  results: jsonb("results").notNull(), // Store the array of places
  createdAt: text("created_at").notNull(), // ISO string
});

export const insertSearchResultSchema = createInsertSchema(searchResults).omit({ 
  id: true 
});

export type SearchResult = typeof searchResults.$inferSelect;
export type InsertSearchResult = z.infer<typeof insertSearchResultSchema>;

// Define the Place type explicitly for frontend/backend consistency
export const placeSchema = z.object({
  place_id: z.string(),
  name: z.string(),
  formatted_address: z.string().optional(),
  rating: z.number().optional(),
  user_ratings_total: z.number().optional(),
  business_status: z.string().optional(),
  types: z.array(z.string()).optional(),
  price_level: z.number().optional(),
  // Details
  formatted_phone_number: z.string().optional(),
  website: z.string().optional(),
  opening_hours: z.object({
    weekday_text: z.array(z.string()).optional(),
    open_now: z.boolean().optional(),
  }).optional(),
});

export type Place = z.infer<typeof placeSchema>;

export const searchResponseSchema = z.object({
  searchId: z.number(),
  results: z.array(placeSchema),
  nextPageToken: z.string().optional(),
});

export type SearchResponse = z.infer<typeof searchResponseSchema>;
