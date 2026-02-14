import { db } from "./db";
import { searchResults, type InsertSearchResult, type SearchResult } from "@shared/schema";
import { eq } from "drizzle-orm";

export interface IStorage {
  createSearchResult(search: InsertSearchResult): Promise<SearchResult>;
  getSearchResult(id: number): Promise<SearchResult | undefined>;
}

export class DatabaseStorage implements IStorage {
  async createSearchResult(search: InsertSearchResult): Promise<SearchResult> {
    const [result] = await db.insert(searchResults).values(search).returning();
    return result;
  }

  async getSearchResult(id: number): Promise<SearchResult | undefined> {
    const [result] = await db.select().from(searchResults).where(eq(searchResults.id, id));
    return result;
  }
}

export const storage = new DatabaseStorage();
