import { Place } from "@shared/schema";
import { 
  MapPin, 
  Star, 
  Phone, 
  Globe, 
  Clock, 
  DollarSign, 
  Store
} from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface PlaceTableProps {
  places: Place[];
  loading?: boolean;
}

export function PlaceTable({ places, loading }: PlaceTableProps) {
  if (loading && places.length === 0) {
    return (
      <div className="w-full space-y-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="bg-card h-24 rounded-xl animate-pulse bg-slate-200/50" />
        ))}
      </div>
    );
  }

  if (places.length === 0) {
    return (
      <div className="text-center py-20 bg-card/50 rounded-2xl border border-dashed border-border/60">
        <div className="bg-muted w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
          <Store className="w-8 h-8 text-muted-foreground" />
        </div>
        <h3 className="text-xl font-semibold text-foreground">No places found</h3>
        <p className="text-muted-foreground mt-2">Try adjusting your search terms</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4">
      {places.map((place, index) => (
        <div 
          key={place.place_id}
          className="group bg-card hover:bg-white rounded-xl p-5 border border-border/50 hover:border-primary/20 shadow-sm hover:shadow-lg hover:shadow-primary/5 transition-all duration-300 animate-fade-in-up"
          style={{ animationDelay: `${index * 50}ms` }}
        >
          <div className="flex flex-col md:flex-row gap-5">
            {/* Main Info */}
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="text-lg font-bold text-foreground group-hover:text-primary transition-colors truncate">
                    {place.name}
                  </h3>
                  <div className="flex items-center gap-2 mt-1 text-sm text-muted-foreground">
                    <MapPin className="w-4 h-4 text-primary shrink-0" />
                    <span className="truncate">{place.formatted_address || "No address available"}</span>
                  </div>
                </div>
                
                {place.rating && (
                  <div className="flex flex-col items-end shrink-0">
                    <div className="flex items-center gap-1 bg-amber-50 px-2 py-1 rounded-lg border border-amber-100">
                      <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                      <span className="font-bold text-amber-700">{place.rating}</span>
                      <span className="text-xs text-amber-600/60">({place.user_ratings_total})</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Tags & Status */}
              <div className="flex flex-wrap items-center gap-2 mt-4">
                {place.business_status && (
                  <Badge variant={place.business_status === 'OPERATIONAL' ? 'default' : 'secondary'} className="uppercase text-[10px] tracking-wider">
                    {place.business_status.replace(/_/g, ' ')}
                  </Badge>
                )}
                
                {place.price_level !== undefined && (
                  <Badge variant="outline" className="text-muted-foreground flex gap-0.5 px-1.5">
                    {Array.from({ length: place.price_level + 1 }).map((_, i) => (
                      <DollarSign key={i} className="w-3 h-3" />
                    ))}
                  </Badge>
                )}

                {place.types?.slice(0, 3).map(type => (
                  <Badge key={type} variant="secondary" className="bg-slate-100 text-slate-600 border-transparent">
                    {type.replace(/_/g, ' ')}
                  </Badge>
                ))}
              </div>
            </div>

            {/* Separator on mobile */}
            <div className="h-px w-full bg-border md:hidden" />
            <div className="w-px h-auto bg-border hidden md:block" />

            {/* Contact Info */}
            <div className="flex md:flex-col gap-3 md:w-64 shrink-0 text-sm">
              {place.formatted_phone_number ? (
                <a 
                  href={`tel:${place.formatted_phone_number}`}
                  className="flex items-center gap-3 text-muted-foreground hover:text-primary transition-colors p-2 rounded-lg hover:bg-primary/5"
                >
                  <div className="bg-primary/10 p-1.5 rounded-md text-primary">
                    <Phone className="w-4 h-4" />
                  </div>
                  <span className="font-medium">{place.formatted_phone_number}</span>
                </a>
              ) : (
                <div className="flex items-center gap-3 text-muted-foreground/50 p-2">
                  <div className="bg-muted p-1.5 rounded-md">
                    <Phone className="w-4 h-4" />
                  </div>
                  <span>No phone</span>
                </div>
              )}

              {place.website ? (
                <a 
                  href={place.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 text-muted-foreground hover:text-primary transition-colors p-2 rounded-lg hover:bg-primary/5"
                >
                  <div className="bg-primary/10 p-1.5 rounded-md text-primary">
                    <Globe className="w-4 h-4" />
                  </div>
                  <span className="font-medium truncate">Visit Website</span>
                </a>
              ) : (
                <div className="flex items-center gap-3 text-muted-foreground/50 p-2">
                  <div className="bg-muted p-1.5 rounded-md">
                    <Globe className="w-4 h-4" />
                  </div>
                  <span>No website</span>
                </div>
              )}

              {place.opening_hours?.open_now !== undefined && (
                <div className="flex items-center gap-3 p-2">
                  <div className={`p-1.5 rounded-md ${place.opening_hours.open_now ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
                    <Clock className="w-4 h-4" />
                  </div>
                  <span className={`font-medium ${place.opening_hours.open_now ? 'text-green-700' : 'text-red-700'}`}>
                    {place.opening_hours.open_now ? 'Open Now' : 'Closed'}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
