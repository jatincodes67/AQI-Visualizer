import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { 
  Cloud, 
  Sun, 
  CloudRain, 
  Wind, 
  Droplets, 
  Eye,
  Thermometer,
  Gauge,
  TrendingUp,
  TrendingDown,
  AlertCircle
} from "lucide-react";
import { LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ComposedChart, Bar } from "recharts";

interface WeatherAQIDashboardProps {
  aqi: number;
  weather: {
    temperature: number;
    humidity: number;
    windSpeed: number;
    visibility: number;
    condition?: 'sunny' | 'cloudy' | 'rainy';
  };
  pollutants: {
    pm25: number;
    pm10: number;
    no2: number;
    o3: number;
    co: number;
    so2: number;
  };
}

const mockCombinedData = [
  { time: '00:00', aqi: 120, temp: 18, humidity: 75, wind: 5 },
  { time: '03:00', aqi: 95, temp: 16, humidity: 78, wind: 6 },
  { time: '06:00', aqi: 75, temp: 15, humidity: 82, wind: 8 },
  { time: '09:00', aqi: 85, temp: 22, humidity: 68, wind: 10 },
  { time: '12:00', aqi: 145, temp: 28, humidity: 55, wind: 12 },
  { time: '15:00', aqi: 175, temp: 31, humidity: 48, wind: 15 },
  { time: '18:00', aqi: 195, temp: 27, humidity: 52, wind: 13 },
  { time: '21:00', aqi: 165, temp: 22, humidity: 62, wind: 8 },
];

