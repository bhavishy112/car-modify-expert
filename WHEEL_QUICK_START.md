# 🚀 Wheel Manager - Quick Reference

## Installation

```html
<script src="js/wheel-manager.js"></script>
```

## Basic Usage

```javascript
// 1. Initialize
const wheelManager = new WheelManager(viewer);
await wheelManager.initialize();

// 2. Load wheel sets
await wheelManager.loadWheelSet('sport', 'models/wheels/sport.glb');

// 3. Swap wheels
await wheelManager.swapWheelSet('sport');

// 4. Reset
await wheelManager.resetToDefault();
```

## Blender Export

**Wheel Names (Required):**
- `Wheel_FL` (Front Left)
- `Wheel_FR` (Front Right)
- `Wheel_RL` (Rear Left)
- `Wheel_RR` (Rear Right)

**Export Settings:**
- Format: glTF 2.0 Binary (.glb)
- Apply all transforms
- 4 wheel meshes per file

## API Methods

| Method | Description |
|--------|-------------|
| `initialize()` | Detect default wheels |
| `loadWheelSet(id, path)` | Load wheel GLB |
| `swapWheelSet(id)` | Change wheels |
| `resetToDefault()` | Restore original |
| `getAvailableWheelSets()` | List loaded sets |
| `getActiveWheelSet()` | Get current set |
| `getWheelSetInfo(id)` | Get set details |
| `dispose()` | Cleanup |

## Files Created

1. **wheel-manager.js** - Core class
2. **wheel-configurator-demo.html** - Working demo
3. **WHEEL_MANAGER_GUIDE.md** - Full documentation
4. **wheel-integration-example.js** - Integration code

## Common Issues

**Wheels not detected?**
→ Check naming: `Wheel_FL`, `Wheel_FR`, `Wheel_RL`, `Wheel_RR`

**Wheels misaligned?**
→ Apply transforms in Blender (Ctrl+A)

**Loading fails?**
→ Check file path and CORS

## Example: Simple Selector

```javascript
async function changeWheels(wheelId, modelPath) {
    // Load if needed
    if (!wheelManager.getAvailableWheelSets().includes(wheelId)) {
        await wheelManager.loadWheelSet(wheelId, modelPath);
    }
    
    // Swap
    await wheelManager.swapWheelSet(wheelId);
}
```

## Performance Tips

- ✅ Models cached after first load
- ✅ Use visibility toggle (not add/remove)
- ✅ Keep wheel polygons < 50K
- ✅ Texture size ≤ 2048x2048

---

**Full Documentation:** [WHEEL_MANAGER_GUIDE.md](file:///c:/Users/Bhavi/OneDrive/Desktop/car-modify-expert/WHEEL_MANAGER_GUIDE.md)
