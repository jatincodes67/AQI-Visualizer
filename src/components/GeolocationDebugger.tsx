import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { AlertCircle, CheckCircle2, XCircle, Info } from 'lucide-react';

export function GeolocationDebugger() {
  const [diagnostics, setDiagnostics] = useState({
    geolocationSupported: false,
    isSecureContext: false,
    permissionState: 'unknown',
    currentUrl: '',
    userAgent: '',
    platform: '',
  });
  const [testResult, setTestResult] = useState<string | null>(null);
  const [testing, setTesting] = useState(false);

  useEffect(() => {
    runDiagnostics();
  }, []);

  const runDiagnostics = async () => {
    const diag = {
      geolocationSupported: 'geolocation' in navigator,
      isSecureContext: window.isSecureContext,
      permissionState: 'unknown',
      currentUrl: window.location.href,
      userAgent: navigator.userAgent,
      platform: navigator.platform,
    };

    // Try to check permission state
    try {
      const permissionStatus = await navigator.permissions.query({ name: 'geolocation' as PermissionName });
      diag.permissionState = permissionStatus.state;
    } catch (err) {
      diag.permissionState = 'unable to check';
    }

    setDiagnostics(diag);
  };

  const testGeolocation = () => {
    setTesting(true);
    setTestResult(null);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setTestResult(`✅ SUCCESS!\nLatitude: ${position.coords.latitude}\nLongitude: ${position.coords.longitude}\nAccuracy: ${position.coords.accuracy}m`);
        setTesting(false);
      },
      (error) => {
        setTestResult(`❌ ERROR\nCode: ${error.code}\nMessage: ${error.message}`);
        setTesting(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 0
      }
    );
  };

  const getStatusIcon = (status: boolean | string) => {
    if (status === true || status === 'granted' || status === 'prompt') {
      return <CheckCircle2 className="w-4 h-4 text-green-500" />;
    } else if (status === 'denied') {
      return <XCircle className="w-4 h-4 text-red-500" />;
    } else if (status === false) {
      return <XCircle className="w-4 h-4 text-red-500" />;
    }
    return <AlertCircle className="w-4 h-4 text-yellow-500" />;
  };

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Info className="w-5 h-5" />
          Geolocation Diagnostic Tool
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-3">
          <div className="flex items-center justify-between p-3 bg-secondary/50 rounded-lg">
            <span className="text-sm font-medium">Geolocation API Supported</span>
            <div className="flex items-center gap-2">
              {getStatusIcon(diagnostics.geolocationSupported)}
              <Badge variant={diagnostics.geolocationSupported ? "default" : "destructive"}>
                {diagnostics.geolocationSupported ? 'Yes' : 'No'}
              </Badge>
            </div>
          </div>

          <div className="flex items-center justify-between p-3 bg-secondary/50 rounded-lg">
            <span className="text-sm font-medium">Secure Context (HTTPS/localhost)</span>
            <div className="flex items-center gap-2">
              {getStatusIcon(diagnostics.isSecureContext)}
              <Badge variant={diagnostics.isSecureContext ? "default" : "destructive"}>
                {diagnostics.isSecureContext ? 'Yes' : 'No'}
              </Badge>
            </div>
          </div>

          <div className="flex items-center justify-between p-3 bg-secondary/50 rounded-lg">
            <span className="text-sm font-medium">Permission State</span>
            <div className="flex items-center gap-2">
              {getStatusIcon(diagnostics.permissionState)}
              <Badge 
                variant={
                  diagnostics.permissionState === 'granted' ? 'default' : 
                  diagnostics.permissionState === 'denied' ? 'destructive' : 
                  'secondary'
                }
              >
                {diagnostics.permissionState}
              </Badge>
            </div>
          </div>

          <div className="p-3 bg-secondary/50 rounded-lg space-y-2">
            <div className="text-sm font-medium">Current URL:</div>
            <div className="text-xs text-muted-foreground break-all">{diagnostics.currentUrl}</div>
          </div>

          <div className="p-3 bg-secondary/50 rounded-lg space-y-2">
            <div className="text-sm font-medium">Browser Info:</div>
            <div className="text-xs text-muted-foreground">Platform: {diagnostics.platform}</div>
            <div className="text-xs text-muted-foreground break-all">User Agent: {diagnostics.userAgent}</div>
          </div>
        </div>

        <div className="space-y-3 pt-4 border-t">
          <Button 
            onClick={testGeolocation} 
            disabled={testing || !diagnostics.geolocationSupported || !diagnostics.isSecureContext}
            className="w-full"
          >
            {testing ? 'Testing...' : 'Test Geolocation Now'}
          </Button>

          {testResult && (
            <div className="p-4 bg-secondary rounded-lg">
              <pre className="text-xs whitespace-pre-wrap">{testResult}</pre>
            </div>
          )}
        </div>

        <div className="p-4 bg-blue-500/10 border border-blue-500/20 rounded-lg space-y-2">
          <div className="text-sm flex items-start gap-2">
            <Info className="w-4 h-4 mt-0.5 text-blue-500 flex-shrink-0" />
            <div className="space-y-2">
              <p className="font-medium text-blue-500">Troubleshooting Tips:</p>
              <ul className="text-xs space-y-1 text-blue-500/80">
                <li>• If "Secure Context" is NO: You must use HTTPS or localhost</li>
                <li>• If "Permission State" is DENIED: Check browser address bar for location icon and enable permissions</li>
                <li>• In Chrome: Click 🔒 icon → Site settings → Location → Allow</li>
                <li>• In Firefox: Click ⓘ icon → Permissions → Location → Allow</li>
                <li>• Make sure device location/GPS is enabled in system settings</li>
                <li>• Try refreshing the page after changing permissions</li>
                <li>• Try testing in an incognito/private window</li>
              </ul>
            </div>
          </div>
        </div>

        <Button onClick={runDiagnostics} variant="outline" className="w-full">
          Refresh Diagnostics
        </Button>
      </CardContent>
    </Card>
  );
}
