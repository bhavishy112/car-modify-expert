# Wheel Management System - Complete Guide

## 📋 Overview

This is a production-ready wheel swapping system for the BMW M5 CS car configurator. It provides clean, performant real-time wheel set management with proper scene graph traversal and transformation preservation.

## 🎯 Features

✅ **Clean Scene Graph Traversal** - Automatically detects wheel meshes by name  
✅ **Name-Based Identification** - Supports standard naming (Wheel_FL, Wheel_FR, Wheel_RL, Wheel_RR)  
✅ **Visibility-Based Swapping** - No mesh deletion, just show/hide for performance  
✅ **Transformation Preservation** - Position, rotation, scale stay consistent  
✅ **Model Caching** - Loaded wheel sets are cached for instant swapping  
✅ **Multiple Wheel Sets** - Load and swap between unlimited wheel options  

---

## 🚀 Quick Start

### 1. Include Required Scripts

```html
<!-- Three.js -->
<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/loaders/GLTFLoader.js"></script>

<!-- Your 3D Viewer -->
<script src="js/3d-viewer.js"></script>

<!-- Wheel Manager -->
<script src="js/wheel-manager.js"></script>
```

### 2. Basic Usage

```javascript
// Initialize 3D viewer
const viewer = new CarViewer3D('canvas-container');
await viewer.loadModel('models/bmw_m5_cs.glb');

// Initialize wheel manager
const wheelManager = new WheelManager(viewer);
await wheelManager.initialize();

// Load additional wheel sets
await wheelManager.loadWheelSet('sport', 'models/wheels/sport-wheels.glb');
await wheelManager.loadWheelSet('luxury', 'models/wheels/luxury-wheels.glb');

// Swap wheels
await wheelManager.swapWheelSet('sport');

// Reset to default
await wheelManager.resetToDefault();
```

---

## 📦 Blender Export Requirements

### Wheel Naming Convention

Your wheel meshes **MUST** follow this naming pattern:

```
Wheel_FL  → Front Left
Wheel_FR  → Front Right
Wheel_RL  → Rear Left
Wheel_RR  → Rear Right
```

### Alternative Naming (Also Supported)

The system also detects wheels with these keywords:
- `wheel` (case-insensitive)
- `tire`
- `rim`

### Export Settings

1. **Format**: glTF 2.0 Binary (.glb)
2. **Include**: Selected Objects
3. **Transform**: Apply all transforms
4. **Geometry**: Export as separate meshes
5. **Materials**: Include materials

### Wheel Set Structure

Each wheel set GLB should contain:
- ✅ Exactly 4 wheel meshes
- ✅ Proper naming (Wheel_FL, Wheel_FR, Wheel_RL, Wheel_RR)
- ✅ Centered origin (0, 0, 0)
- ✅ Correct orientation (facing forward)

---

## 🔧 API Reference

### Constructor

```javascript
const wheelManager = new WheelManager(viewer3D);
```

**Parameters:**
- `viewer3D` - Instance of CarViewer3D with loaded car model

---

### Methods

#### `initialize()`

Detects and registers default wheels from the car model.

```javascript
await wheelManager.initialize();
```

**Returns:** `Promise<boolean>` - Success status

---

#### `loadWheelSet(setId, modelPath)`

Loads a wheel set from a GLB file.

```javascript
await wheelManager.loadWheelSet('sport', 'models/wheels/sport-wheels.glb');
```

**Parameters:**
- `setId` (string) - Unique identifier for the wheel set
- `modelPath` (string) - Path to the GLB file

**Returns:** `Promise<boolean>` - Success status

---

#### `swapWheelSet(targetSetId)`

Swaps to a different wheel set.

```javascript
await wheelManager.swapWheelSet('sport');
```

**Parameters:**
- `targetSetId` (string) - ID of the wheel set to activate

**Returns:** `Promise<boolean>` - Success status

**Throws:** Error if wheel set not found

---

#### `resetToDefault()`

Resets to the original car wheels.

```javascript
await wheelManager.resetToDefault();
```

**Returns:** `Promise<boolean>` - Success status

---

#### `getAvailableWheelSets()`

Gets list of all loaded wheel sets.

