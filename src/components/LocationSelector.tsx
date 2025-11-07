import { useState, useEffect, useRef } from "react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Card, CardContent } from "./ui/card";
import { MapPin, Search, Navigation } from "lucide-react";

interface Location {
  id: string;
  name: string;
  state: string;
  coordinates: [number, number];
  type: 'metro' | 'city' | 'town' | 'rural';
}

interface LocationSelectorProps {
  selectedLocation: Location | null;
  onLocationSelect: (location: Location) => void;
}

const mockLocations: Location[] = [
  { id: '1', name: 'Delhi', state: 'Delhi', coordinates: [28.6139, 77.2090], type: 'metro' },
  { id: '2', name: 'Mumbai', state: 'Maharashtra', coordinates: [19.0760, 72.8777], type: 'metro' },
  { id: '3', name: 'Bangalore', state: 'Karnataka', coordinates: [12.9716, 77.5946], type: 'metro' },
  { id: '4', name: 'Chennai', state: 'Tamil Nadu', coordinates: [13.0827, 80.2707], type: 'metro' },
  { id: '5', name: 'Kolkata', state: 'West Bengal', coordinates: [22.5726, 88.3639], type: 'metro' },
  { id: '6', name: 'Pune', state: 'Maharashtra', coordinates: [18.5204, 73.8567], type: 'city' },
  { id: '7', name: 'Ahmedabad', state: 'Gujarat', coordinates: [23.0225, 72.5714], type: 'city' },
  { id: '8', name: 'Jaipur', state: 'Rajasthan', coordinates: [26.9124, 75.7873], type: 'city' },
  { id: '9', name: 'Lucknow', state: 'Uttar Pradesh', coordinates: [26.8467, 80.9462], type: 'city' },
  { id: '10', name: 'Kanpur', state: 'Uttar Pradesh', coordinates: [26.4499, 80.3319], type: 'city' },
  { id: '11', name: 'Nagpur', state: 'Maharashtra', coordinates: [21.1458, 79.0882], type: 'city' },
  { id: '12', name: 'Indore', state: 'Madhya Pradesh', coordinates: [22.7196, 75.8577], type: 'city' },
  { id: '13', name: 'Bhopal', state: 'Madhya Pradesh', coordinates: [23.2599, 77.4126], type: 'city' },
  { id: '14', name: 'Visakhapatnam', state: 'Andhra Pradesh', coordinates: [17.6868, 83.2185], type: 'city' },
  { id: '15', name: 'Patna', state: 'Bihar', coordinates: [25.5941, 85.1376], type: 'city' },
];

