import { useState, useEffect } from "react";
import { Header } from "./components/Header";
import { LocationSelector } from "./components/LocationSelector";
import { AQICard } from "./components/AQICard";
import { TrendChart } from "./components/TrendChart";
import { HealthRecommendations } from "./components/HealthRecommendations";
import { ForecastPanel } from "./components/ForecastPanel";
import { AlertSettings } from "./components/AlertSettings";
import { AQIMap } from "./components/AQIMap";
import { LeafletMap } from "./components/LeafletMap";
import { FavoriteCities } from "./components/FavoriteCities";
import { HotspotAlerts } from "./components/HotspotAlerts";
import { TravelRouteMap } from "./components/TravelRouteMap";
import { WeatherAQIDashboard } from "./components/WeatherAQIDashboard";
import { GeolocationDebugger } from "./components/GeolocationDebugger";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "./components/ui/tabs";
import { Card, CardContent } from "./components/ui/card";

// Mock data types and generators
interface Location {
  id: string;
  name: string;
  state: string;
  coordinates: [number, number];
  type: "metro" | "city" | "town" | "rural";
}

interface AQIData {
  aqi: number;
  location: string;
  timestamp: string;
  pollutants: {
    pm25: number;
    pm10: number;
    no2: number;
    o3: number;
    co: number;
    so2: number;
  };
  weather: {
    temperature: number;
    humidity: number;
    windSpeed: number;
    visibility: number;
    condition?: "sunny" | "cloudy" | "rainy";
  };
}

// Mock data generators
const generateMockAQIData = (location: string): AQIData => {
  const baseAQI = Math.floor(Math.random() * 400) + 50;
  return {
    aqi: baseAQI,
    location,
    timestamp: new Date().toISOString(),
    pollutants: {
      pm25: Math.floor(baseAQI * 0.6 + Math.random() * 20),
      pm10: Math.floor(baseAQI * 0.8 + Math.random() * 30),
      no2: Math.floor(baseAQI * 0.4 + Math.random() * 15),
      o3: Math.floor(baseAQI * 0.3 + Math.random() * 10),
      co: Math.floor(baseAQI * 0.2 + Math.random() * 5),
      so2: Math.floor(baseAQI * 0.1 + Math.random() * 3),
    },
    weather: {
      temperature: Math.floor(Math.random() * 20) + 15,
      humidity: Math.floor(Math.random() * 40) + 40,
      windSpeed: Math.floor(Math.random() * 15) + 5,
      visibility: Math.floor(Math.random() * 10) + 5,
      condition: ["sunny", "cloudy", "rainy"][
        Math.floor(Math.random() * 3)
      ] as "sunny" | "cloudy" | "rainy",
    },
  };
};

const generateTrendData = (days: number) => {
  const data = [];
  const now = new Date();

  for (let i = days * 24; i >= 0; i--) {
    const timestamp = new Date(
      now.getTime() - i * 60 * 60 * 1000,
    );
    const baseAQI = Math.floor(Math.random() * 300) + 50;

    data.push({
      timestamp: timestamp.toISOString(),
      aqi: baseAQI,
      pm25: Math.floor(baseAQI * 0.6 + Math.random() * 20),
      pm10: Math.floor(baseAQI * 0.8 + Math.random() * 30),
      no2: Math.floor(baseAQI * 0.4 + Math.random() * 15),
      o3: Math.floor(baseAQI * 0.3 + Math.random() * 10),
    });
  }

  return data;
};

const generateForecastData = (hours: number) => {
  const data = [];
  const now = new Date();

  for (let i = 1; i <= hours; i++) {
    const timestamp = new Date(
      now.getTime() + i * 60 * 60 * 1000,
    );
    const baseAQI = Math.floor(Math.random() * 300) + 50;

    data.push({
      date: timestamp.toISOString().split("T")[0],
      time: timestamp.toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
      }),
      aqi: baseAQI,
      trend: ["up", "down", "stable"][
        Math.floor(Math.random() * 3)
      ] as "up" | "down" | "stable",
      dominantPollutant: ["PM2.5", "PM10", "NO₂", "O₃"][
        Math.floor(Math.random() * 4)
      ],
      weather: {
        condition: ["sunny", "cloudy", "rainy"][
          Math.floor(Math.random() * 3)
        ] as "sunny" | "cloudy" | "rainy",
        temperature: Math.floor(Math.random() * 20) + 15,
        windSpeed: Math.floor(Math.random() * 15) + 5,
      },
      confidence: Math.floor(Math.random() * 30) + 70,
    });
  }

  return data;
};

