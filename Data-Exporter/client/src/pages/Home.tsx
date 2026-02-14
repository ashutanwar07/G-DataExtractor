import { useState } from "react";
import { useSearchPlaces, useExportPlaces } from "@/hooks/use-places";
import { PlaceTable } from "@/components/PlaceTable";
import { Search, Download, Loader2, MapPin } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

export default function Home() {
  const [inputValue, setInputValue] = useState("");
  const [query, setQuery] = useState("");
  const { toast } = useToast();

  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetching,
    isFetchingNextPage,
    isLoading,
    error
  } = useSearchPlaces(query);

  const { downloadExcel } = useExportPlaces();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim()) {
      toast({
        title: "Please enter a search term",
        description: "Example: 'Restaurants in New York'",
        variant: "destructive",
      });
      return;
    }
    setQuery(inputValue);
  };

  // Flatten pages into a single array of places
  const allPlaces = data?.pages.flatMap((page) => page.results) || [];
  const searchId = data?.pages[0]?.searchId;

  return (
    <div className="min-h-screen bg-slate-50/50">
      {/* Header / Hero Section */}
      <div className="bg-white border-b border-border shadow-sm sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex items-center gap-3">
              <div className="bg-primary rounded-xl p-2.5 shadow-lg shadow-primary/25">
                <MapPin className="w-6 h-6 text-white" />
              </div>
              <h1 className="text-2xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-gray-900 to-gray-600">
                LeadFinder
              </h1>
            </div>

            <form onSubmit={handleSearch} className="flex-1 max-w-xl w-full relative group">
              <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
              </div>
              <Input
                type="text"
                placeholder="Search businesses (e.g., 'Pizza in Chicago')"
                className="pl-10 pr-24 h-12 rounded-full border-border bg-slate-50 focus:bg-white focus:ring-4 focus:ring-primary/10 transition-all text-base"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
              />
              <div className="absolute right-1.5 top-1.5">
                <Button 
                  type="submit" 
                  size="sm"
                  disabled={isFetching && !isFetchingNextPage}
                  className="rounded-full px-4 h-9 font-semibold shadow-md shadow-primary/20 hover:shadow-lg hover:shadow-primary/25 transition-all"
                >
                  {isFetching && !isFetchingNextPage ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    "Search"
                  )}
                </Button>
              </div>
            </form>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
        {error ? (
          <div className="text-center py-12">
            <div className="bg-destructive/10 text-destructive w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4">
              <Search className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-semibold text-foreground">Error loading results</h3>
            <p className="text-muted-foreground mt-1">{(error as Error).message}</p>
          </div>
        ) : !query && !isLoading ? (
          <div className="text-center py-20 animate-fade-in-up">
            <h2 className="text-3xl md:text-4xl font-extrabold text-foreground mb-4">
              Find leads in seconds.
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-8">
              Search for businesses, view details, and export directly to Excel. 
              Powered by Google Maps Data.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              {["Restaurants in NYC", "Plumbers in London", "Gyms in Toronto"].map(term => (
                <button
                  key={term}
                  onClick={() => {
                    setInputValue(term);
                    setQuery(term);
                  }}
                  className="px-4 py-2 bg-white rounded-full border border-border text-sm font-medium text-muted-foreground hover:border-primary hover:text-primary hover:shadow-md transition-all"
                >
                  {term}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <h2 className="text-xl font-bold text-foreground">
                  Results for "{query}"
                </h2>
                <p className="text-sm text-muted-foreground">
                  Found {allPlaces.length} businesses
                </p>
              </div>

              {allPlaces.length > 0 && searchId && (
                <Button
                  onClick={() => downloadExcel(searchId)}
                  variant="outline"
                  className="gap-2 border-green-200 bg-green-50 text-green-700 hover:bg-green-100 hover:text-green-800 hover:border-green-300 transition-all"
                >
                  <Download className="w-4 h-4" />
                  Download Excel
                </Button>
              )}
            </div>

            <PlaceTable places={allPlaces} loading={isLoading} />

            {hasNextPage && (
              <div className="flex justify-center pt-8">
                <Button
                  onClick={() => fetchNextPage()}
                  disabled={isFetchingNextPage}
                  variant="secondary"
                  size="lg"
                  className="min-w-[200px] font-semibold"
                >
                  {isFetchingNextPage ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin mr-2" />
                      Loading more...
                    </>
                  ) : (
                    "Load More Results"
                  )}
                </Button>
              </div>
            )}
            
            {!hasNextPage && allPlaces.length > 0 && (
              <p className="text-center text-muted-foreground text-sm pt-8 pb-4">
                All results loaded.
              </p>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
