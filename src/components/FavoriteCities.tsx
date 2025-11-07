import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Star, Trash2, MapPin } from "lucide-react";
import { Alert, AlertDescription } from "./ui/alert";

interface Location {
  id: string;
  name: string;
  state: string;
  coordinates: [number, number];
  type: 'metro' | 'city' | 'town' | 'rural';
}

interface FavoriteCitiesProps {
  onLocationSelect: (location: Location) => void;
  currentLocation: Location | null;
}

const getAQIColor = (aqi: number) => {
  if (aqi <= 50) return "bg-green-500";
  if (aqi <= 100) return "bg-lime-500";
  if (aqi <= 200) return "bg-yellow-500";
  if (aqi <= 300) return "bg-orange-500";
  if (aqi <= 400) return "bg-red-500";
  return "bg-red-900";
};

export function FavoriteCities({ onLocationSelect, currentLocation }: FavoriteCitiesProps) {
  const [favorites, setFavorites] = useState<(Location & { aqi: number })[]>([]);

  // Load favorites from localStorage
  useEffect(() => {
    const stored = localStorage.getItem('favoriteLocations');
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        // Add mock AQI data
        const withAQI = parsed.map((loc: Location) => ({
          ...loc,
          aqi: Math.floor(Math.random() * 400) + 50
        }));
        setFavorites(withAQI);
      } catch (e) {
        console.error('Failed to parse favorites', e);
      }
    }
  }, []);

  // Save favorites to localStorage
  const saveFavorites = (newFavorites: Location[]) => {
    localStorage.setItem('favoriteLocations', JSON.stringify(newFavorites));
  };

  const addToFavorites = () => {
    if (!currentLocation) return;
    
    // Check if already in favorites
    if (favorites.some(fav => fav.id === currentLocation.id)) {
      return;
    }

    const newFavorite = {
      ...currentLocation,
      aqi: Math.floor(Math.random() * 400) + 50
    };
    
    const newFavorites = [...favorites, newFavorite];
    setFavorites(newFavorites);
    saveFavorites(newFavorites.map(({ aqi, ...rest }) => rest));
  };

  const removeFromFavorites = (id: string) => {
    const newFavorites = favorites.filter(fav => fav.id !== id);
    setFavorites(newFavorites);
    saveFavorites(newFavorites.map(({ aqi, ...rest }) => rest));
  };

  const isCurrentInFavorites = currentLocation && favorites.some(fav => fav.id === currentLocation.id);

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Star className="w-5 h-5 text-yellow-500" />
            Favorite Cities
          </CardTitle>
          {currentLocation && !isCurrentInFavorites && (
            <Button
              variant="outline"
              size="sm"
              onClick={addToFavorites}
            >
              <Star className="w-4 h-4 mr-2" />
              Add Current
            </Button>
          )}
        </div>
      </CardHeader>
      
      <CardContent>
        {favorites.length === 0 ? (
          <Alert>
            <Star className="w-4 h-4" />
            <AlertDescription>
              No favorite cities yet. Select a location and add it to favorites to quickly access air quality data.
            </AlertDescription>
          </Alert>
        ) : (
          <div className="space-y-2">
            {favorites.map((favorite) => (
              <div
                key={favorite.id}
                className="flex items-center justify-between p-3 rounded-lg border hover:bg-secondary/50 transition-colors cursor-pointer"
                onClick={() => onLocationSelect(favorite)}
              >
                <div className="flex items-center gap-3 flex-1">
                  <MapPin className="w-4 h-4 text-muted-foreground" />
                  <div className="flex-1">
                    <div className="font-medium">{favorite.name}</div>
                    <div className="text-xs text-muted-foreground">
                      {favorite.state} • {favorite.type}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge className={`${getAQIColor(favorite.aqi)} text-white border-none`}>
                      AQI {favorite.aqi}
                    </Badge>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={(e) => {
                    e.stopPropagation();
                    removeFromFavorites(favorite.id);
                  }}
                  className="ml-2"
                >
                  <Trash2 className="w-4 h-4 text-red-500" />
                </Button>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
