# Clear Browser Cache - IMPORTANT!

## Problem
Browser is loading OLD JavaScript files from cache.
Even after hard refresh, old `customize.js` is being used instead of `customize-main.js`.

## Solution

### Method 1: Clear Cache in DevTools (RECOMMENDED)
1. Open DevTools (F12)
2. Right-click on the **Refresh button** (next to address bar)
3. Select **"Empty Cache and Hard Reload"**

### Method 2: Clear All Browser Data
1. Press **Ctrl + Shift + Delete**
2. Select **"Cached images and files"**
3. Click **"Clear data"**
4. Close and reopen browser

### Method 3: Disable Cache in DevTools
1. Open DevTools (F12)
2. Go to **Network** tab
3. Check **"Disable cache"** checkbox
4. Keep DevTools open while testing

### Method 4: Incognito Mode (FASTEST TEST)
1. Press **Ctrl + Shift + N** (Chrome) or **Ctrl + Shift + P** (Edge)
2. Open: `http://127.0.0.1:5500/frontend/customize-main.html?car=bmw-m3`
3. This will use fresh files without cache

## After Clearing Cache
You should see in console:
```
Loading model from path: ./assets/models/2017_chevrolet_camaro_ss.glb
```

NOT:
```
Loading model from path: /assets/models/car.glb
```

## If Still Not Working
The Camaro model file might also be corrupt. In that case:
1. Use the placeholder car (which is working and looks good)
2. Or download a new working model from Sketchfab
