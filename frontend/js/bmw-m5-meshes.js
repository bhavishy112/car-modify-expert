/**
 * BMW M5 F90 - Complete Body Parts List
 * 
 * Based on console inspection and 3D model analysis
 * These are ALL the mesh names that should receive car paint color
 */

// ✅ CONFIRMED BODY PARTS (from console logs)
const BMW_M5_BODY_PARTS = [
  // Main body panels
  'Object_22',   // Main body (sides, doors)
  'Object_25',   // Hood/bonnet
  'Object_29',   // Roof (currently forced black - SHOULD BE PAINTED!)
  'Object_55',   // Body panels/trim (currently forced black - SHOULD BE PAINTED!)
  
  // Additional body parts (likely)
  'Object_39',   // Front grille area (might be body colored)
  'Object_45',   // Side mirrors (might be body colored)
  
  // Potential additional body meshes
  'Object_30',   // Possible trunk/boot
  'Object_32',   // Possible rear bumper
  'Object_35',   // Possible front bumper
  'Object_40',   // Possible side skirts
  'Object_50',   // Possible fenders
];

// ❌ PARTS THAT SHOULD STAY BLACK (NOT painted)
const BLACK_PARTS = [
  // Wheels and tires
  'Object_wheels',
  'Object_tires',
  
  // Window trim
  'Object_window_trim',
  
  // Grille (if separate from body)
  // 'Object_grille',  // Only if it's NOT body-colored
];

// 💡 LIGHTS (keep original colors - red, orange, white)
const LIGHT_PARTS = [
  'Object_10',   // Taillights (rear lights - red)
  'Object_8',    // Headlights (front lights)
  'Object_9',    // Additional lights
  'Object_11',   // Turn signals/fog lights
  'Object_12',   // Any other lights
];

// 🪟 GLASS PARTS (keep transparent/tinted)
const GLASS_PARTS = [
  'Object_glass',
  'Object_windshield',
  'Object_windows',
];

module.exports = {
  BMW_M5_BODY_PARTS,
  BLACK_PARTS,
  LIGHT_PARTS,
  GLASS_PARTS
};
