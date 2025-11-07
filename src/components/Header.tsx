import { useState } from "react";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { 
  Menu, 
  Bell, 
  Settings, 
  RefreshCw, 
  Info,
  Moon,
  Sun,
  Download
} from "lucide-react";

interface HeaderProps {
  currentAQI: number;
  lastUpdated: string;
  onRefresh: () => void;
  onSettingsClick: () => void;
  onAboutClick: () => void;
  darkMode: boolean;
  onThemeToggle: () => void;
  alertsEnabled: boolean;
  pendingAlerts: number;
}

const getAQIStatus = (aqi: number) => {
  if (aqi <= 50) return { status: "Good", color: "bg-green-500" };
  if (aqi <= 100) return { status: "Satisfactory", color: "bg-green-400" };
  if (aqi <= 200) return { status: "Moderate", color: "bg-yellow-500" };
  if (aqi <= 300) return { status: "Poor", color: "bg-orange-500" };
  if (aqi <= 400) return { status: "Very Poor", color: "bg-red-500" };
  return { status: "Severe", color: "bg-red-800" };
};

export function Header({
  currentAQI,
  lastUpdated,
  onRefresh,
  onSettingsClick,
  onAboutClick,
  darkMode,
  onThemeToggle,
  alertsEnabled,
  pendingAlerts
}: HeaderProps) {
  const [isRefreshing, setIsRefreshing] = useState(false);
  
  const aqiStatus = getAQIStatus(currentAQI);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await onRefresh();
    setTimeout(() => setIsRefreshing(false), 1000);
  };

  const handleExportData = () => {
    // Mock export functionality
    const data = {
      currentAQI,
      lastUpdated,
      timestamp: new Date().toISOString()
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `aqi-data-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <header className="border-b bg-card/50 backdrop-blur supports-[backdrop-filter]:bg-card/30">
      <div className="container mx-auto px-4 py-3">
        <div className="flex items-center justify-between">
          {/* Logo and Title */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-green-500 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">AQ</span>
              </div>
              <div>
                <h1 className="text-lg font-semibold">Air Quality Monitor</h1>
                <p className="text-xs text-muted-foreground">
                  Real-time • Predictive • Hyperlocal
                </p>
              </div>
            </div>
          </div>

          {/* Current Status */}
          <div className="hidden md:flex items-center gap-4">
            <div className="text-center">
              <div className="flex items-center gap-2">
                <Badge className={`${aqiStatus.color} text-white border-none`}>
                  AQI {currentAQI}
                </Badge>
                <span className="text-sm font-medium">{aqiStatus.status}</span>
              </div>
              <p className="text-xs text-muted-foreground">
                Updated: {new Date(lastUpdated).toLocaleTimeString()}
              </p>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2">
            {/* Notifications */}
            <div className="relative">
              <Button
                variant="ghost"
                size="icon"
                className={alertsEnabled ? "text-blue-600" : "text-muted-foreground"}
              >
                <Bell className="w-4 h-4" />
              </Button>
              {pendingAlerts > 0 && (
                <Badge className="absolute -top-2 -right-2 bg-red-500 text-white text-xs w-5 h-5 rounded-full p-0 flex items-center justify-center">
                  {pendingAlerts}
                </Badge>
              )}
            </div>

            {/* Refresh */}
            <Button
              variant="ghost"
              size="icon"
              onClick={handleRefresh}
              disabled={isRefreshing}
              title="Refresh data"
            >
              <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
            </Button>

            {/* Export */}
            <Button
              variant="ghost"
              size="icon"
              onClick={handleExportData}
              title="Export data"
            >
              <Download className="w-4 h-4" />
            </Button>

            {/* Theme Toggle */}
            <Button
              variant="ghost"
              size="icon"
              onClick={onThemeToggle}
              title={`Switch to ${darkMode ? 'light' : 'dark'} mode`}
            >
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </Button>

            {/* Settings */}
            <Button
              variant="ghost"
              size="icon"
              onClick={onSettingsClick}
              title="Settings"
            >
              <Settings className="w-4 h-4" />
            </Button>

            {/* About */}
            <Button
              variant="ghost"
              size="icon"
              onClick={onAboutClick}
              title="About"
            >
              <Info className="w-4 h-4" />
            </Button>

            {/* Mobile Menu */}
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden"
            >
              <Menu className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Mobile Status Bar */}
        <div className="md:hidden mt-3 pt-3 border-t">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Badge className={`${aqiStatus.color} text-white border-none`}>
                AQI {currentAQI}
              </Badge>
              <span className="text-sm font-medium">{aqiStatus.status}</span>
            </div>
            <p className="text-xs text-muted-foreground">
              {new Date(lastUpdated).toLocaleTimeString()}
            </p>
          </div>
        </div>
      </div>
    </header>
  );
}