const generateMapLocations = () => {
  const cities = [
    {
      name: "Delhi",
      state: "Delhi",
      coords: [28.6139, 77.209],
    },
    {
      name: "Mumbai",
      state: "Maharashtra",
      coords: [19.076, 72.8777],
    },
    {
      name: "Bangalore",
      state: "Karnataka",
      coords: [12.9716, 77.5946],
    },
    {
      name: "Chennai",
      state: "Tamil Nadu",
      coords: [13.0827, 80.2707],
    },
    {
      name: "Kolkata",
      state: "West Bengal",
      coords: [22.5726, 88.3639],
    },
    {
      name: "Pune",
      state: "Maharashtra",
      coords: [18.5204, 73.8567],
    },
    {
      name: "Ahmedabad",
      state: "Gujarat",
      coords: [23.0225, 72.5714],
    },
    {
      name: "Jaipur",
      state: "Rajasthan",
      coords: [26.9124, 75.7873],
    },
  ];

  return cities.map((city, index) => ({
    id: `loc-${index}`,
    name: city.name,
    coordinates: city.coords as [number, number],
    aqi: Math.floor(Math.random() * 400) + 50,
    type: ["station", "satellite", "predicted"][
      Math.floor(Math.random() * 3)
    ] as "station" | "satellite" | "predicted",
    pollutionSources: [
      {
        type: [
          "traffic",
          "industrial",
          "construction",
          "agricultural",
        ][Math.floor(Math.random() * 4)] as any,
        intensity: ["low", "medium", "high"][
          Math.floor(Math.random() * 3)
        ] as "low" | "medium" | "high",
        distance: Math.floor(Math.random() * 10) + 1,
      },
      {
        type: [
          "traffic",
          "industrial",
          "construction",
          "agricultural",
        ][Math.floor(Math.random() * 4)] as any,
        intensity: ["low", "medium", "high"][
          Math.floor(Math.random() * 3)
        ] as "low" | "medium" | "high",
        distance: Math.floor(Math.random() * 15) + 2,
      },
    ],
  }));
};

