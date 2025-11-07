# Geolocation Troubleshooting Guide

## Quick Diagnosis

Your app now includes a **Debug tab** that will help you diagnose geolocation issues. Click on the "Debug" tab to see:

- ✅ Whether Geolocation API is supported
- ✅ Whether you're on a secure connection (HTTPS/localhost)
- ✅ Current permission state
- ✅ Browser and platform information
- ✅ Test button to trigger geolocation

## Common Issues and Solutions

### 1. "Secure Context" shows NO ❌

**Problem:** Geolocation API requires HTTPS (or localhost for development)

**Solutions:**
- If testing locally: Use `http://localhost:3000` instead of `http://127.0.0.1:3000` or your IP address
- If on a server: Deploy with HTTPS enabled
- Use a service like Netlify, Vercel, or GitHub Pages (all provide HTTPS by default)

### 2. "Permission State" shows DENIED 🚫

**Problem:** You've previously blocked location access for this site

**Solutions by Browser:**

#### Chrome/Edge:
1. Click the 🔒 (lock) icon in the address bar
2. Click "Site settings"
3. Find "Location" permission
4. Change from "Block" to "Allow"
5. Refresh the page

#### Firefox:
1. Click the ⓘ (info) icon in the address bar
2. Click the arrow next to "Permissions"
3. Find "Access Your Location"
4. Change "Blocked" to "Allowed"
5. Refresh the page

#### Safari:
1. Safari menu → Settings for This Website
2. Find "Location"
3. Change to "Allow"
4. Refresh the page

#### Reset All Permissions (Nuclear Option):
- Chrome: Settings → Privacy and security → Site Settings → Location → Clear permissions
- Firefox: Settings → Privacy & Security → Permissions → Location → Settings → Remove specific sites
- Safari: Settings → Websites → Location → Remove this website

### 3. "Permission State" shows PROMPT but still doesn't work

**Solutions:**
1. Clear your browser cache and cookies for this site
2. Try in an Incognito/Private window
3. Make sure Location Services are enabled at the system level:
   - **Windows:** Settings → Privacy → Location → Enable "Allow apps to access your location"
   - **Mac:** System Preferences → Security & Privacy → Privacy → Location Services → Enable for your browser
   - **Linux:** Depends on distribution, check system settings

### 4. Error: "Location information is unavailable"

**Problem:** GPS/location services can't determine your position

**Solutions:**
- Enable GPS on your device
- Check your internet connection (some browsers use network-based location)
- Try moving to a location with better GPS signal (near a window if indoors)
- On desktop, your location might be less accurate than mobile

### 5. Works on some sites but not yours

**Possible causes:**
1. Browser remembers previous "Block" choice for your domain
2. Your site is on HTTP instead of HTTPS
3. Browser extension is blocking location access
4. Corporate/school network blocking geolocation

**Try:**
- Disable browser extensions temporarily
- Use a different browser to test
- Check browser console (F12) for error messages

## Using the Debug Tool

1. Open your app
2. Click the **"Debug"** tab
3. Review all the diagnostic information
4. Click **"Test Geolocation Now"** button
5. Allow location when prompted
6. Check the test result

### What the diagnostics mean:

- **Geolocation API Supported**: Browser has the geolocation feature
- **Secure Context**: Site is on HTTPS or localhost (required!)
- **Permission State**:
  - `granted` ✅ = You've allowed location access
  - `prompt` ⚠️ = Browser will ask when you click the button
  - `denied` ❌ = You've blocked location access (need to reset)
  - `unknown` ⚠️ = Browser doesn't support checking permissions (older browsers)

## Developer Notes

The LocationSelector component now has enhanced error handling with:
- Automatic HTTPS detection
- Browser-specific permission reset instructions  
- Better timeout handling (15 seconds)
- High accuracy mode enabled
- Fresh position data (no caching)
- Detailed console logging for debugging

Check your browser's developer console (F12 → Console) for detailed diagnostic messages when clicking "Use current location".

## Still Not Working?

If you've tried everything above:

1. **Check browser console for errors:**
   - Open DevTools (F12)
   - Go to Console tab
   - Click "Use current location"
   - Look for red error messages

2. **Test with a simple example:**
   ```javascript
   navigator.geolocation.getCurrentPosition(
     pos => console.log('Success:', pos.coords),
     err => console.error('Error:', err)
   );
   ```
   Paste this in your browser console and see what happens

3. **Test on different device/browser:**
   - Try on your phone
   - Try in a different browser
   - This helps identify if it's a device/browser issue

4. **Check if it's a network issue:**
   - Try disabling VPN
   - Try on a different network
   - Some corporate networks block geolocation

## Expected Behavior

When working correctly:
1. Click "Use current location" button
2. Browser shows a prompt asking to allow location access
3. Click "Allow"
4. After a few seconds, your current location appears
5. Map centers on your location

## For Mumbai Users

If you're testing in Mumbai and the geolocation succeeds, you should see coordinates approximately:
- Latitude: ~19.07°N
- Longitude: ~72.88°E

The app will then use your actual coordinates to display AQI data for your current location.
