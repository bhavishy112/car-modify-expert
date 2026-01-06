// ═══════════════════════════════════════════════════════════
// RIM CYCLING TEST FUNCTION
// ═══════════════════════════════════════════════════════════

/**
 * Test rim cycling functionality
 * Click 1: original → new_01
 * Click 2: new_01 → new_02
 * Click 3: new_02 → new_03
 * etc.
 */
async function testWheelChange() {
  console.log('\n🛞 ===== TESTING RIM CYCLING =====');
  
  if (!viewer3D) {
    alert('❌ 3D Viewer not ready. Please wait for page to load.');
    return;
  }
  
  if (!viewer3D.partsManager) {
    alert('❌ Parts Manager not initialized. Please wait for car to load.');
    return;
  }
  
  try {
    const currentOption = viewer3D.partsManager.getCurrentRimOption();
    const availableOptions = viewer3D.partsManager.getAvailableRimOptions();
    
    console.log(`Current rim: ${currentOption}`);
    console.log(`Available rims: ${availableOptions.join(', ')}`);
    
    // Cycle to next rim option
    const nextOption = viewer3D.partsManager.nextRimOption();
    
    alert(`✅ Rim changed successfully!\n\nPrevious: ${currentOption}\nCurrent: ${nextOption}\n\nClick again to cycle to next rim!`);
    
  } catch (error) {
    console.error('❌ Failed to change rims:', error);
    alert('❌ Failed to change rims.\n\nError: ' + error.message + '\n\nCheck console (F12) for details.');
  }
}

/**
 * Restore original rims
 */
function restoreWheels() {
  console.log('🔄 Restoring original rims...');
  
  if (viewer3D && viewer3D.partsManager) {
    viewer3D.partsManager.restoreOriginalRims();
    alert('✅ Original rims restored!');
  } else {
    alert('❌ Parts Manager not ready.');
  }
}

console.log('✅ Rim cycling test functions loaded (Multi-Rim System)');
