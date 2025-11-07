import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { 
  Map, 
  Layers, 
  MapPin, 
  Zap, 
  Factory, 
  Car, 
  Flame,
  Wind,
  Satellite,
  Radio
} from "lucide-react";

interface MapLocation {
  id: string;
  name: string;
  coordinates: [number, number];
  aqi: number;
  type: 'station' | 'satellite' | 'predicted';
  pollutionSources?: Array<{
    type: 'traffic' | 'industrial' | 'construction' | 'agricultural';
    intensity: 'low' | 'medium' | 'high';
    distance: number;
  }>;
}

interface AQIMapProps {
  locations: MapLocation[];
  selectedLocation: MapLocation | null;
  onLocationSelect: (location: MapLocation) => void;
  mapView: 'satellite' | 'terrain' | 'heatmap';
  onMapViewChange: (view: 'satellite' | 'terrain' | 'heatmap') => void;
}

const getAQIColor = (aqi: number) => {
  if (aqi <= 50) return "bg-green-500";
  if (aqi <= 100) return "bg-green-400";
  if (aqi <= 200) return "bg-yellow-500";
  if (aqi <= 300) return "bg-orange-500";
  if (aqi <= 400) return "bg-red-500";
  return "bg-red-800";
};

const getSourceIcon = (type: string) => {
  switch (type) {
    case 'traffic': return <Car className="w-3 h-3" />;
    case 'industrial': return <Factory className="w-3 h-3" />;
    case 'construction': return <Zap className="w-3 h-3" />;
    case 'agricultural': return <Flame className="w-3 h-3" />;
    default: return <MapPin className="w-3 h-3" />;
  }
};

const getTypeIcon = (type: string) => {
  switch (type) {
    case 'station': return <Radio className="w-4 h-4" />;
    case 'satellite': return <Satellite className="w-4 h-4" />;
    case 'predicted': return <Wind className="w-4 h-4" />;
    default: return <MapPin className="w-4 h-4" />;
  }
};

