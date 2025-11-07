import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { Alert, AlertDescription, AlertTitle } from "./ui/alert";
import { 
  AlertTriangle, 
  Factory, 
  Truck, 
  Flame, 
  Construction,
  MapPin,
  Wind,
  TrendingUp
} from "lucide-react";
import { Button } from "./ui/button";
import { useState } from "react";

interface Hotspot {
  id: string;
  location: string;
  coordinates: [number, number];
  type: 'industrial' | 'traffic' | 'construction' | 'agricultural';
  aqi: number;
  severity: 'high' | 'very-high' | 'severe';
  distance: number;
  timestamp: string;
  affectedArea: number; // in km²
  dominantPollutant: string;
}

interface HotspotAlertsProps {
  userLocation?: [number, number];
}

const mockHotspots: Hotspot[] = [
  {
    id: '1',
    location: 'Industrial Zone, Gurgaon',
    coordinates: [28.4595, 77.0266],
    type: 'industrial',
    aqi: 425,
    severity: 'severe',
    distance: 3.2,
    timestamp: new Date().toISOString(),
    affectedArea: 5.8,
    dominantPollutant: 'PM2.5'
  },
  {
    id: '2',
    location: 'NH-48 Highway Junction',
    coordinates: [28.4089, 77.0315],
    type: 'traffic',
    aqi: 385,
    severity: 'very-high',
    distance: 5.7,
    timestamp: new Date(Date.now() - 30 * 60000).toISOString(),
    affectedArea: 2.3,
    dominantPollutant: 'NO₂'
  },
  {
    id: '3',
    location: 'Crop Burning Area, Punjab Border',
    coordinates: [28.9845, 77.7064],
    type: 'agricultural',
    aqi: 410,
    severity: 'severe',
    distance: 12.5,
    timestamp: new Date(Date.now() - 2 * 60 * 60000).toISOString(),
    affectedArea: 15.6,
    dominantPollutant: 'PM10'
  },
  {
    id: '4',
    location: 'Metro Construction Site',
    coordinates: [28.5355, 77.3910],
    type: 'construction',
    aqi: 340,
    severity: 'very-high',
    distance: 8.3,
    timestamp: new Date(Date.now() - 4 * 60 * 60000).toISOString(),
    affectedArea: 1.2,
    dominantPollutant: 'PM10'
  }
];

const getHotspotIcon = (type: string) => {
  switch (type) {
    case 'industrial':
      return Factory;
    case 'traffic':
      return Truck;
    case 'construction':
      return Construction;
    case 'agricultural':
      return Flame;
    default:
      return AlertTriangle;
  }
};

const getSeverityColor = (severity: string) => {
  switch (severity) {
    case 'severe':
      return 'bg-red-600 text-white';
    case 'very-high':
      return 'bg-orange-500 text-white';
    case 'high':
      return 'bg-yellow-500 text-black';
    default:
      return 'bg-gray-500 text-white';
  }
};

const getTypeLabel = (type: string) => {
  switch (type) {
    case 'industrial':
      return 'Industrial';
    case 'traffic':
      return 'Traffic';
    case 'construction':
      return 'Construction';
    case 'agricultural':
      return 'Agricultural';
    default:
      return type;
  }
};

export function HotspotAlerts({ userLocation }: HotspotAlertsProps) {
  const [showAll, setShowAll] = useState(false);
  
  // Sort by severity and distance
  const sortedHotspots = [...mockHotspots].sort((a, b) => {
    const severityOrder = { 'severe': 3, 'very-high': 2, 'high': 1 };
    return severityOrder[b.severity] - severityOrder[a.severity] || a.distance - b.distance;
  });

  const displayedHotspots = showAll ? sortedHotspots : sortedHotspots.slice(0, 3);

  const getTimeSince = (timestamp: string) => {
    const minutes = Math.floor((Date.now() - new Date(timestamp).getTime()) / 60000);
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    return `${Math.floor(hours / 24)}d ago`;
  };

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-red-500" />
            Pollution Hotspot Alerts
          </CardTitle>
          <Badge variant="destructive" className="animate-pulse">
            {sortedHotspots.length} Active
          </Badge>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-3">
        {displayedHotspots.map((hotspot) => {
          const IconComponent = getHotspotIcon(hotspot.type);
          
          return (
            <Alert key={hotspot.id} className="relative border-l-4" style={{
              borderLeftColor: hotspot.severity === 'severe' ? '#dc2626' : 
                              hotspot.severity === 'very-high' ? '#f97316' : '#eab308'
            }}>
              <div className="flex items-start gap-3">
                <IconComponent className="w-5 h-5 mt-1" />
                <div className="flex-1 space-y-2">
                  <AlertTitle className="flex items-center gap-2 flex-wrap">
                    <span>{hotspot.location}</span>
                    <Badge className={`${getSeverityColor(hotspot.severity)} text-xs`}>
                      {hotspot.severity.toUpperCase()}
                    </Badge>
                    <Badge variant="outline" className="text-xs">
                      {getTypeLabel(hotspot.type)}
                    </Badge>
                  </AlertTitle>
                  
                  <AlertDescription className="space-y-2">
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="flex items-center gap-1">
                        <TrendingUp className="w-3 h-3" />
                        <span>AQI: <strong>{hotspot.aqi}</strong></span>
                      </div>
                      <div className="flex items-center gap-1">
                        <MapPin className="w-3 h-3" />
                        <span><strong>{hotspot.distance} km</strong> away</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Wind className="w-3 h-3" />
                        <span>Dominant: <strong>{hotspot.dominantPollutant}</strong></span>
                      </div>
                      <div className="text-muted-foreground">
                        Area: {hotspot.affectedArea} km²
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between pt-1 text-xs text-muted-foreground">
                      <span>{getTimeSince(hotspot.timestamp)}</span>
                      <Button variant="link" size="sm" className="h-auto p-0 text-xs">
                        View on map
                      </Button>
                    </div>
                  </AlertDescription>
                </div>
              </div>
            </Alert>
          );
        })}

        {sortedHotspots.length > 3 && (
          <Button
            variant="outline"
            className="w-full"
            onClick={() => setShowAll(!showAll)}
          >
            {showAll ? 'Show Less' : `Show ${sortedHotspots.length - 3} More Hotspots`}
          </Button>
        )}

        <Alert className="bg-blue-50 border-blue-200">
          <AlertDescription className="text-sm">
            <strong>Tip:</strong> Avoid these hotspot areas during peak pollution hours. 
            Consider alternative routes or indoor activities.
          </AlertDescription>
        </Alert>
      </CardContent>
    </Card>
  );
}