```javascript
const sets = wheelManager.getAvailableWheelSets();
// Returns: ['default', 'sport', 'luxury']
```

**Returns:** `Array<string>` - Array of wheel set IDs

---

#### `getActiveWheelSet()`

Gets the currently active wheel set ID.

```javascript
const activeSet = wheelManager.getActiveWheelSet();
// Returns: 'sport'
```

**Returns:** `string` - Active wheel set ID

---

#### `getWheelSetInfo(setId)`

Gets detailed information about a wheel set.

```javascript
const info = wheelManager.getWheelSetInfo('sport');
// Returns:
// {
//   id: 'sport',
//   wheelCount: 4,
//   wheels: [
//     { name: 'Wheel_FL', position: 'front-left', visible: true },
//     { name: 'Wheel_FR', position: 'front-right', visible: true },
//     { name: 'Wheel_RL', position: 'rear-left', visible: true },
//     { name: 'Wheel_RR', position: 'rear-right', visible: true }
//   ]
// }
```

**Parameters:**
- `setId` (string) - Wheel set ID

**Returns:** `Object | null` - Wheel set information

---

#### `dispose()`

Cleans up all resources.

```javascript
wheelManager.dispose();
```

---

## 💡 Integration Examples

### Example 1: Simple Wheel Selector

```html
<select id="wheel-selector" onchange="changeWheels(this.value)">
    <option value="default">Stock Wheels</option>
    <option value="sport">Sport Package</option>
    <option value="luxury">Luxury Edition</option>
</select>

<script>
async function changeWheels(setId) {
    try {
        // Load if not already loaded
        const available = wheelManager.getAvailableWheelSets();
        if (!available.includes(setId)) {
            await wheelManager.loadWheelSet(setId, `models/wheels/${setId}.glb`);
        }
        
        // Swap wheels
        await wheelManager.swapWheelSet(setId);
        console.log(`Switched to ${setId} wheels`);
    } catch (error) {
        console.error('Failed to change wheels:', error);
    }
}
</script>
```

### Example 2: Wheel Gallery with Thumbnails

```javascript
const wheelOptions = [
    { id: 'default', name: 'Stock M5 CS', thumbnail: 'img/wheels/stock.jpg' },
    { id: 'sport', name: 'Sport Package', thumbnail: 'img/wheels/sport.jpg', model: 'models/wheels/sport.glb' },
    { id: 'luxury', name: 'Luxury Edition', thumbnail: 'img/wheels/luxury.jpg', model: 'models/wheels/luxury.glb' }
];

// Render gallery
wheelOptions.forEach(option => {
    const card = document.createElement('div');
    card.className = 'wheel-card';
    card.innerHTML = `
        <img src="${option.thumbnail}" alt="${option.name}">
        <h3>${option.name}</h3>
    `;
    card.onclick = async () => {
        if (option.model) {
            await wheelManager.loadWheelSet(option.id, option.model);
        }
        await wheelManager.swapWheelSet(option.id);
    };
    gallery.appendChild(card);
});
```

### Example 3: Integration with Existing Parts Manager

```javascript
// In your customize-parts.js
async function selectPart(category, partId) {
    if (category === 'wheels') {
        // Use WheelManager for wheels
        await wheelManager.swapWheelSet(partId);
    } else {
        // Use existing PartsManager for other parts
        await partsManager.changePart(category, partId);
    }
}
```

---

## 🎨 UI Integration

### Update customize-parts.html

Add wheel options to your parts categories:

```javascript
const partsData = {
    wheels: {
        name: 'Wheels',
        icon: '🛞',
        items: [
            { id: 'default', name: 'Stock M5 CS', price: 0, icon: '🏁' },
            { id: 'sport', name: 'Sport Package', price: 2500, icon: '⚡', model: 'models/wheels/sport.glb' },
            { id: 'luxury', name: 'Luxury Edition', price: 3200, icon: '💎', model: 'models/wheels/luxury.glb' },
            { id: 'racing', name: 'Racing Package', price: 4000, icon: '🏎️', model: 'models/wheels/racing.glb' }
        ]
    },
    // ... other categories
};
```

---

## 🐛 Troubleshooting

### Wheels Not Detected

**Problem:** `initialize()` returns 0 wheels