export function AQIMap({ 
  locations, 
  selectedLocation, 
  onLocationSelect, 
  mapView, 
  onMapViewChange 
}: AQIMapProps) {
  const [showSources, setShowSources] = useState(false);

  // If there are no locations, render a friendly empty state to avoid
  // running reduce/find on an empty array (which can cause runtime errors).
  if (!locations || locations.length === 0) {
    return (
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2">
            <Map className="w-5 h-5 text-green-600" />
            Interactive AQI Map
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-sm text-muted-foreground">
            No monitoring points available to display.
          </div>
        </CardContent>
      </Card>
    );
  }

  // Mock map grid - in real implementation, this would be an actual map
  const generateMapGrid = () => {
    const grid = [];
    for (let row = 0; row < 12; row++) {
      for (let col = 0; col < 20; col++) {
        const hasLocation = locations.find(loc => 
          Math.floor(loc.coordinates[0] % 20) === col && 
          Math.floor(loc.coordinates[1] % 12) === row
        );
        
        let cellColor = "bg-gray-100";
        if (mapView === 'heatmap') {
          // Generate heat map colors based on proximity to monitoring stations.
          // We can safely assume `locations` has at least one item because of
          // the early return above, but assert the first element for the
          // reducer's initial value to keep TypeScript happy.
          const nearestLocation = locations.reduce((nearest, loc) => {
            const distance = Math.sqrt(
              Math.pow(Math.floor(loc.coordinates[0] % 20) - col, 2) + 
              Math.pow(Math.floor(loc.coordinates[1] % 12) - row, 2)
            );
            return distance < nearest.distance ? { location: loc, distance } : nearest;
          }, { location: locations[0] as MapLocation, distance: Infinity });

          if (nearestLocation.distance < 3) {
            const intensity = 1 - (nearestLocation.distance / 3);
            const aqi = nearestLocation.location.aqi;
            if (aqi <= 50) cellColor = `bg-green-500 opacity-${Math.floor(intensity * 100)}`;
            else if (aqi <= 100) cellColor = `bg-green-400 opacity-${Math.floor(intensity * 100)}`;
            else if (aqi <= 200) cellColor = `bg-yellow-500 opacity-${Math.floor(intensity * 100)}`;
            else if (aqi <= 300) cellColor = `bg-orange-500 opacity-${Math.floor(intensity * 100)}`;
            else cellColor = `bg-red-500 opacity-${Math.floor(intensity * 100)}`;
          }
        }

        grid.push(
          <div
            key={`${row}-${col}`}
            className={`w-4 h-3 border border-gray-200 ${cellColor} ${
              hasLocation ? 'cursor-pointer' : ''
            }`}
            onClick={() => (hasLocation ? onLocationSelect(hasLocation) : undefined)}
          >
            {hasLocation && (
              <div className={`w-2 h-2 rounded-full ${getAQIColor(hasLocation.aqi)} m-0.5`} />
            )}
          </div>
        );
      }
    }
    return grid;
  };

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Map className="w-5 h-5 text-green-600" />
            Interactive AQI Map
          </CardTitle>
          <div className="flex gap-1">
            <Button
              variant={mapView === 'heatmap' ? 'default' : 'outline'}
              size="sm"
              onClick={() => onMapViewChange('heatmap')}
            >
              Heat Map
            </Button>
            <Button
              variant={mapView === 'satellite' ? 'default' : 'outline'}
              size="sm"
              onClick={() => onMapViewChange('satellite')}
            >
              Satellite
            </Button>
            <Button
              variant={mapView === 'terrain' ? 'default' : 'outline'}
              size="sm"
              onClick={() => onMapViewChange('terrain')}
            >
              Terrain
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Map View Controls */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Button
              variant={showSources ? 'default' : 'outline'}
              size="sm"
              onClick={() => setShowSources(!showSources)}
              className="flex items-center gap-1"
            >
              <Layers className="w-4 h-4" />
              Pollution Sources
            </Button>
          </div>
          <div className="text-sm text-muted-foreground">
            {locations.length} monitoring points
          </div>
        </div>

        {/* Mock Map Grid */}
        <div className="relative bg-gray-50 p-4 rounded-lg overflow-hidden">
          <div className="grid grid-cols-20 gap-0 w-fit mx-auto">
            {generateMapGrid()}
          </div>
          
          {/* Map Legend */}
          <div className="absolute top-2 right-2 bg-white p-2 rounded shadow-sm text-xs">
            <div className="space-y-1">
              <div className="font-medium">AQI Levels</div>
              <div className="flex items-center gap-1">
                <div className="w-3 h-3 bg-green-500 rounded"></div>
                <span>Good (0-50)</span>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-3 h-3 bg-yellow-500 rounded"></div>
                <span>Moderate (101-200)</span>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-3 h-3 bg-red-500 rounded"></div>
                <span>Poor (201+)</span>
              </div>
            </div>
          </div>
        </div>

        {/* Location Details */}
        {selectedLocation && (
          <div className="p-3 bg-secondary/50 rounded-lg space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                {getTypeIcon(selectedLocation.type)}
                <span className="font-medium">{selectedLocation.name}</span>
                <Badge className={`${getAQIColor(selectedLocation.aqi)} text-white border-none`}>
                  AQI {selectedLocation.aqi}
                </Badge>
              </div>
              <Badge variant="outline" className="text-xs">
                {selectedLocation.type.charAt(0).toUpperCase() + selectedLocation.type.slice(1)}
              </Badge>
            </div>

            {showSources && selectedLocation.pollutionSources && (
              <div className="space-y-2">
                <h4 className="text-sm font-medium">Nearby Pollution Sources</h4>
                <div className="grid grid-cols-2 gap-2">
                  {selectedLocation.pollutionSources.map((source, index) => (
                    <div key={index} className="flex items-center gap-2 text-sm">
                      {getSourceIcon(source.type)}
                      <span className="capitalize">{source.type}</span>
                      <Badge 
                        variant="outline" 
                        className={`text-xs ${
                          source.intensity === 'high' ? 'text-red-600' : 
                          source.intensity === 'medium' ? 'text-yellow-600' : 'text-green-600'
                        }`}
                      >
                        {source.intensity}
                      </Badge>
                      <span className="text-muted-foreground">
                        {source.distance}km
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Data Sources */}
        <div className="grid grid-cols-3 gap-4 text-center text-sm">
          <div>
            <div className="flex items-center justify-center gap-1 mb-1">
              <Radio className="w-4 h-4 text-blue-600" />
              <span className="font-medium">Ground Stations</span>
            </div>
            <div className="text-muted-foreground">
              {locations.filter(l => l.type === 'station').length} active
            </div>
          </div>
          <div>
            <div className="flex items-center justify-center gap-1 mb-1">
              <Satellite className="w-4 h-4 text-purple-600" />
              <span className="font-medium">Satellite Data</span>
            </div>
            <div className="text-muted-foreground">
              {locations.filter(l => l.type === 'satellite').length} points
            </div>
          </div>
          <div>
            <div className="flex items-center justify-center gap-1 mb-1">
              <Wind className="w-4 h-4 text-green-600" />
              <span className="font-medium">Predicted</span>
            </div>
            <div className="text-muted-foreground">
              {locations.filter(l => l.type === 'predicted').length} areas
            </div>
          </div>
        </div>

        <div className="text-xs text-muted-foreground text-center">
          Data sources: IMD meteorological stations, CPCB monitoring network, 
          ISRO satellite observations, and ML-based predictions for rural areas.
        </div>
      </CardContent>
    </Card>
  );
}