import { useState, useEffect, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { 
  ZoomIn, 
  ZoomOut, 
  RotateCcw, 
  Layers, 
  MapPin, 
  Satellite,
  Map as MapIcon,
  Navigation
} from "lucide-react";

interface Location {
  id: string;
  name: string;
  state: string;
  coordinates: [number, number];
  type: 'metro' | 'city' | 'town' | 'rural';
}

interface MapLocation {
  id: string;
  name: string;
  coordinates: [number, number];
  aqi: number;
  type: 'station' | 'satellite' | 'predicted';
}

interface InteractiveMapProps {
  selectedLocation: Location | null;
  aqiLocations: MapLocation[];
  onLocationSelect?: (location: MapLocation) => void;
  showInDashboard?: boolean;
}

const getAQIColor = (aqi: number) => {
  if (aqi <= 50) return "#22c55e";
  if (aqi <= 100) return "#84cc16";
  if (aqi <= 200) return "#eab308";
  if (aqi <= 300) return "#f97316";
  if (aqi <= 400) return "#ef4444";
  return "#7f1d1d";
};

// Simple tile-based map implementation
const getTileUrl = (x: number, y: number, z: number, style: 'satellite' | 'terrain' | 'street') => {
  // Using OpenStreetMap tiles for demonstration
  if (style === 'satellite') {
    return `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${z}/${y}/${x}`;
  } else if (style === 'terrain') {
    return `https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/${z}/${y}/${x}`;
  }
  return `https://tile.openstreetmap.org/${z}/${x}/${y}.png`;
};

// Convert lat/lng to tile coordinates
const latLngToTile = (lat: number, lng: number, zoom: number) => {
  const x = Math.floor((lng + 180) / 360 * Math.pow(2, zoom));
  const y = Math.floor((1 - Math.log(Math.tan(lat * Math.PI / 180) + 1 / Math.cos(lat * Math.PI / 180)) / Math.PI) / 2 * Math.pow(2, zoom));
  return { x, y };
};

// Convert tile coordinates to lat/lng
const tileToLatLng = (x: number, y: number, zoom: number) => {
  const lng = x / Math.pow(2, zoom) * 360 - 180;
  const n = Math.PI - 2 * Math.PI * y / Math.pow(2, zoom);
  const lat = 180 / Math.PI * Math.atan(0.5 * (Math.exp(n) - Math.exp(-n)));
  return { lat, lng };
};

export function InteractiveMap({ 
  selectedLocation, 
  aqiLocations, 
  onLocationSelect,
  showInDashboard = false 
}: InteractiveMapProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [zoom, setZoom] = useState(6);
  const [center, setCenter] = useState<[number, number]>([20.5937, 78.9629]); // India center
  const [mapStyle, setMapStyle] = useState<'satellite' | 'terrain' | 'street'>('terrain');
  const [isDragging, setIsDragging] = useState(false);
  const [lastMousePos, setLastMousePos] = useState<[number, number]>([0, 0]);

  // Update center when location is selected
  useEffect(() => {
    if (selectedLocation) {
      setCenter([selectedLocation.coordinates[0], selectedLocation.coordinates[1]]);
      setZoom(10); // Zoom in when a location is selected
    }
  }, [selectedLocation]);

  // Draw map on canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;

    // Clear canvas
    ctx.clearRect(0, 0, width, height);

    // Calculate tiles needed
    const centerTile = latLngToTile(center[0], center[1], zoom);
    const tilesX = Math.ceil(width / 256) + 2;
    const tilesY = Math.ceil(height / 256) + 2;

    // Draw background
    ctx.fillStyle = mapStyle === 'satellite' ? '#1a1a2e' : '#f0f9ff';
    ctx.fillRect(0, 0, width, height);

    // Draw simplified map representation
    drawSimplifiedMap(ctx, width, height, center, zoom, mapStyle);

    // Draw AQI data points
    drawAQIPoints(ctx, width, height, center, zoom, aqiLocations);

    // Draw selected location marker
    if (selectedLocation) {
      drawLocationMarker(ctx, width, height, center, zoom, selectedLocation);
    }

  }, [center, zoom, mapStyle, selectedLocation, aqiLocations]);

  const drawSimplifiedMap = (
    ctx: CanvasRenderingContext2D, 
    width: number, 
    height: number, 
    center: [number, number], 
    zoom: number,
    style: string
  ) => {
    // Draw a simplified representation of geographical features
    if (style === 'satellite') {
      // Dark satellite-like background with some geographical shapes
      ctx.fillStyle = '#0a0a0a';
      ctx.fillRect(0, 0, width, height);
      
      // Add some "landmass" shapes
      const landColor = '#2d4a3e';
      ctx.fillStyle = landColor;
      
      // India-like shape (very simplified)
      const indiaShape = [
        [0.3, 0.2], [0.7, 0.2], [0.8, 0.4], [0.7, 0.8], [0.3, 0.7], [0.2, 0.4]
      ];
      
      ctx.beginPath();
      indiaShape.forEach(([x, y], i) => {
        const px = x * width;
        const py = y * height;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.closePath();
      ctx.fill();
      
    } else if (style === 'terrain') {
      // Terrain-like colors
      ctx.fillStyle = '#e8f4f8';
      ctx.fillRect(0, 0, width, height);
      
      // Land areas
      ctx.fillStyle = '#f4e4bc';
      const terrainShape = [
        [0.25, 0.15], [0.75, 0.15], [0.85, 0.45], [0.75, 0.85], [0.25, 0.75], [0.15, 0.45]
      ];
      
      ctx.beginPath();
      terrainShape.forEach(([x, y], i) => {
        const px = x * width;
        const py = y * height;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.closePath();
      ctx.fill();
      
      // Mountain ranges (simplified)
      ctx.fillStyle = '#d4c5a9';
      ctx.beginPath();
      ctx.arc(width * 0.3, height * 0.3, 20, 0, 2 * Math.PI);
      ctx.arc(width * 0.5, height * 0.25, 25, 0, 2 * Math.PI);
      ctx.arc(width * 0.7, height * 0.35, 18, 0, 2 * Math.PI);
      ctx.fill();
      
    } else {
      // Street map style
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(0, 0, width, height);
      
      // Land
      ctx.fillStyle = '#f1f5f9';
      const streetShape = [
        [0.2, 0.1], [0.8, 0.1], [0.9, 0.5], [0.8, 0.9], [0.2, 0.8], [0.1, 0.5]
      ];
      
      ctx.beginPath();
      streetShape.forEach(([x, y], i) => {
        const px = x * width;
        const py = y * height;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.closePath();
      ctx.fill();
      
      // Add some road-like lines
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(width * 0.1, height * 0.5);
      ctx.lineTo(width * 0.9, height * 0.5);
      ctx.moveTo(width * 0.5, height * 0.1);
      ctx.lineTo(width * 0.5, height * 0.9);
      ctx.stroke();
    }

    // Add grid lines for reference
    ctx.strokeStyle = 'rgba(0,0,0,0.1)';
    ctx.lineWidth = 1;
    ctx.setLineDash([2, 2]);
    
    for (let i = 1; i < 4; i++) {
      const x = (width / 4) * i;
      const y = (height / 4) * i;
      
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }
    
    ctx.setLineDash([]);
  };

  const drawAQIPoints = (
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    center: [number, number],
    zoom: number,
    locations: MapLocation[]
  ) => {
    locations.forEach(location => {
      // Calculate position relative to center
      const latDiff = location.coordinates[0] - center[0];
      const lngDiff = location.coordinates[1] - center[1];
      
      // Simple projection (not accurate but good for demo)
      const scale = Math.pow(2, zoom - 5);
      const x = width / 2 + lngDiff * scale * 10;
      const y = height / 2 - latDiff * scale * 10;
      
      if (x >= -20 && x <= width + 20 && y >= -20 && y <= height + 20) {
        // Draw AQI circle
        const color = getAQIColor(location.aqi);
        const radius = 8 + (location.aqi / 100) * 2; // Size based on AQI
        
        // Outer glow
        ctx.fillStyle = color + '40';
        ctx.beginPath();
        ctx.arc(x, y, radius + 4, 0, 2 * Math.PI);
        ctx.fill();
        
        // Main circle
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, 2 * Math.PI);
        ctx.fill();
        
        // White border
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.stroke();
        
        // AQI text
        ctx.fillStyle = '#ffffff';
        ctx.font = '10px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(location.aqi.toString(), x, y + 3);
        
        // Location name (on hover/selection)
        if (selectedLocation && location.coordinates[0] === selectedLocation.coordinates[0]) {
          ctx.fillStyle = '#000000';
          ctx.font = '12px Arial';
          ctx.fillText(location.name, x, y - radius - 8);
        }
      }
    });
  };

  const drawLocationMarker = (
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    center: [number, number],
    zoom: number,
    location: Location
  ) => {
    const latDiff = location.coordinates[0] - center[0];
    const lngDiff = location.coordinates[1] - center[1];
    
    const scale = Math.pow(2, zoom - 5);
    const x = width / 2 + lngDiff * scale * 10;
    const y = height / 2 - latDiff * scale * 10;
    
    // Draw marker pin
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(x, y, 6, 0, 2 * Math.PI);
    ctx.fill();
    
    // Pin pointer
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 6, y + 12);
    ctx.lineTo(x + 6, y + 12);
    ctx.closePath();
    ctx.fill();
    
    // White center
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(x, y, 3, 0, 2 * Math.PI);
    ctx.fill();
    
    // Location label
    ctx.fillStyle = '#000000';
    ctx.font = '14px Arial';
    ctx.fontWeight = 'bold';
    ctx.textAlign = 'center';
    ctx.fillText(location.name, x, y - 15);
  };

  const handleZoomIn = () => {
    setZoom(Math.min(zoom + 1, 15));
  };

  const handleZoomOut = () => {
    setZoom(Math.max(zoom - 1, 2));
  };

  const handleReset = () => {
    setCenter([20.5937, 78.9629]);
    setZoom(6);
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    setLastMousePos([e.clientX, e.clientY]);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    
    const deltaX = e.clientX - lastMousePos[0];
    const deltaY = e.clientY - lastMousePos[1];
    
    const scale = Math.pow(2, zoom - 5);
    const latChange = deltaY / (scale * 10);
    const lngChange = -deltaX / (scale * 10);
    
    setCenter([center[0] + latChange, center[1] + lngChange]);
    setLastMousePos([e.clientX, e.clientY]);
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleCanvasClick = (e: React.MouseEvent) => {
    if (!onLocationSelect) return;
    
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    // Check if click is near any AQI location
    aqiLocations.forEach(location => {
      const latDiff = location.coordinates[0] - center[0];
      const lngDiff = location.coordinates[1] - center[1];
      
      const scale = Math.pow(2, zoom - 5);
      const locX = canvas.width / 2 + lngDiff * scale * 10;
      const locY = canvas.height / 2 - latDiff * scale * 10;
      
      const distance = Math.sqrt(Math.pow(x - locX, 2) + Math.pow(y - locY, 2));
      if (distance < 15) {
        onLocationSelect(location);
      }
    });
  };

  return (
    <Card className={showInDashboard ? "h-64" : ""}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <MapIcon className="w-5 h-5 text-blue-600" />
            {showInDashboard ? "Location Map" : "Interactive AQI Map"}
          </CardTitle>
          
          {!showInDashboard && (
            <div className="flex gap-1">
              <Button
                variant={mapStyle === 'street' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setMapStyle('street')}
              >
                Street
              </Button>
              <Button
                variant={mapStyle === 'terrain' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setMapStyle('terrain')}
              >
                Terrain
              </Button>
              <Button
                variant={mapStyle === 'satellite' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setMapStyle('satellite')}
              >
                Satellite
              </Button>
            </div>
          )}
        </div>
      </CardHeader>
      
      <CardContent className="p-0">
        <div className="relative">
          <canvas
            ref={canvasRef}
            width={showInDashboard ? 400 : 800}
            height={showInDashboard ? 200 : 500}
            className={`w-full ${showInDashboard ? 'h-48' : 'h-96'} border rounded-b-lg cursor-move`}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
            onClick={handleCanvasClick}
          />
          
          {/* Map Controls */}
          <div className="absolute top-4 right-4 flex flex-col gap-2">
            <Button
              variant="secondary"
              size="icon"
              onClick={handleZoomIn}
              className="h-8 w-8"
            >
              <ZoomIn className="w-4 h-4" />
            </Button>
            <Button
              variant="secondary"
              size="icon"
              onClick={handleZoomOut}
              className="h-8 w-8"
            >
              <ZoomOut className="w-4 h-4" />
            </Button>
            <Button
              variant="secondary"
              size="icon"
              onClick={handleReset}
              className="h-8 w-8"
            >
              <RotateCcw className="w-4 h-4" />
            </Button>
          </div>
          
          {/* Map Legend */}
          <div className="absolute bottom-4 left-4 bg-white/90 backdrop-blur-sm p-2 rounded text-xs space-y-1">
            <div className="font-medium">AQI Levels</div>
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
              <span>Good (0-50)</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
              <span>Moderate (101-200)</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 bg-red-500 rounded-full"></div>
              <span>Poor (201+)</span>
            </div>
          </div>
          
          {/* Current Location Info */}
          {selectedLocation && (
            <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm p-3 rounded shadow-lg">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-red-500" />
                <div>
                  <div className="font-medium">{selectedLocation.name}</div>
                  <div className="text-xs text-muted-foreground">
                    {selectedLocation.state} • Zoom: {zoom}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
        
        {!showInDashboard && (
          <div className="p-4 border-t text-center">
            <p className="text-sm text-muted-foreground">
              Click and drag to pan • Use zoom controls • Click AQI points for details
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}