import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Switch } from "./ui/switch";
import { Badge } from "./ui/badge";
import { Separator } from "./ui/separator";
import { Bell, AlertTriangle, Settings, Save } from "lucide-react";

interface AlertSettingsProps {
  settings: {
    aqiThreshold: number;
    pm25Threshold: number;
    enablePushNotifications: boolean;
    enableEmailAlerts: boolean;
    alertFrequency: 'immediate' | 'hourly' | 'daily';
    quietHours: {
      enabled: boolean;
      start: string;
      end: string;
    };
  };
  onSettingsChange: (settings: any) => void;
}

export function AlertSettings({ settings, onSettingsChange }: AlertSettingsProps) {
  const [localSettings, setLocalSettings] = useState(settings);
  const [hasChanges, setHasChanges] = useState(false);

  const updateSetting = (key: string, value: any) => {
    setLocalSettings(prev => ({
      ...prev,
      [key]: value
    }));
    setHasChanges(true);
  };

  const updateQuietHours = (key: string, value: any) => {
    setLocalSettings(prev => ({
      ...prev,
      quietHours: {
        ...prev.quietHours,
        [key]: value
      }
    }));
    setHasChanges(true);
  };

  const saveSettings = () => {
    onSettingsChange(localSettings);
    setHasChanges(false);
  };

  const getThresholdCategory = (threshold: number) => {
    if (threshold <= 50) return { label: "Good", color: "bg-green-500" };
    if (threshold <= 100) return { label: "Satisfactory", color: "bg-green-400" };
    if (threshold <= 200) return { label: "Moderate", color: "bg-yellow-500" };
    if (threshold <= 300) return { label: "Poor", color: "bg-orange-500" };
    if (threshold <= 400) return { label: "Very Poor", color: "bg-red-500" };
    return { label: "Severe", color: "bg-red-800" };
  };

  const aqiCategory = getThresholdCategory(localSettings.aqiThreshold);

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2">
          <Bell className="w-5 h-5 text-blue-500" />
          Alert Settings
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* AQI Threshold */}
        <div className="space-y-3">
          <Label htmlFor="aqi-threshold">AQI Alert Threshold</Label>
          <div className="flex items-center gap-3">
            <Input
              id="aqi-threshold"
              type="number"
              min="0"
              max="500"
              value={localSettings.aqiThreshold}
              onChange={(e) => updateSetting('aqiThreshold', parseInt(e.target.value) || 0)}
              className="w-24"
            />
            <Badge className={`${aqiCategory.color} text-white border-none`}>
              {aqiCategory.label}
            </Badge>
            <span className="text-sm text-muted-foreground">
              Alert when AQI exceeds this value
            </span>
          </div>
        </div>

        {/* PM2.5 Threshold */}
        <div className="space-y-3">
          <Label htmlFor="pm25-threshold">PM2.5 Alert Threshold (μg/m³)</Label>
          <div className="flex items-center gap-3">
            <Input
              id="pm25-threshold"
              type="number"
              min="0"
              max="200"
              value={localSettings.pm25Threshold}
              onChange={(e) => updateSetting('pm25Threshold', parseInt(e.target.value) || 0)}
              className="w-24"
            />
            <span className="text-sm text-muted-foreground">
              WHO recommended: 15 μg/m³ (24-hour average)
            </span>
          </div>
        </div>

        <Separator />

        {/* Notification Preferences */}
        <div className="space-y-4">
          <h4 className="font-medium flex items-center gap-2">
            <AlertTriangle className="w-4 h-4" />
            Notification Preferences
          </h4>
          
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="push-notifications">Push Notifications</Label>
                <p className="text-sm text-muted-foreground">
                  Real-time alerts on your device
                </p>
              </div>
              <Switch
                id="push-notifications"
                checked={localSettings.enablePushNotifications}
                onCheckedChange={(checked) => updateSetting('enablePushNotifications', checked)}
              />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="email-alerts">Email Alerts</Label>
                <p className="text-sm text-muted-foreground">
                  Detailed reports via email
                </p>
              </div>
              <Switch
                id="email-alerts"
                checked={localSettings.enableEmailAlerts}
                onCheckedChange={(checked) => updateSetting('enableEmailAlerts', checked)}
              />
            </div>
          </div>
        </div>

        {/* Alert Frequency */}
        <div className="space-y-3">
          <Label>Alert Frequency</Label>
          <div className="grid grid-cols-3 gap-2">
            {(['immediate', 'hourly', 'daily'] as const).map((frequency) => (
              <Badge
                key={frequency}
                variant={localSettings.alertFrequency === frequency ? "default" : "outline"}
                className="cursor-pointer justify-center py-2"
                onClick={() => updateSetting('alertFrequency', frequency)}
              >
                {frequency.charAt(0).toUpperCase() + frequency.slice(1)}
              </Badge>
            ))}
          </div>
        </div>

        {/* Quiet Hours */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <Label htmlFor="quiet-hours">Quiet Hours</Label>
              <p className="text-sm text-muted-foreground">
                Suppress notifications during specified hours
              </p>
            </div>
            <Switch
              id="quiet-hours"
              checked={localSettings.quietHours.enabled}
              onCheckedChange={(checked) => updateQuietHours('enabled', checked)}
            />
          </div>
          
          {localSettings.quietHours.enabled && (
            <div className="flex items-center gap-3 ml-6">
              <div className="flex items-center gap-2">
                <Label htmlFor="quiet-start" className="text-sm">From</Label>
                <Input
                  id="quiet-start"
                  type="time"
                  value={localSettings.quietHours.start}
                  onChange={(e) => updateQuietHours('start', e.target.value)}
                  className="w-32"
                />
              </div>
              <div className="flex items-center gap-2">
                <Label htmlFor="quiet-end" className="text-sm">To</Label>
                <Input
                  id="quiet-end"
                  type="time"
                  value={localSettings.quietHours.end}
                  onChange={(e) => updateQuietHours('end', e.target.value)}
                  className="w-32"
                />
              </div>
            </div>
          )}
        </div>

        <Separator />

        {/* Save Button */}
        <div className="flex items-center justify-between">
          <div className="text-sm text-muted-foreground">
            {hasChanges ? "You have unsaved changes" : "Settings are up to date"}
          </div>
          <Button 
            onClick={saveSettings} 
            disabled={!hasChanges}
            className="flex items-center gap-2"
          >
            <Save className="w-4 h-4" />
            Save Settings
          </Button>
        </div>

        {/* Alert Preview */}
        <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
          <div className="flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-blue-600 mt-0.5" />
            <div className="text-sm">
              <div className="font-medium text-blue-800">Alert Preview</div>
              <div className="text-blue-700 mt-1">
                You'll receive {localSettings.alertFrequency} notifications when AQI exceeds {localSettings.aqiThreshold} 
                or PM2.5 exceeds {localSettings.pm25Threshold} μg/m³
                {localSettings.quietHours.enabled && 
                  ` (except during quiet hours: ${localSettings.quietHours.start} - ${localSettings.quietHours.end})`
                }.
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}