import { useEffect, useRef, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { MapPin, Layers, Navigation2 } from "lucide-react";

interface Location {
  id: string;
  name: string;
  state?: string;
  coordinates: [number, number];
  type?: 'metro' | 'city' | 'town' | 'rural';
}

interface MapLocation {
  id: string;
  name: string;
  coordinates: [number, number];
  aqi: number;
  type: 'station' | 'satellite' | 'predicted';
}

interface LeafletMapProps {
  selectedLocation: Location | null;
  aqiLocations: MapLocation[];
  onLocationSelect?: (location: MapLocation) => void;
  showInDashboard?: boolean;
  height?: string;
}

const getAQIColor = (aqi: number) => {
  if (aqi <= 50) return "#22c55e";
  if (aqi <= 100) return "#84cc16";
  if (aqi <= 200) return "#eab308";
  if (aqi <= 300) return "#f97316";
  if (aqi <= 400) return "#ef4444";
  return "#7f1d1d";
};

const getAQILabel = (aqi: number) => {
  if (aqi <= 50) return "Good";
  if (aqi <= 100) return "Satisfactory";
  if (aqi <= 200) return "Moderate";
  if (aqi <= 300) return "Poor";
  if (aqi <= 400) return "Very Poor";
  return "Severe";
};

export function LeafletMap({ 
  selectedLocation, 
  aqiLocations, 
  onLocationSelect,
  showInDashboard = false,
  height = "500px"
}: LeafletMapProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<any>(null);
  const markersRef = useRef<any[]>([]);
  const [mapStyle, setMapStyle] = useState<'street' | 'satellite' | 'terrain'>('street');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!mapContainerRef.current) return;

    // Dynamically import Leaflet
    const initMap = async () => {
      try {
        const L = (await import('leaflet')).default;
        
        // Clear existing map
        if (mapRef.current) {
          mapRef.current.remove();
        }

        // Initialize map
        const map = L.map(mapContainerRef.current, {
          zoomControl: true,
          scrollWheelZoom: true,
        });

        mapRef.current = map;

        // Set initial view
        const initialCenter = selectedLocation 
          ? [selectedLocation.coordinates[0], selectedLocation.coordinates[1]] 
          : [20.5937, 78.9629]; // India center
        const initialZoom = selectedLocation ? 10 : 5;
        
        map.setView(initialCenter as [number, number], initialZoom);

        // Add tile layer based on style
        updateTileLayer(map, L, mapStyle);

        // Add markers for AQI locations
        updateMarkers(map, L);

        setIsLoading(false);
      } catch (error) {
        console.error("Error initializing map:", error);
        setIsLoading(false);
      }
    };

    initMap();

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, []);

  // Update tile layer when style changes
  useEffect(() => {
    if (!mapRef.current) return;

    const updateStyle = async () => {
      const L = (await import('leaflet')).default;
      updateTileLayer(mapRef.current, L, mapStyle);
    };

    updateStyle();
  }, [mapStyle]);

  // Update markers when data changes
  useEffect(() => {
    if (!mapRef.current) return;

    const update = async () => {
      const L = (await import('leaflet')).default;
      updateMarkers(mapRef.current, L);
    };

    update();
  }, [aqiLocations, selectedLocation]);

  // Update center when selected location changes
  useEffect(() => {
    if (!mapRef.current || !selectedLocation) return;

    mapRef.current.setView(
      [selectedLocation.coordinates[0], selectedLocation.coordinates[1]], 
      12,
      { animate: true }
    );
  }, [selectedLocation]);

  const updateTileLayer = (map: any, L: any, style: string) => {
    // Remove existing tile layers
    map.eachLayer((layer: any) => {
      if (layer instanceof L.TileLayer) {
        map.removeLayer(layer);
      }
    });

    let tileUrl = '';
    let attribution = '';

    switch (style) {
      case 'satellite':
        tileUrl = 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';
        attribution = '&copy; Esri';
        break;
      case 'terrain':
        tileUrl = 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}';
        attribution = '&copy; Esri';
        break;
      default:
        tileUrl = 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
        attribution = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>';
    }

    L.tileLayer(tileUrl, {
      attribution,
      maxZoom: 18,
    }).addTo(map);
  };

  const updateMarkers = (map: any, L: any) => {
    // Clear existing markers
    markersRef.current.forEach(marker => marker.remove());
    markersRef.current = [];

    // Add AQI markers
    aqiLocations.forEach(location => {
      const color = getAQIColor(location.aqi);
      const label = getAQILabel(location.aqi);

      // Create custom icon
      const icon = L.divIcon({
        className: 'custom-aqi-marker',
        html: `
          <div style="
            background-color: ${color};
            border: 3px solid white;
            border-radius: 50%;
            width: 40px;
            height: 40px;
            display: flex;
            align-items: center;
            justify-content: center;
            box-shadow: 0 2px 8px rgba(0,0,0,0.3);
            color: white;
            font-weight: bold;
            font-size: 12px;
            cursor: pointer;
            transition: transform 0.2s;
          ">
            ${location.aqi}
          </div>
        `,
        iconSize: [40, 40],
        iconAnchor: [20, 20],
      });

      const marker = L.marker([location.coordinates[0], location.coordinates[1]], { icon })
        .addTo(map)
        .bindPopup(`
          <div style="min-width: 150px;">
            <div style="font-weight: bold; font-size: 14px; margin-bottom: 4px;">${location.name}</div>
            <div style="color: ${color}; font-weight: bold; margin-bottom: 4px;">
              AQI: ${location.aqi} (${label})
            </div>
            <div style="font-size: 12px; color: #666;">
              Type: ${location.type}
            </div>
          </div>
        `);

      if (onLocationSelect) {
        marker.on('click', () => {
          onLocationSelect(location);
        });
      }

      markersRef.current.push(marker);
    });

    // Add selected location marker if exists
    if (selectedLocation) {
      const selectedIcon = L.divIcon({
        className: 'selected-location-marker',
        html: `
          <div style="
            position: relative;
            display: flex;
            flex-direction: column;
            align-items: center;
          ">
            <div style="
              background-color: #ef4444;
              border: 3px solid white;
              border-radius: 50%;
              width: 16px;
              height: 16px;
              box-shadow: 0 2px 8px rgba(0,0,0,0.3);
            "></div>
            <div style="
              width: 0;
              height: 0;
              border-left: 8px solid transparent;
              border-right: 8px solid transparent;
              border-top: 16px solid #ef4444;
              margin-top: -3px;
            "></div>
            <div style="
              background-color: white;
              padding: 4px 8px;
              border-radius: 4px;
              box-shadow: 0 2px 4px rgba(0,0,0,0.2);
              white-space: nowrap;
              font-size: 12px;
              font-weight: bold;
              margin-top: 4px;
            ">
              ${selectedLocation.name}
            </div>
          </div>
        `,
        iconSize: [120, 80],
        iconAnchor: [60, 40],
      });

      const selectedMarker = L.marker(
        [selectedLocation.coordinates[0], selectedLocation.coordinates[1]], 
        { icon: selectedIcon }
      ).addTo(map);

      markersRef.current.push(selectedMarker);
    }
  };

  return (
    <Card className={showInDashboard ? "" : ""}>
      <CardHeader className="pb-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <CardTitle className="flex items-center gap-2">
            <MapPin className="w-5 h-5 text-blue-600" />
            {showInDashboard ? "Location Map" : "Real-Time AQI Map"}
          </CardTitle>
          
          {!showInDashboard && (
            <div className="flex gap-1 flex-wrap">
              <Button
                variant={mapStyle === 'street' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setMapStyle('street')}
              >
                <Layers className="w-4 h-4 sm:mr-2" />
                <span className="hidden sm:inline">Street</span>
              </Button>
              <Button
                variant={mapStyle === 'terrain' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setMapStyle('terrain')}
              >
                <Layers className="w-4 h-4 sm:mr-2" />
                <span className="hidden sm:inline">Terrain</span>
              </Button>
              <Button
                variant={mapStyle === 'satellite' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setMapStyle('satellite')}
              >
                <Layers className="w-4 h-4 sm:mr-2" />
                <span className="hidden sm:inline">Satellite</span>
              </Button>
            </div>
          )}
        </div>
      </CardHeader>
      
      <CardContent className="p-0">
        <div className="relative">
          <div
            ref={mapContainerRef}
            style={{ 
              height: showInDashboard ? "250px" : height,
              width: "100%"
            }}
            className="rounded-b-lg overflow-hidden"
          />
          
          {isLoading && (
            <div className="absolute inset-0 flex items-center justify-center bg-background/80 rounded-b-lg">
              <div className="text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
                <p className="mt-2 text-sm text-muted-foreground">Loading map...</p>
              </div>
            </div>
          )}

          {/* Legend */}
          {!showInDashboard && (
            <div className="absolute bottom-4 left-4 bg-white/95 dark:bg-gray-800/95 backdrop-blur-sm p-3 rounded-lg shadow-lg text-xs space-y-2 max-w-[200px]">
              <div className="font-medium mb-2">AQI Levels</div>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: "#22c55e" }}></div>
                  <span>Good (0-50)</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: "#84cc16" }}></div>
                  <span>Satisfactory (51-100)</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: "#eab308" }}></div>
                  <span>Moderate (101-200)</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: "#f97316" }}></div>
                  <span>Poor (201-300)</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: "#ef4444" }}></div>
                  <span>Very Poor (301-400)</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: "#7f1d1d" }}></div>
                  <span>Severe (400+)</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
