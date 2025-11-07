import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { Calendar, TrendingUp, TrendingDown, Minus, Cloud, Sun, CloudRain } from "lucide-react";

interface ForecastData {
  date: string;
  time: string;
  aqi: number;
  trend: 'up' | 'down' | 'stable';
  dominantPollutant: string;
  weather: {
    condition: 'sunny' | 'cloudy' | 'rainy';
    temperature: number;
    windSpeed: number;
  };
  confidence: number;
}

interface ForecastPanelProps {
  forecasts: ForecastData[];
  forecastRange: '24h' | '48h' | '72h';
  onRangeChange: (range: '24h' | '48h' | '72h') => void;
}

const getAQICategory = (aqi: number) => {
  if (aqi <= 50) return { label: "Good", color: "bg-green-500 text-white" };
  if (aqi <= 100) return { label: "Satisfactory", color: "bg-green-400 text-white" };
  if (aqi <= 200) return { label: "Moderate", color: "bg-yellow-500 text-white" };
  if (aqi <= 300) return { label: "Poor", color: "bg-orange-500 text-white" };
  if (aqi <= 400) return { label: "Very Poor", color: "bg-red-500 text-white" };
  return { label: "Severe", color: "bg-red-800 text-white" };
};

const getTrendIcon = (trend: string) => {
  switch (trend) {
    case 'up': return <TrendingUp className="w-4 h-4 text-red-500" />;
    case 'down': return <TrendingDown className="w-4 h-4 text-green-500" />;
    default: return <Minus className="w-4 h-4 text-gray-500" />;
  }
};

const getWeatherIcon = (condition: string) => {
  switch (condition) {
    case 'sunny': return <Sun className="w-4 h-4 text-yellow-500" />;
    case 'cloudy': return <Cloud className="w-4 h-4 text-gray-500" />;
    case 'rainy': return <CloudRain className="w-4 h-4 text-blue-500" />;
    default: return <Cloud className="w-4 h-4 text-gray-500" />;
  }
};

export function ForecastPanel({ forecasts, forecastRange, onRangeChange }: ForecastPanelProps) {
  const isToday = (dateString: string) => {
    const today = new Date().toDateString();
    const forecastDate = new Date(dateString).toDateString();
    return today === forecastDate;
  };

  const isTomorrow = (dateString: string) => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const forecastDate = new Date(dateString).toDateString();
    return tomorrow.toDateString() === forecastDate;
  };

  const formatDate = (dateString: string) => {
    if (isToday(dateString)) return "Today";
    if (isTomorrow(dateString)) return "Tomorrow";
    return new Date(dateString).toLocaleDateString('en-US', { 
      weekday: 'short', 
      month: 'short', 
      day: 'numeric' 
    });
  };

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <CardTitle className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-blue-500" />
            AQI Forecast
          </CardTitle>
          <div className="flex gap-1 flex-wrap">
            {(['24h', '48h', '72h'] as const).map((range) => (
              <Badge
                key={range}
                variant={forecastRange === range ? "default" : "outline"}
                className="cursor-pointer"
                onClick={() => onRangeChange(range)}
              >
                {range}
              </Badge>
            ))}
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {forecasts.map((forecast, index) => {
            const category = getAQICategory(forecast.aqi);
            return (
              <div key={index} className="flex flex-col sm:flex-row sm:items-center justify-between p-3 bg-secondary/50 rounded-lg gap-3">
                <div className="flex items-center gap-3">
                  <div className="text-center min-w-[60px]">
                    <div className="text-sm font-medium">{formatDate(forecast.date)}</div>
                    <div className="text-xs text-muted-foreground">{forecast.time}</div>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <Badge className={`${category.color} border-none text-xs px-2`}>
                      {forecast.aqi}
                    </Badge>
                    {getTrendIcon(forecast.trend)}
                  </div>
                </div>

                <div className="flex items-center gap-2 sm:gap-4 flex-wrap">
                  <div className="text-center">
                    <div className="text-xs text-muted-foreground">Pollutant</div>
                    <div className="text-sm font-medium">{forecast.dominantPollutant}</div>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    {getWeatherIcon(forecast.weather.condition)}
                    <div className="text-center">
                      <div className="text-sm font-medium">{forecast.weather.temperature}°C</div>
                      <div className="text-xs text-muted-foreground">
                        {forecast.weather.windSpeed} km/h
                      </div>
                    </div>
                  </div>

                  <div className="text-center">
                    <div className="text-xs text-muted-foreground">Confidence</div>
                    <div className="text-sm font-medium">{forecast.confidence}%</div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-4 pt-4 border-t">
          <div className="text-xs text-muted-foreground space-y-1">
            <p>
              <strong>Forecast Model:</strong> Combined satellite data, meteorological conditions, 
              and machine learning predictions from IMD/CPCB sources.
            </p>
            <p>
              <strong>Accuracy:</strong> 24h: ~85%, 48h: ~75%, 72h: ~65%. 
              Confidence levels may vary based on weather stability.
            </p>
          </div>
        </div>

        <div className="mt-3 grid grid-cols-3 gap-2 sm:gap-4 text-center">
          <div>
            <div className="text-sm font-medium text-green-600">
              {forecasts.filter(f => f.aqi <= 100).length}
            </div>
            <div className="text-xs text-muted-foreground">Good/Satisfactory</div>
          </div>
          <div>
            <div className="text-sm font-medium text-yellow-600">
              {forecasts.filter(f => f.aqi > 100 && f.aqi <= 200).length}
            </div>
            <div className="text-xs text-muted-foreground">Moderate</div>
          </div>
          <div>
            <div className="text-sm font-medium text-red-600">
              {forecasts.filter(f => f.aqi > 200).length}
            </div>
            <div className="text-xs text-muted-foreground">Poor/Severe</div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}