export default function App() {
  // State management
  const [selectedLocation, setSelectedLocation] =
    useState<Location | null>(null);
  const [currentAQI, setCurrentAQI] = useState<AQIData | null>(
    null,
  );
  const [trendData, setTrendData] = useState(
    generateTrendData(1),
  );
  const [forecastData, setForecastData] = useState(
    generateForecastData(24),
  );
  const [mapLocations] = useState(generateMapLocations());
  const [selectedMapLocation, setSelectedMapLocation] =
    useState(mapLocations[0]);
  const [timeRange, setTimeRange] = useState<
    "24h" | "7d" | "30d"
  >("24h");
  const [forecastRange, setForecastRange] = useState<
    "24h" | "48h" | "72h"
  >("24h");
  const [mapView, setMapView] = useState<
    "satellite" | "terrain" | "heatmap"
  >("heatmap");
  const [darkMode, setDarkMode] = useState(false);
  const [activeTab, setActiveTab] = useState("dashboard");

  // Alert settings
  const [alertSettings, setAlertSettings] = useState({
    aqiThreshold: 150,
    pm25Threshold: 35,
    enablePushNotifications: true,
    enableEmailAlerts: false,
    alertFrequency: "immediate" as
      | "immediate"
      | "hourly"
      | "daily",
    quietHours: {
      enabled: true,
      start: "22:00",
      end: "08:00",
    },
  });

  // Effects
  useEffect(() => {
    if (selectedLocation) {
      const newAQI = generateMockAQIData(selectedLocation.name);
      setCurrentAQI(newAQI);

      // If the selected location isn't one of the pre-generated map locations,
      // create a temporary map marker so the map shows the correct AQI for
      // the detected location (e.g., "Current Location"). This keeps the
      // map and the app-level current AQI in sync.
      setSelectedMapLocation({
        id: `current-${Date.now()}`,
        name: selectedLocation.name,
        coordinates: selectedLocation.coordinates,
        aqi: newAQI.aqi,
        type: "station",
        pollutionSources: [],
      } as any);
    }
  }, [selectedLocation]);

  useEffect(() => {
    const handleTimeRangeChange = () => {
      const days =
        timeRange === "24h" ? 1 : timeRange === "7d" ? 7 : 30;
      setTrendData(generateTrendData(days));
    };
    handleTimeRangeChange();
  }, [timeRange]);

  useEffect(() => {
    const handleForecastRangeChange = () => {
      const hours =
        forecastRange === "24h"
          ? 24
          : forecastRange === "48h"
            ? 48
            : 72;
      setForecastData(generateForecastData(hours));
    };
    handleForecastRangeChange();
  }, [forecastRange]);

  // Handlers
  const handleRefresh = async () => {
    if (selectedLocation) {
      setCurrentAQI(generateMockAQIData(selectedLocation.name));
    }
    setTrendData(
      generateTrendData(
        timeRange === "24h" ? 1 : timeRange === "7d" ? 7 : 30,
      ),
    );
    setForecastData(
      generateForecastData(
        forecastRange === "24h"
          ? 24
          : forecastRange === "48h"
            ? 48
            : 72,
      ),
    );
  };

  const handleLocationSelect = (location: Location) => {
    setSelectedLocation(location);
    // Also update the map location if it exists
    const mapLocation = mapLocations.find(
      (ml) => ml.name === location.name,
    );
    if (mapLocation) {
      setSelectedMapLocation(mapLocation);
    }
  };

  const handleMapLocationSelect = (location: any) => {
    setSelectedMapLocation(location);
    // Switch to dashboard to show the selected location details
    setActiveTab("dashboard");
  };

  const handleSettingsClick = () => {
    setActiveTab("settings");
  };

  const handleAboutClick = () => {
    setActiveTab("about");
  };

  const handleThemeToggle = () => {
    setDarkMode(!darkMode);
    document.documentElement.classList.toggle("dark");
  };

  return (
    <div
      className={`min-h-screen flex flex-col bg-background ${darkMode ? "dark" : ""}`}
    >
      <Header
        currentAQI={currentAQI?.aqi || 0}
        lastUpdated={
          currentAQI?.timestamp || new Date().toISOString()
        }
        onRefresh={handleRefresh}
        onSettingsClick={handleSettingsClick}
        onAboutClick={handleAboutClick}
        darkMode={darkMode}
        onThemeToggle={handleThemeToggle}
        alertsEnabled={alertSettings.enablePushNotifications}
        pendingAlerts={
          (currentAQI?.aqi ?? 0) > alertSettings.aqiThreshold ? 1 : 0
        }
      />

      <main className="flex-1 container mx-auto px-4 py-6 max-w-[1400px] w-full">
        <Tabs
          value={activeTab}
          onValueChange={setActiveTab}
          className="w-full"
        >
          <TabsList className="grid w-full grid-cols-3 sm:grid-cols-4 lg:grid-cols-8 mb-6">
            <TabsTrigger value="dashboard">
              Dashboard
            </TabsTrigger>
            <TabsTrigger value="trends">Trends</TabsTrigger>
            <TabsTrigger value="forecast">Forecast</TabsTrigger>
            <TabsTrigger value="map">Map</TabsTrigger>
            <TabsTrigger value="weather">Weather</TabsTrigger>
            <TabsTrigger value="routes">Routes</TabsTrigger>
            <TabsTrigger value="debug">Debug</TabsTrigger>
            <TabsTrigger value="settings">Settings</TabsTrigger>
          </TabsList>

          <TabsContent value="dashboard" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-1 space-y-6">
                <LocationSelector
                  selectedLocation={selectedLocation}
                  onLocationSelect={handleLocationSelect}
                />
                {currentAQI && <AQICard data={currentAQI} />}
                <FavoriteCities
                  onLocationSelect={handleLocationSelect}
                  currentLocation={selectedLocation}
                />
              </div>

              <div className="lg:col-span-2 space-y-6">
                {selectedLocation && (
                  <LeafletMap
                    selectedLocation={selectedLocation}
                    aqiLocations={mapLocations}
                    onLocationSelect={handleMapLocationSelect}
                    showInDashboard={true}
                  />
                )}

                <HotspotAlerts />

                {currentAQI && (
                  <HealthRecommendations
                    aqi={currentAQI.aqi}
                    pollutants={currentAQI.pollutants}
                  />
                )}

                <TrendChart
                  data={trendData.slice(-24)}
                  timeRange="24h"
                  onTimeRangeChange={() => {}}
                />
              </div>
            </div>
          </TabsContent>

          <TabsContent value="trends" className="space-y-6">
            <TrendChart
              data={trendData}
              timeRange={timeRange}
              onTimeRangeChange={setTimeRange}
            />
          </TabsContent>

          <TabsContent value="forecast" className="space-y-6">
            <ForecastPanel
              forecasts={forecastData}
              forecastRange={forecastRange}
              onRangeChange={setForecastRange}
            />
          </TabsContent>

          <TabsContent value="map" className="space-y-6">
            <LeafletMap
              selectedLocation={selectedLocation}
              aqiLocations={mapLocations}
              onLocationSelect={handleMapLocationSelect}
              showInDashboard={false}
              height="600px"
            />
            <AQIMap
              locations={mapLocations}
              selectedLocation={selectedMapLocation}
              onLocationSelect={(loc) =>
                setSelectedMapLocation(() => ({
                  id: loc.id,
                  name: loc.name,
                  coordinates: loc.coordinates,
                  aqi: (loc as any).aqi ?? 0,
                  type: (loc as any).type ?? "station",
                  pollutionSources: (loc as any).pollutionSources ?? [],
                }))
              }
              mapView={mapView}
              onMapViewChange={setMapView}
            />
          </TabsContent>

          <TabsContent value="weather" className="space-y-6">
            {currentAQI && (
              <WeatherAQIDashboard
                aqi={currentAQI.aqi}
                weather={currentAQI.weather}
                pollutants={currentAQI.pollutants}
              />
            )}
          </TabsContent>

          <TabsContent value="routes" className="space-y-6">
            <TravelRouteMap />
          </TabsContent>

          <TabsContent value="debug" className="space-y-6">
            <GeolocationDebugger />
          </TabsContent>

          <TabsContent value="settings" className="space-y-6">
            <AlertSettings
              settings={alertSettings}
              onSettingsChange={setAlertSettings}
            />
          </TabsContent>
        </Tabs>

        {activeTab === "about" && (
          <Card className="mt-6">
            <CardContent className="pt-6 space-y-4">
              <div>
                <h2>About Air Quality Monitor</h2>
                <p className="text-muted-foreground mt-2">
                  An intuitive air quality visualizer and
                  forecasting tool designed to bridge the data
                  gap for underserved regions. This application
                  delivers hyperlocal, real-time, and predictive
                  air quality insights—even in small towns and
                  rural areas.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3>Key Features</h3>
                  <ul className="text-sm text-muted-foreground space-y-1 mt-2">
                    <li>
                      • Real-time AQI from ground stations and
                      satellite sources
                    </li>
                    <li>
                      • Historical AQI trends with location
                      filters
                    </li>
                    <li>
                      • 24-72 hour air quality forecasting
                    </li>
                    <li>
                      • Personalized health recommendations
                    </li>
                    <li>
                      • Interactive real maps with Leaflet
                    </li>
                    <li>• Pollution hotspot alerts</li>
                    <li>• Healthy travel route planner</li>
                    <li>
                      • Weather + AQI correlation dashboard
                    </li>
                    <li>• Favorite cities management</li>
                    <li>• Auto location detection</li>
                    <li>• Customizable alert thresholds</li>
                    <li>• Fully responsive design</li>
                  </ul>
                </div>

                <div>
                  <h3>Data Sources</h3>
                  <ul className="text-sm text-muted-foreground space-y-1 mt-2">
                    <li>
                      • IMD (India Meteorological Department)
                    </li>
                    <li>
                      • CPCB (Central Pollution Control Board)
                    </li>
                    <li>• ISRO Satellite Observations</li>
                    <li>• Machine Learning Predictions</li>
                    <li>• Local Weather Station Network</li>
                    <li>• OpenStreetMap for mapping</li>
                  </ul>
                </div>
              </div>

              <div className="pt-4 border-t">
                <p className="text-xs text-muted-foreground">
                  This is a prototype application demonstrating
                  air quality monitoring capabilities. In a
                  production environment, this would integrate
                  with real APIs from IMD, CPCB, and ISRO for
                  live data feeds.
                </p>
              </div>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
}