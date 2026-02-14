import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { searchPlaces } from "./lib/google-maps";
import { api } from "@shared/routes";
import { z } from "zod";
import * as XLSX from "xlsx";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  app.get(api.places.search.path, async (req, res) => {
    try {
      const { query, pagetoken } = api.places.search.input.parse(req.query);
      
      const { results, nextPageToken } = await searchPlaces(query, pagetoken);

      // Cache the results in DB so we can export them later without re-fetching
      // Note: We create a new search record for each search request to handle unique exports
      const searchRecord = await storage.createSearchResult({
        query,
        results: results,
        createdAt: new Date().toISOString(),
      });

      res.json({
        searchId: searchRecord.id,
        results,
        nextPageToken
      });

    } catch (error: any) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid query parameters" });
      } else {
        res.status(500).json({ message: error.message || "Internal Server Error" });
      }
    }
  });

  app.get(api.places.export.path, async (req, res) => {
    try {
      const searchId = parseInt(req.params.searchId);
      const searchRecord = await storage.getSearchResult(searchId);

      if (!searchRecord) {
        return res.status(404).json({ message: "Search results not found or expired" });
      }

      const places = searchRecord.results as any[]; // Type assertion for the JSONB data

      // Flatten data for Excel
      const excelData = places.map(place => ({
        Name: place.name,
        Address: place.formatted_address,
        "Phone Number": place.formatted_phone_number || "N/A",
        Website: place.website || "N/A",
        Rating: place.rating || "N/A",
        "Review Count": place.user_ratings_total || 0,
        Status: place.business_status,
        Types: (place.types || []).join(", "),
        "Price Level": place.price_level ? "$".repeat(place.price_level) : "N/A",
        "Open Now": place.opening_hours?.open_now ? "Yes" : "No",
      }));

      // Create Workbook
      const wb = XLSX.utils.book_new();
      const ws = XLSX.utils.json_to_sheet(excelData);

      // Auto-width columns
      const colWidths = Object.keys(excelData[0] || {}).map(key => ({ wch: 20 }));
      ws['!cols'] = colWidths;

      XLSX.utils.book_append_sheet(wb, ws, "Places");

      // Generate Buffer
      const buffer = XLSX.write(wb, { type: "buffer", bookType: "xlsx" });

      // Send Response
      res.setHeader("Content-Disposition", `attachment; filename="places_export_${searchId}.xlsx"`);
      res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
      res.send(buffer);

    } catch (error: any) {
      console.error("Export error:", error);
      res.status(500).json({ message: "Failed to generate Excel file" });
    }
  });

  return httpServer;
}
