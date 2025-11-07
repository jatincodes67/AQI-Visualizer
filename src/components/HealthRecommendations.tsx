import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { Alert, AlertDescription } from "./ui/alert";
import { 
  Heart, 
  Users, 
  Baby, 
  Bike, 
  Home, 
  Shield, 
  Wind,
  AlertTriangle,
  CheckCircle,
  Info
} from "lucide-react";

interface HealthRecommendationsProps {
  aqi: number;
  pollutants: {
    pm25: number;
    pm10: number;
    no2: number;
    o3: number;
  };
}

const getHealthCategory = (aqi: number) => {
  if (aqi <= 50) return {
    level: "Good",
    color: "text-green-600",
    bgColor: "bg-green-50",
    icon: CheckCircle,
    riskLevel: "low"
  };
  if (aqi <= 100) return {
    level: "Satisfactory", 
    color: "text-green-500",
    bgColor: "bg-green-50",
    icon: CheckCircle,
    riskLevel: "low"
  };
  if (aqi <= 200) return {
    level: "Moderate",
    color: "text-yellow-600",
    bgColor: "bg-yellow-50",
    icon: Info,
    riskLevel: "moderate"
  };
  if (aqi <= 300) return {
    level: "Poor",
    color: "text-orange-600",
    bgColor: "bg-orange-50",
    icon: AlertTriangle,
    riskLevel: "high"
  };
  if (aqi <= 400) return {
    level: "Very Poor",
    color: "text-red-600",
    bgColor: "bg-red-50",
    icon: AlertTriangle,
    riskLevel: "very-high"
  };
  return {
    level: "Severe",
    color: "text-red-800",
    bgColor: "bg-red-100",
    icon: AlertTriangle,
    riskLevel: "severe"
  };
};

const getRecommendations = (aqi: number, pollutants: any) => {
  const recommendations = {
    general: [] as string[],
    outdoor: [] as string[],
    indoor: [] as string[],
    vulnerable: [] as string[]
  };

  if (aqi <= 50) {
    recommendations.general.push("Air quality is good. Enjoy outdoor activities!");
    recommendations.outdoor.push("Perfect for jogging, cycling, and outdoor sports");
    recommendations.indoor.push("No special precautions needed");
    recommendations.vulnerable.push("Safe for all groups including children and elderly");
  } else if (aqi <= 100) {
    recommendations.general.push("Air quality is acceptable for most people");
    recommendations.outdoor.push("Generally safe for outdoor activities");
    recommendations.indoor.push("Keep windows open for natural ventilation");
    recommendations.vulnerable.push("Sensitive individuals may experience minor symptoms");
  } else if (aqi <= 200) {
    recommendations.general.push("Consider reducing prolonged outdoor activities");
    recommendations.outdoor.push("Limit intense outdoor exercises during peak hours");
    recommendations.indoor.push("Consider using air purifiers if available");
    recommendations.vulnerable.push("Children, elderly, and people with respiratory conditions should be cautious");
  } else if (aqi <= 300) {
    recommendations.general.push("Avoid prolonged outdoor exposure");
    recommendations.outdoor.push("Wear N95 masks when going outside");
    recommendations.indoor.push("Keep windows closed and use air purifiers");
    recommendations.vulnerable.push("High-risk groups should avoid outdoor activities");
  } else if (aqi <= 400) {
    recommendations.general.push("Minimize outdoor activities");
    recommendations.outdoor.push("Essential outdoor activities only with proper masks");
    recommendations.indoor.push("Seal gaps around doors and windows");
    recommendations.vulnerable.push("Stay indoors and seek medical advice if symptoms persist");
  } else {
    recommendations.general.push("Avoid all outdoor activities");
    recommendations.outdoor.push("Emergency outdoor activities only with respirators");
    recommendations.indoor.push("Use multiple air purifiers and stay in sealed rooms");
    recommendations.vulnerable.push("Immediate medical attention if experiencing symptoms");
  }

  // Add pollutant-specific recommendations
  if (pollutants.pm25 > 60) {
    recommendations.general.push("High PM2.5 levels detected - use air purifiers");
  }
  if (pollutants.pm10 > 100) {
    recommendations.general.push("High PM10 levels - avoid dusty areas");
  }
  if (pollutants.no2 > 80) {
    recommendations.general.push("High NO₂ levels - stay away from traffic");
  }
  if (pollutants.o3 > 100) {
    recommendations.general.push("High Ozone levels - avoid outdoor activities during midday");
  }

  return recommendations;
};

export function HealthRecommendations({ aqi, pollutants }: HealthRecommendationsProps) {
  const healthCategory = getHealthCategory(aqi);
  const recommendations = getRecommendations(aqi, pollutants);
  const IconComponent = healthCategory.icon;

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2">
          <Heart className="w-5 h-5 text-red-500" />
          Health Recommendations
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <Alert className={`${healthCategory.bgColor} border-none`}>
          <IconComponent className={`w-4 h-4 ${healthCategory.color}`} />
          <AlertDescription className={healthCategory.color}>
            <span className="font-medium">Air Quality: {healthCategory.level}</span>
            <br />
            {recommendations.general[0]}
          </AlertDescription>
        </Alert>

        <div className="grid gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Bike className="w-4 h-4 text-blue-600" />
              <h4 className="font-medium">Outdoor Activities</h4>
            </div>
            <ul className="text-sm text-muted-foreground space-y-1">
              {recommendations.outdoor.map((rec, index) => (
                <li key={index} className="flex items-start gap-2">
                  <div className="w-1 h-1 bg-blue-600 rounded-full mt-2 flex-shrink-0"></div>
                  {rec}
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Home className="w-4 h-4 text-green-600" />
              <h4 className="font-medium">Indoor Precautions</h4>
            </div>
            <ul className="text-sm text-muted-foreground space-y-1">
              {recommendations.indoor.map((rec, index) => (
                <li key={index} className="flex items-start gap-2">
                  <div className="w-1 h-1 bg-green-600 rounded-full mt-2 flex-shrink-0"></div>
                  {rec}
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-orange-600" />
              <h4 className="font-medium">Vulnerable Groups</h4>
            </div>
            <ul className="text-sm text-muted-foreground space-y-1">
              {recommendations.vulnerable.map((rec, index) => (
                <li key={index} className="flex items-start gap-2">
                  <div className="w-1 h-1 bg-orange-600 rounded-full mt-2 flex-shrink-0"></div>
                  {rec}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="pt-4 border-t">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <h4 className="text-sm font-medium">Protective Measures</h4>
              <div className="flex flex-wrap gap-2">
                {aqi > 100 && (
                  <Badge variant="outline" className="text-xs">
                    <Shield className="w-3 h-3 mr-1" />
                    Use Mask
                  </Badge>
                )}
                {aqi > 200 && (
                  <Badge variant="outline" className="text-xs">
                    <Wind className="w-3 h-3 mr-1" />
                    Air Purifier
                  </Badge>
                )}
                {aqi > 150 && (
                  <Badge variant="outline" className="text-xs">
                    <Baby className="w-3 h-3 mr-1" />
                    Protect Children
                  </Badge>
                )}
              </div>
            </div>
            
            <div className="space-y-2">
              <h4 className="text-sm font-medium">Risk Level</h4>
              <Badge 
                variant="outline" 
                className={`${healthCategory.color} ${healthCategory.bgColor} border-none`}
              >
                {healthCategory.level}
              </Badge>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}