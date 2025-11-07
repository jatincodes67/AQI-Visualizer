import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { 
  Route, 
  MapPin, 
  Navigation, 
  Wind,
  TrendingDown,
  TrendingUp,
  Clock,
  ArrowRight
} from "lucide-react";
import { Alert, AlertDescription } from "./ui/alert";

interface RouteOption {
  id: string;
  name: string;
  distance: number;
  duration: number;
  avgAQI: number;
  maxAQI: number;
  waypoints: Array<{
    name: string;
    aqi: number;
    coordinates: [number, number];
  }>;
  recommended: boolean;
  type: 'fastest' | 'shortest' | 'cleanest';
}

export function TravelRouteMap() {
  const [origin, setOrigin] = useState("");
  const [destination, setDestination] = useState("");
  const [routes, setRoutes] = useState<RouteOption[]>([]);
  const [calculating, setCalculating] = useState(false);

  const mockRoutes: RouteOption[] = [
    {
      id: '1',
      name: 'Green Route (Recommended)',
      distance: 18.5,
      duration: 35,
      avgAQI: 85,
      maxAQI: 120,
      waypoints: [
        { name: 'Start Point', aqi: 95, coordinates: [28.6139, 77.2090] },
        { name: 'Ring Road', aqi: 75, coordinates: [28.6289, 77.2190] },
        { name: 'Green Park', aqi: 65, coordinates: [28.6389, 77.2290] },
        { name: 'AIIMS', aqi: 85, coordinates: [28.6489, 77.2390] },
        { name: 'Destination', aqi: 120, coordinates: [28.6589, 77.2490] }
      ],
      recommended: true,
      type: 'cleanest'
    },
    {
      id: '2',
      name: 'Fastest Route',
      distance: 15.2,
      duration: 25,
      avgAQI: 165,
      maxAQI: 285,
      waypoints: [
        { name: 'Start Point', aqi: 95, coordinates: [28.6139, 77.2090] },
        { name: 'NH-8', aqi: 245, coordinates: [28.6239, 77.2190] },
        { name: 'Industrial Area', aqi: 285, coordinates: [28.6339, 77.2290] },
        { name: 'Destination', aqi: 120, coordinates: [28.6589, 77.2490] }
      ],
      recommended: false,
      type: 'fastest'
    },
    {
      id: '3',
      name: 'Shortest Route',
      distance: 14.8,
      duration: 32,
      avgAQI: 145,
      maxAQI: 210,
      waypoints: [
        { name: 'Start Point', aqi: 95, coordinates: [28.6139, 77.2090] },
        { name: 'City Center', aqi: 165, coordinates: [28.6289, 77.2190] },
        { name: 'Market Area', aqi: 210, coordinates: [28.6389, 77.2290] },
        { name: 'Destination', aqi: 120, coordinates: [28.6589, 77.2490] }
      ],
      recommended: false,
      type: 'shortest'
    }
  ];

  const calculateRoutes = () => {
    if (!origin || !destination) return;
    
    setCalculating(true);
    // Simulate API call
    setTimeout(() => {
      setRoutes(mockRoutes);
      setCalculating(false);
    }, 1500);
  };

  const getAQIColor = (aqi: number) => {
    if (aqi <= 50) return "text-green-600 bg-green-50 border-green-200";
    if (aqi <= 100) return "text-lime-600 bg-lime-50 border-lime-200";
    if (aqi <= 200) return "text-yellow-600 bg-yellow-50 border-yellow-200";
    if (aqi <= 300) return "text-orange-600 bg-orange-50 border-orange-200";
    return "text-red-600 bg-red-50 border-red-200";
  };

  const getHealthImpact = (avgAQI: number) => {
    if (avgAQI <= 100) return { text: "Minimal health impact", icon: TrendingDown, color: "text-green-600" };
    if (avgAQI <= 200) return { text: "Moderate concern", icon: Wind, color: "text-yellow-600" };
    return { text: "Significant exposure", icon: TrendingUp, color: "text-red-600" };
  };

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2">
          <Route className="w-5 h-5 text-green-600" />
          Healthy Travel Route Planner
        </CardTitle>
      </CardHeader>
      
      <CardContent className="space-y-4">
        <div className="grid gap-4">
          <div className="space-y-2">
            <Label htmlFor="origin">Starting Location</Label>
            <div className="relative">
              <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                id="origin"
                placeholder="Enter starting point..."
                value={origin}
                onChange={(e) => setOrigin(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="destination">Destination</Label>
            <div className="relative">
              <Navigation className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                id="destination"
                placeholder="Enter destination..."
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          <Button 
            onClick={calculateRoutes}
            disabled={!origin || !destination || calculating}
            className="w-full"
          >
            {calculating ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Calculating Routes...
              </>
            ) : (
              <>
                <Navigation className="w-4 h-4 mr-2" />
                Find Clean Routes
              </>
            )}
          </Button>
        </div>

        {routes.length > 0 && (
          <div className="space-y-3 pt-4 border-t">
            <h4 className="font-medium">Route Options</h4>
            
            {routes.map((route) => {
              const healthImpact = getHealthImpact(route.avgAQI);
              const HealthIcon = healthImpact.icon;
              
              return (
                <Card key={route.id} className={route.recommended ? "border-2 border-green-500" : ""}>
                  <CardContent className="pt-4">
                    <div className="space-y-3">
                      <div className="flex items-start justify-between">
                        <div>
                          <div className="flex items-center gap-2">
                            <h5 className="font-medium">{route.name}</h5>
                            {route.recommended && (
                              <Badge variant="default" className="bg-green-600">
                                Recommended
                              </Badge>
                            )}
                          </div>
                          <div className="flex items-center gap-3 text-sm text-muted-foreground mt-1">
                            <span className="flex items-center gap-1">
                              <Route className="w-3 h-3" />
                              {route.distance} km
                            </span>
                            <span className="flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              {route.duration} min
                            </span>
                          </div>
                        </div>
                        <Button variant="outline" size="sm">
                          Select
                        </Button>
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-sm">
                        <div className={`p-2 rounded-lg border ${getAQIColor(route.avgAQI)}`}>
                          <div className="text-xs opacity-75">Average AQI</div>
                          <div className="font-medium">{route.avgAQI}</div>
                        </div>
                        <div className={`p-2 rounded-lg border ${getAQIColor(route.maxAQI)}`}>
                          <div className="text-xs opacity-75">Peak AQI</div>
                          <div className="font-medium">{route.maxAQI}</div>
                        </div>
                      </div>

                      <div className={`flex items-center gap-2 text-sm ${healthImpact.color}`}>
                        <HealthIcon className="w-4 h-4" />
                        <span>{healthImpact.text}</span>
                      </div>

                      <div className="pt-2 border-t">
                        <div className="text-xs text-muted-foreground mb-2">Route Preview</div>
                        <div className="flex items-center gap-1 overflow-x-auto pb-2">
                          {route.waypoints.map((waypoint, index) => (
                            <div key={index} className="flex items-center gap-1 flex-shrink-0">
                              <div className="text-center">
                                <div 
                                  className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium text-white"
                                  style={{ 
                                    backgroundColor: 
                                      waypoint.aqi <= 100 ? '#22c55e' :
                                      waypoint.aqi <= 200 ? '#eab308' : '#ef4444'
                                  }}
                                >
                                  {waypoint.aqi}
                                </div>
                                <div className="text-xs text-muted-foreground mt-1 max-w-[60px] truncate">
                                  {waypoint.name}
                                </div>
                              </div>
                              {index < route.waypoints.length - 1 && (
                                <ArrowRight className="w-3 h-3 text-muted-foreground mx-1" />
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}

        {routes.length === 0 && (
          <Alert>
            <Wind className="w-4 h-4" />
            <AlertDescription>
              Enter your starting point and destination to find the healthiest route 
              with minimal air pollution exposure.
            </AlertDescription>
          </Alert>
        )}
      </CardContent>
    </Card>
  );
}
