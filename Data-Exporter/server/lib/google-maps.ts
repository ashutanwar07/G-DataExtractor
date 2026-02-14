import axios from "axios";
import { type Place } from "@shared/schema";

const GOOGLE_API_KEY = process.env.GOOGLE_API_KEY;
const BASE_URL = "https://maps.googleapis.com/maps/api/place";

if (!GOOGLE_API_KEY) {
  console.warn("WARNING: GOOGLE_API_KEY is not set. Google Places API calls will fail.");
}

export async function searchPlaces(query: string, pageToken?: string): Promise<{ results: Place[], nextPageToken?: string }> {
  if (!GOOGLE_API_KEY) throw new Error("Google API Key is missing");

  try {
    // 1. Text Search
    const searchParams: any = {
      query,
      key: GOOGLE_API_KEY,
    };
    if (pageToken) {
      searchParams.pagetoken = pageToken;
    }

    const searchRes = await axios.get(`${BASE_URL}/textsearch/json`, { params: searchParams });
    
    if (searchRes.data.status !== "OK" && searchRes.data.status !== "ZERO_RESULTS") {
      throw new Error(`Google API Error: ${searchRes.data.status} - ${searchRes.data.error_message || ''}`);
    }

    const rawResults = searchRes.data.results || [];
    const nextPageToken = searchRes.data.next_page_token;

    // 2. Fetch Details for each place (Phone, Website, Opening Hours)
    // Note: This can be expensive on quota (1 search + N details).
    // We will fetch details in parallel.
    const resultsWithDetails = await Promise.all(
      rawResults.map(async (place: any) => {
        try {
          const detailsRes = await axios.get(`${BASE_URL}/details/json`, {
            params: {
              place_id: place.place_id,
              fields: "formatted_phone_number,website,opening_hours",
              key: GOOGLE_API_KEY,
            },
          });

          const details = detailsRes.data.result || {};
          
          return {
            place_id: place.place_id,
            name: place.name,
            formatted_address: place.formatted_address,
            rating: place.rating,
            user_ratings_total: place.user_ratings_total,
            business_status: place.business_status,
            types: place.types,
            price_level: place.price_level,
            formatted_phone_number: details.formatted_phone_number,
            website: details.website,
            opening_hours: {
              weekday_text: details.opening_hours?.weekday_text,
              open_now: details.opening_hours?.open_now,
            },
          };
        } catch (error) {
          console.error(`Failed to fetch details for place ${place.place_id}:`, error);
          // Return basic info if details fail
          return {
            place_id: place.place_id,
            name: place.name,
            formatted_address: place.formatted_address,
            rating: place.rating,
            user_ratings_total: place.user_ratings_total,
            business_status: place.business_status,
            types: place.types,
            price_level: place.price_level,
          };
        }
      })
    );

    return { results: resultsWithDetails, nextPageToken };

  } catch (error: any) {
    console.error("Google Places API error:", error.response?.data || error.message);
    throw new Error("Failed to fetch places data");
  }
}
