import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { Thermometer, Wind, Droplets, Eye } from "lucide-react";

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
  };
}

interface AQICardProps {
  data: AQIData;
}

const getAQICategory = (aqi: number) => {
  if (aqi <= 50) return { label: "Good", color: "bg-green-500", textColor: "text-green-700" };
  if (aqi <= 100) return { label: "Satisfactory", color: "bg-green-400", textColor: "text-green-600" };
  if (aqi <= 200) return { label: "Moderate", color: "bg-yellow-500", textColor: "text-yellow-700" };
  if (aqi <= 300) return { label: "Poor", color: "bg-orange-500", textColor: "text-orange-700" };
  if (aqi <= 400) return { label: "Very Poor", color: "bg-red-500", textColor: "text-red-700" };
  return { label: "Severe", color: "bg-red-800", textColor: "text-red-900" };
};

export function AQICard({ data }: AQICardProps) {
  const category = getAQICategory(data.aqi);

  return (
    <Card className="w-full">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg">{data.location}</CardTitle>
          <Badge variant="outline" className={`${category.color} text-white border-none`}>
            {category.label}
          </Badge>
        </div>
        <p className="text-sm text-muted-foreground">
          Last updated: {new Date(data.timestamp).toLocaleString()}
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="text-center">
          <div className={`text-4xl font-bold ${category.textColor}`}>
            {data.aqi}
          </div>
          <p className="text-sm text-muted-foreground">Air Quality Index</p>
        </div>
        
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <h4 className="text-sm font-medium">Key Pollutants (μg/m³)</h4>
            <div className="text-xs space-y-1">
              <div className="flex justify-between">
                <span>PM2.5:</span>
                <span className="font-medium">{data.pollutants.pm25}</span>
              </div>
              <div className="flex justify-between">
                <span>PM10:</span>
                <span className="font-medium">{data.pollutants.pm10}</span>
              </div>
              <div className="flex justify-between">
                <span>NO₂:</span>
                <span className="font-medium">{data.pollutants.no2}</span>
              </div>
              <div className="flex justify-between">
                <span>O₃:</span>
                <span className="font-medium">{data.pollutants.o3}</span>
              </div>
            </div>
          </div>
          
          <div className="space-y-2">
            <h4 className="text-sm font-medium">Weather Conditions</h4>
            <div className="text-xs space-y-1">
              <div className="flex items-center gap-1">
                <Thermometer className="w-3 h-3" />
                <span>{data.weather.temperature}°C</span>
              </div>
              <div className="flex items-center gap-1">
                <Droplets className="w-3 h-3" />
                <span>{data.weather.humidity}%</span>
              </div>
              <div className="flex items-center gap-1">
                <Wind className="w-3 h-3" />
                <span>{data.weather.windSpeed} km/h</span>
              </div>
              <div className="flex items-center gap-1">
                <Eye className="w-3 h-3" />
                <span>{data.weather.visibility} km</span>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}