export function WeatherAQIDashboard({ aqi, weather, pollutants }: WeatherAQIDashboardProps) {
  const getWeatherIcon = () => {
    switch (weather.condition) {
      case 'sunny':
        return <Sun className="w-6 h-6 text-yellow-500" />;
      case 'rainy':
        return <CloudRain className="w-6 h-6 text-blue-500" />;
      default:
        return <Cloud className="w-6 h-6 text-gray-500" />;
    }
  };

  const getAQITrend = () => {
    // Mock trend calculation
    const trend = Math.random() > 0.5 ? 'up' : 'down';
    return trend === 'up' ? (
      <div className="flex items-center gap-1 text-red-600">
        <TrendingUp className="w-4 h-4" />
        <span className="text-xs">Increasing</span>
      </div>
    ) : (
      <div className="flex items-center gap-1 text-green-600">
        <TrendingDown className="w-4 h-4" />
        <span className="text-xs">Improving</span>
      </div>
    );
  };

  const getWeatherImpact = () => {
    let impacts = [];
    
    if (weather.windSpeed < 5) {
      impacts.push({
        icon: Wind,
        text: "Low wind - pollutants may accumulate",
        severity: "warning"
      });
    } else if (weather.windSpeed > 15) {
      impacts.push({
        icon: Wind,
        text: "Strong winds - better air dispersion",
        severity: "positive"
      });
    }

    if (weather.humidity > 70) {
      impacts.push({
        icon: Droplets,
        text: "High humidity - may trap pollutants",
        severity: "warning"
      });
    }

    if (weather.visibility < 5) {
      impacts.push({
        icon: Eye,
        text: "Poor visibility - likely high pollution",
        severity: "alert"
      });
    }

    return impacts;
  };

  const weatherImpacts = getWeatherImpact();

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-card border rounded-lg p-3 shadow-lg">
          <p className="font-medium mb-2">{payload[0].payload.time}</p>
          <div className="space-y-1 text-sm">
            <div className="flex items-center justify-between gap-4">
              <span>AQI:</span>
              <span className="font-medium">{payload[0].value}</span>
            </div>
            <div className="flex items-center justify-between gap-4">
              <span>Temp:</span>
              <span className="font-medium">{payload[1]?.value}°C</span>
            </div>
            <div className="flex items-center justify-between gap-4">
              <span>Wind:</span>
              <span className="font-medium">{payload[0].payload.wind} km/h</span>
            </div>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2">
            {getWeatherIcon()}
            Weather & Air Quality Correlation
          </CardTitle>
        </CardHeader>
        
        <CardContent className="space-y-4">
          {/* Current Conditions Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <Card className="bg-gradient-to-br from-orange-50 to-red-50">
              <CardContent className="pt-4 text-center">
                <Thermometer className="w-5 h-5 mx-auto mb-2 text-orange-600" />
                <div className="text-2xl font-bold">{weather.temperature}°C</div>
                <div className="text-xs text-muted-foreground">Temperature</div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-blue-50 to-cyan-50">
              <CardContent className="pt-4 text-center">
                <Droplets className="w-5 h-5 mx-auto mb-2 text-blue-600" />
                <div className="text-2xl font-bold">{weather.humidity}%</div>
                <div className="text-xs text-muted-foreground">Humidity</div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-green-50 to-teal-50">
              <CardContent className="pt-4 text-center">
                <Wind className="w-5 h-5 mx-auto mb-2 text-green-600" />
                <div className="text-2xl font-bold">{weather.windSpeed}</div>
                <div className="text-xs text-muted-foreground">km/h Wind</div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-purple-50 to-pink-50">
              <CardContent className="pt-4 text-center">
                <Eye className="w-5 h-5 mx-auto mb-2 text-purple-600" />
                <div className="text-2xl font-bold">{weather.visibility}</div>
                <div className="text-xs text-muted-foreground">km Visibility</div>
              </CardContent>
            </Card>
          </div>

          {/* Combined Trend Chart */}
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <h4 className="font-medium">24-Hour Correlation</h4>
                {getAQITrend()}
              </div>
            </CardHeader>
            <CardContent>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={mockCombinedData}>
                    <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                    <XAxis dataKey="time" className="text-xs" />
                    <YAxis yAxisId="left" className="text-xs" />
                    <YAxis yAxisId="right" orientation="right" className="text-xs" />
                    <Tooltip content={<CustomTooltip />} />
                    <Area
                      yAxisId="left"
                      type="monotone"
                      dataKey="aqi"
                      fill="#3b82f6"
                      stroke="#3b82f6"
                      fillOpacity={0.2}
                    />
                    <Line
                      yAxisId="right"
                      type="monotone"
                      dataKey="temp"
                      stroke="#f97316"
                      strokeWidth={2}
                      dot={false}
                    />
                    <Line
                      yAxisId="right"
                      type="monotone"
                      dataKey="wind"
                      stroke="#22c55e"
                      strokeWidth={2}
                      dot={false}
                    />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
              <div className="flex items-center justify-center gap-6 mt-4 text-sm flex-wrap">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-blue-500 rounded"></div>
                  <span>AQI (Left)</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-orange-500 rounded"></div>
                  <span>Temperature (Right)</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-green-500 rounded"></div>
                  <span>Wind Speed (Right)</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Weather Impact Analysis */}
          {weatherImpacts.length > 0 && (
            <Card>
              <CardHeader className="pb-3">
                <h4 className="font-medium flex items-center gap-2">
                  <AlertCircle className="w-4 h-4" />
                  Weather Impact on Air Quality
                </h4>
              </CardHeader>
              <CardContent className="space-y-2">
                {weatherImpacts.map((impact, index) => {
                  const IconComponent = impact.icon;
                  const colorClass = 
                    impact.severity === 'alert' ? 'text-red-600 bg-red-50' :
                    impact.severity === 'warning' ? 'text-yellow-600 bg-yellow-50' :
                    'text-green-600 bg-green-50';
                  
                  return (
                    <div key={index} className={`flex items-center gap-3 p-3 rounded-lg ${colorClass}`}>
                      <IconComponent className="w-4 h-4 flex-shrink-0" />
                      <span className="text-sm">{impact.text}</span>
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          )}

          {/* Pollutant Breakdown */}
          <Card>
            <CardHeader className="pb-3">
              <h4 className="font-medium">Current Pollutant Levels</h4>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {[
                  { name: 'PM2.5', value: pollutants.pm25, unit: 'μg/m³', limit: 60, color: 'bg-red-500' },
                  { name: 'PM10', value: pollutants.pm10, unit: 'μg/m³', limit: 100, color: 'bg-orange-500' },
                  { name: 'NO₂', value: pollutants.no2, unit: 'μg/m³', limit: 80, color: 'bg-yellow-500' },
                  { name: 'O₃', value: pollutants.o3, unit: 'μg/m³', limit: 100, color: 'bg-blue-500' },
                  { name: 'CO', value: pollutants.co, unit: 'mg/m³', limit: 10, color: 'bg-purple-500' },
                  { name: 'SO₂', value: pollutants.so2, unit: 'μg/m³', limit: 80, color: 'bg-pink-500' }
                ].map((pollutant) => {
                  const percentage = Math.min((pollutant.value / pollutant.limit) * 100, 100);
                  const isHigh = percentage > 80;
                  
                  return (
                    <div key={pollutant.name} className="space-y-1">
                      <div className="flex items-center justify-between text-sm">
                        <span className="font-medium">{pollutant.name}</span>
                        <span className={isHigh ? 'text-red-600 font-medium' : 'text-muted-foreground'}>
                          {pollutant.value} {pollutant.unit}
                        </span>
                      </div>
                      <div className="h-2 bg-secondary rounded-full overflow-hidden">
                        <div 
                          className={`h-full ${pollutant.color} transition-all duration-500`}
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </CardContent>
      </Card>
    </div>
  );
}
