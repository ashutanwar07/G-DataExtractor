import { useQuery, useInfiniteQuery } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { z } from "zod";

// We need to define the response types locally if we can't import the inferred type easily,
// but since we have the schema, let's trust the Zod parsing.

export function useSearchPlaces(query: string) {
  return useInfiniteQuery({
    queryKey: [api.places.search.path, query],
    queryFn: async ({ pageParam }) => {
      // Build URL with query params
      const url = `${api.places.search.path}?query=${encodeURIComponent(query)}${
        pageParam ? `&pagetoken=${encodeURIComponent(pageParam)}` : ""
      }`;
      
      const res = await fetch(url);
      if (!res.ok) {
        const error = await res.json().catch(() => ({}));
        throw new Error(error.message || "Failed to fetch places");
      }
      
      const data = await res.json();
      return api.places.search.responses[200].parse(data);
    },
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) => lastPage.nextPageToken,
    enabled: !!query, // Only run if query exists
    retry: 1,
    refetchOnWindowFocus: false,
  });
}

export function useExportPlaces() {
  const downloadExcel = (searchId: number) => {
    const url = buildUrl(api.places.export.path, { searchId });
    window.open(url, "_blank");
  };

  return { downloadExcel };
}