export function LocationSelector({ selectedLocation, onLocationSelect }: LocationSelectorProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [isLocating, setIsLocating] = useState(false);
  const suggestionsRef = useRef<HTMLDivElement>(null);

  const filteredLocations = mockLocations.filter(location =>
    location.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    location.state.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Close suggestions when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (suggestionsRef.current && !suggestionsRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleLocationSelect = (location: Location) => {
    onLocationSelect(location);
    setSearchTerm("");
    setShowSuggestions(false);
  };

  const handleCurrentLocation = async () => {
    // Check if geolocation is supported
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser');
      return;
    }

    // Check if we're on HTTPS or localhost
    const isSecureContext = window.isSecureContext;
    console.log('🔒 Secure Context (HTTPS/localhost):', isSecureContext);
    console.log('🌐 Current URL:', window.location.href);
    
    if (!isSecureContext) {
      alert('⚠️ Geolocation requires HTTPS!\n\nYour app is not running on a secure connection (HTTPS). Most browsers block geolocation on HTTP.\n\nPlease use HTTPS or test on localhost.');
      return;
    }

    // Check permission state
    try {
      const permissionStatus = await navigator.permissions.query({ name: 'geolocation' as PermissionName });
      console.log('📍 Permission Status:', permissionStatus.state);
      
      if (permissionStatus.state === 'denied') {
        const instructions = getBrowserInstructions();
        alert(`🚫 Location Access Blocked\n\nLocation permission is permanently denied in your browser.\n\n${instructions}\n\nAfter enabling, please refresh the page.`);
        return;
      }
    } catch (err) {
      console.log('⚠️ Could not check permission status (this is OK on some browsers):', err);
    }

    setIsLocating(true);
    console.log('📡 Requesting location...');

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        console.log('✅ Location acquired:', { latitude, longitude });
        console.log('📊 Accuracy:', position.coords.accuracy, 'meters');
        
        const currentLoc: Location = {
          id: 'current',
          name: 'Current Location',
          state: 'Detected',
          coordinates: [latitude, longitude],
          type: 'city'
        };
        onLocationSelect(currentLoc);
        setIsLocating(false);
      },
      (error) => {
        let errorMessage = 'Could not get your location. ';
        let detailedMessage = '';
        
        console.error('❌ Geolocation error:', error);
        console.error('Error code:', error.code);
        console.error('Error message:', error.message);
        
        switch(error.code) {
          case error.PERMISSION_DENIED:
            errorMessage += 'Location permission was denied.';
            detailedMessage = getBrowserInstructions();
            break;
          case error.POSITION_UNAVAILABLE:
            errorMessage += 'Location information is unavailable. This might be due to GPS/network issues.';
            detailedMessage = 'Try:\n• Enabling GPS/Location Services on your device\n• Checking your internet connection\n• Moving to a location with better GPS signal';
            break;
          case error.TIMEOUT:
            errorMessage += 'Location request timed out.';
            detailedMessage = 'The request took too long. Please try again.';
            break;
          default:
            errorMessage += 'An unknown error occurred.';
            detailedMessage = `Error: ${error.message}`;
        }
        
        // Fallback to mock location
        const currentLoc: Location = {
          id: 'current',
          name: 'Delhi (Default)',
          state: 'Delhi',
          coordinates: [28.6139, 77.2090],
          type: 'metro'
        };
        onLocationSelect(currentLoc);
        setIsLocating(false);
        
        // Show user-friendly message
        alert(`${errorMessage}\n\n${detailedMessage}\n\nUsing Delhi as default location for now.`);
      },
      {
        enableHighAccuracy: true, // Changed to true for better accuracy
        timeout: 15000, // Increased timeout
        maximumAge: 0 // Don't use cached position
      }
    );
  };

  const getBrowserInstructions = () => {
    const userAgent = navigator.userAgent.toLowerCase();
    
    if (userAgent.includes('chrome') && !userAgent.includes('edg')) {
      return 'Chrome: Click the 🔒 or ⓘ icon in the address bar → Site settings → Location → Allow';
    } else if (userAgent.includes('firefox')) {
      return 'Firefox: Click the ⓘ icon in the address bar → Permissions → Location → Allow';
    } else if (userAgent.includes('safari')) {
      return 'Safari: Safari menu → Settings for This Website → Location → Allow';
    } else if (userAgent.includes('edg')) {
      return 'Edge: Click the 🔒 icon in the address bar → Permissions → Location → Allow';
    } else {
      return 'Check your browser\'s address bar for a location icon or settings menu to allow location access.';
    }
  };

  return (
    <div className="space-y-4" ref={suggestionsRef}>
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
          <Input
            placeholder="Search for a city or location..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setShowSuggestions(true);
            }}
            className="pl-10"
            onFocus={() => setShowSuggestions(true)}
          />
        </div>
        <Button
          variant="outline"
          size="icon"
          onClick={handleCurrentLocation}
          title="Use current location"
          disabled={isLocating}
        >
          <Navigation className={`w-4 h-4 ${isLocating ? 'animate-pulse' : ''}`} />
        </Button>
      </div>

      {selectedLocation && (
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-primary" />
              <span className="font-medium">{selectedLocation.name}</span>
              <span className="text-sm text-muted-foreground">• {selectedLocation.state}</span>
              <span className="text-xs bg-secondary px-2 py-1 rounded-full">
                {selectedLocation.type}
              </span>
            </div>
          </CardContent>
        </Card>
      )}

      {showSuggestions && searchTerm && (
        <Card className="absolute z-10 w-full max-h-60 overflow-y-auto">
          <CardContent className="p-2">
            {filteredLocations.length > 0 ? (
              <div className="space-y-1">
                {filteredLocations.slice(0, 8).map((location) => (
                  <button
                    key={location.id}
                    className="w-full text-left p-2 hover:bg-secondary rounded-md flex items-center gap-2"
                    onClick={() => handleLocationSelect(location)}
                  >
                    <MapPin className="w-4 h-4 text-muted-foreground" />
                    <div>
                      <div className="font-medium text-sm">{location.name}</div>
                      <div className="text-xs text-muted-foreground">
                        {location.state} • {location.type}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground p-2">No locations found</p>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}