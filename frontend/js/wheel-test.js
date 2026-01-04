// ═══════════════════════════════════════════════════════════
// WHEEL SWAP TEST FUNCTION
// ═══════════════════════════════════════════════════════════

/**
 * Test wheel change functionality
 */
async function testWheelChange() {
  console.log('\n🛞 ===== TESTING WHEEL CHANGE =====');
  
  if (!viewer3D) {
    alert('❌ 3D Viewer not ready. Please wait for page to load.');
    return;
  }
  
  if (!viewer3D.partsManager) {
    alert('❌ Parts Manager not initialized. Please wait for car to load.');
    return;
  }
  
  try {
    console.log('Changing wheels to: assets/parts/wheels/sport_wheel_01.glb');
    
    // Change wheels using the downloaded model
    await viewer3D.partsManager.changeWheels('assets/parts/wheels/sport_wheel_01.glb');
    
    alert('✅ Wheels changed successfully!\n\nCheck the car - wheels should be different now!');
    
  } catch (error) {
    console.error('❌ Failed to change wheels:', error);
    alert('❌ Failed to change wheels.\n\nError: ' + error.message + '\n\nCheck console (F12) for details.');
  }
}

/**
 * Restore original wheels
 */
function restoreWheels() {
  console.log('🔄 Restoring original wheels...');
  
  if (viewer3D && viewer3D.partsManager) {
    viewer3D.partsManager.restoreOriginalWheels();
    alert('✅ Original wheels restored!');
  } else {
    alert('❌ Parts Manager not ready.');
  }
}

console.log('✅ Wheel test functions loaded');