**Solutions:**
1. Check wheel naming in Blender (must include "Wheel_FL", etc.)
2. Ensure wheels are mesh objects, not empties
3. Verify wheels are exported in the GLB file

### Wheels Appear in Wrong Position

**Problem:** Wheels are offset or misaligned

**Solutions:**
1. Apply all transforms in Blender before export
2. Ensure wheel origin is at center
3. Check that wheel rotation is correct (facing forward)

### Wheel Set Not Loading

**Problem:** `loadWheelSet()` fails

**Solutions:**
1. Verify GLB file path is correct
2. Check browser console for CORS errors
3. Ensure GLB contains exactly 4 wheel meshes
4. Validate GLB file structure

### Performance Issues

**Problem:** Swapping is slow

**Solutions:**
1. Wheel sets are cached automatically after first load
2. Reduce polygon count in wheel models
3. Use compressed textures
4. Limit number of loaded wheel sets

---

## 📊 Performance Notes

- **Model Caching**: Loaded wheel sets are cached in memory
- **Visibility Toggle**: Uses visibility instead of add/remove for speed
- **No Geometry Cloning**: Meshes are reused across swaps
- **Optimized Traversal**: Scene graph is traversed only once per model

**Recommended Limits:**
- Wheel polygon count: < 50,000 per wheel
- Texture resolution: 2048x2048 max
- Loaded wheel sets: < 10 simultaneously

---

## 🔐 Best Practices

1. **Always initialize after car model loads**
   ```javascript
   await viewer.loadModel('car.glb');
   await wheelManager.initialize(); // ✅ Do this
   ```

2. **Load wheel sets on-demand**
   ```javascript
   // ✅ Load only when user selects
   if (!wheelManager.getAvailableWheelSets().includes('sport')) {
       await wheelManager.loadWheelSet('sport', 'models/wheels/sport.glb');
   }
   ```

3. **Handle errors gracefully**
   ```javascript
   try {
       await wheelManager.swapWheelSet('sport');
   } catch (error) {
       console.error('Wheel swap failed:', error);
       // Show user-friendly error message
   }
   ```

4. **Dispose when done**
   ```javascript
   // When leaving page or destroying viewer
   wheelManager.dispose();
   viewer.dispose();
   ```

---

## 📝 Example Wheel Set Structure

```
sport-wheels.glb
├── Wheel_FL (Mesh)
│   ├── Geometry
│   └── Material
├── Wheel_FR (Mesh)
│   ├── Geometry
│   └── Material
├── Wheel_RL (Mesh)
│   ├── Geometry
│   └── Material
└── Wheel_RR (Mesh)
    ├── Geometry
    └── Material
```

---

## 🎓 Advanced Usage

### Custom Wheel Detection

If your wheels use different naming, modify the detection logic:

```javascript
// In wheel-manager.js, update detectWheelsInModel()
const customWheelNames = ['FrontLeft_Wheel', 'FrontRight_Wheel', 'RearLeft_Wheel', 'RearRight_Wheel'];
```

### Animation Support

Add rotation animation to wheels:

```javascript
// After swapping wheels
const wheelSet = wheelManager.wheelSets.get(wheelManager.activeWheelSetId);
wheelSet.wheels.forEach(wheel => {
    // Add rotation animation
    wheel.mesh.userData.rotationSpeed = 0.1;
});

// In animation loop
wheelSet.wheels.forEach(wheel => {
    wheel.mesh.rotation.x += wheel.mesh.userData.rotationSpeed || 0;
});
```

---

## 📞 Support

For issues or questions:
1. Check console logs for detailed error messages
2. Verify Blender export settings
3. Test with the provided demo file (`wheel-configurator-demo.html`)

---

## ✅ Checklist

Before deploying:

- [ ] All wheel meshes named correctly (Wheel_FL, Wheel_FR, Wheel_RL, Wheel_RR)
- [ ] GLB files exported with correct settings
- [ ] WheelManager initialized after car model loads
- [ ] Error handling implemented
- [ ] UI updates on wheel swap
- [ ] Performance tested with multiple wheel sets
- [ ] Dispose called on cleanup

---

**Version:** 1.0.0  
**Last Updated:** December 2025  
**License:** MIT
