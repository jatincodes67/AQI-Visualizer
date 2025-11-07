import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart } from "recharts";
import { Badge } from "./ui/badge";

interface TrendDataPoint {
  timestamp: string;
  aqi: number;
  pm25: number;
  pm10: number;
  no2: number;
  o3: number;
}

interface TrendChartProps {
  data: TrendDataPoint[];
  timeRange: '24h' | '7d' | '30d';
  onTimeRangeChange: (range: '24h' | '7d' | '30d') => void;
}

const getAQIColor = (aqi: number) => {
  if (aqi <= 50) return "#22c55e";
  if (aqi <= 100) return "#84cc16";
  if (aqi <= 200) return "#eab308";
  if (aqi <= 300) return "#f97316";
  if (aqi <= 400) return "#ef4444";
  return "#7f1d1d";
};

export function TrendChart({ data, timeRange, onTimeRangeChange }: TrendChartProps) {
  const formatXAxis = (timestamp: string) => {
    const date = new Date(timestamp);
    if (timeRange === '24h') {
      return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    } else if (timeRange === '7d') {
      return date.toLocaleDateString('en-US', { weekday: 'short' });
    } else {
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }
  };

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-card border rounded-lg p-3 shadow-lg">
          <p className="font-medium">{new Date(label).toLocaleString()}</p>
          <div className="space-y-1 mt-2">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full" style={{ backgroundColor: getAQIColor(data.aqi) }}></div>
              <span className="text-sm">AQI: {data.aqi}</span>
            </div>
            <div className="text-xs text-muted-foreground space-y-1">
              <div>PM2.5: {data.pm25} μg/m³</div>
              <div>PM10: {data.pm10} μg/m³</div>
              <div>NO₂: {data.no2} μg/m³</div>
              <div>O₃: {data.o3} μg/m³</div>
            </div>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <CardTitle>AQI Trends</CardTitle>
          <div className="flex gap-1 flex-wrap">
            {(['24h', '7d', '30d'] as const).map((range) => (
              <Badge
                key={range}
                variant={timeRange === range ? "default" : "outline"}
                className="cursor-pointer"
                onClick={() => onTimeRangeChange(range)}
              >
                {range}
              </Badge>
            ))}
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data}>
              <defs>
                <linearGradient id="aqiGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
              <XAxis 
                dataKey="timestamp" 
                tickFormatter={formatXAxis}
                className="text-xs"
              />
              <YAxis 
                domain={[0, 'dataMax + 50']}
                className="text-xs"
              />
              <Tooltip content={<CustomTooltip />} />
              <Area
                type="monotone"
                dataKey="aqi"
                stroke="#3b82f6"
                strokeWidth={2}
                fill="url(#aqiGradient)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        
        <div className="mt-4 pt-4 border-t">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 text-sm">
            <div className="text-center">
              <div className="font-medium text-green-600">
                {Math.min(...data.map(d => d.aqi))}
              </div>
              <div className="text-muted-foreground text-xs sm:text-sm">Min AQI</div>
            </div>
            <div className="text-center">
              <div className="font-medium text-red-600">
                {Math.max(...data.map(d => d.aqi))}
              </div>
              <div className="text-muted-foreground text-xs sm:text-sm">Max AQI</div>
            </div>
            <div className="text-center">
              <div className="font-medium text-blue-600">
                {Math.round(data.reduce((sum, d) => sum + d.aqi, 0) / data.length)}
              </div>
              <div className="text-muted-foreground text-xs sm:text-sm">Avg AQI</div>
            </div>
            <div className="text-center">
              <div className="font-medium">
                {data[data.length - 1]?.aqi || 0}
              </div>
              <div className="text-muted-foreground text-xs sm:text-sm">Current</div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}