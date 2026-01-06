/**
 * Parts Manager - Rim Visibility Toggle System
 * Handles showing/hiding original and new rim meshes
 * TIRES and BRAKES are NEVER touched!
 */

class PartsManager {
  constructor(viewer3D) {
    this.viewer = viewer3D;
    this.scene = viewer3D.scene;
    this.carModel = viewer3D.carModel;
    
    // Store rim mesh references - MULTI-RIM SYSTEM
    this.rimMeshes = {
      original: [],     // FL_RIM, FR_RIM, RL_RIM, RR_RIM
      new_01: [],       // FL_RIM_NEW_01, FR_RIM_NEW_01, RL_RIM_NEW_01, RR_RIM_NEW_01
      new_02: [],       // FL_RIM_NEW_02, etc.
      new_03: [],
      new_04: [],
      new_05: [],
      new_06: []
    };
    
    this.currentRimOption = 'original';  // Track current rim state
    this.availableRimOptions = ['original'];  // Will be populated during initialization
    
    console.log('✅ Parts Manager initialized (Multi-Rim System with Cycling)');
  }
  
  /**
   * Initialize - Find all rim meshes in car model
   */
  initialize() {
    console.log('🔍 Initializing Rim Manager...');
    this.findRimMeshes();
    
    // Check if we have original rims (required)
    if (this.rimMeshes.original.length > 0) {
      console.log('✅ Rim Manager initialized successfully');
      console.log(`   - Original rim meshes: ${this.rimMeshes.original.length}`);
      
      // Count total new rim options
      let totalNewRims = 0;
      for (let i = 1; i <= 6; i++) {
        const optionKey = `new_0${i}`;
        totalNewRims += this.rimMeshes[optionKey].length;
      }
      console.log(`   - New rim options found: ${this.availableRimOptions.length - 1} (${totalNewRims} total meshes)`);
      
      // Set initial state: original visible, all new rims hidden
      this.setInitialRimVisibility();
      
      return true;
    } else {
      console.error('❌ Rim Manager initialization failed');
      console.error(`   - Original rim meshes found: ${this.rimMeshes.original.length} (expected > 0)`);
      return false;
    }
  }
  
  /**
   * Find all rim meshes by partial name matching
   * Handles names with suffixes like FL_RIM__1, _FR_RIM_1, etc.
   * ONLY finds rim meshes - NEVER touches tires or brakes!
   * MULTI-RIM SYSTEM: Detects rim options 01-06
   */
  findRimMeshes() {
    console.log('🔍 Searching for rim meshes (Multi-Rim System)...');
    
    // Rim name patterns to find (partial match)
    const originalRimPatterns = ['FL_RIM', 'FR_RIM', 'RL_RIM', 'RR_RIM'];
    
    // Rim option patterns (01-06)
    // IMPORTANT: Ordered from MOST SPECIFIC to LEAST SPECIFIC
    // This ensures RL_RIM_NEW_01 matches new_02 before RL_RIM_NEW matches new_01
    const rimOptionPatterns = {
      new_06: ['FL_RIM_NEW_05', 'FR_RIM_NEW_05', 'RL_RIM_NEW_05', 'RR_RIM_NEW_05'],  // Sixth new rim
      new_05: ['FL_RIM_NEW_04', 'FR_RIM_NEW_04', 'RL_RIM_NEW_04', 'RR_RIM_NEW_04'],  // Fifth new rim
      new_04: ['FL_RIM_NEW_03', 'FR_RIM_NEW_03', 'RL_RIM_NEW_03', 'RR_RIM_NEW_03'],  // Fourth new rim
      new_03: ['FL_RIM_NEW_02', 'FR_RIM_NEW_02', 'RL_RIM_NEW_02', 'RR_RIM_NEW_02'],  // Third new rim
      new_02: ['FL_RIM_NEW_01', 'FR_RIM_NEW_01', 'RL_RIM_NEW_01', 'RR_RIM_NEW_01'],  // Second new rim
      new_01: ['FL_RIM_NEW', 'FR_RIM_NEW', 'RL_RIM_NEW', 'RR_RIM_NEW']  // First new rim (no number suffix)
    };
    
    // Reset arrays
    this.rimMeshes.original = [];
    this.rimMeshes.new_01 = [];
    this.rimMeshes.new_02 = [];
    this.rimMeshes.new_03 = [];
    this.rimMeshes.new_04 = [];
    this.rimMeshes.new_05 = [];
    this.rimMeshes.new_06 = [];
    
    // Traverse car model and find ALL rim meshes
    this.carModel.traverse((child) => {
      if (child.isMesh) {
        const meshName = child.name;
        const upperName = meshName.toUpperCase();
        
        // CRITICAL: Hide Object_72 (unwanted floating part)
        if (meshName === 'Object_72') {
          child.visible = false;
          console.log('  🚫 Hidden unwanted object: Object_72');
          return;
        }
        
        // CRITICAL: Skip tires and brakes - NEVER touch them!
        if (upperName.includes('TIRE') || upperName.includes('BRAKE')) {
          return; // Skip this mesh completely
        }
        
        // Check for new rim options first (more specific)
        let isNewRim = false;
        
        // Check each rim option (01-06)
        for (const [optionKey, patterns] of Object.entries(rimOptionPatterns)) {
          for (const pattern of patterns) {
            if (meshName.includes(pattern)) {
              this.rimMeshes[optionKey].push(child);
              // CRITICAL: Force hide ALL new rims immediately to prevent overlap!
              child.visible = false;
              console.log(`  ✅ Found ${optionKey} rim: ${meshName} - HIDDEN`);
              isNewRim = true;
              break;
            }
          }
          if (isNewRim) break;
        }
        
        // Check for original rims (if not already matched as new)
        if (!isNewRim) {
          for (const pattern of originalRimPatterns) {
            // Make sure it's not a NEW rim
            if (meshName.includes(pattern) && !meshName.includes('NEW')) {
              this.rimMeshes.original.push(child);
              // Ensure original rims are visible
              child.visible = true;
              console.log(`  ✅ Found original rim: ${meshName} - VISIBLE`);
              break;
            }
          }
        }
      }
    });
    
    // Build list of available rim options
    this.availableRimOptions = ['original'];
    for (let i = 1; i <= 6; i++) {
      const optionKey = `new_0${i}`;
      if (this.rimMeshes[optionKey].length > 0) {
        this.availableRimOptions.push(optionKey);
      }
    }
    
    console.log(`\n📊 Rim Detection Summary:`);
    console.log(`   - Original rim meshes: ${this.rimMeshes.original.length}`);
    console.log(`   - New rim option 01: ${this.rimMeshes.new_01.length}`);
    console.log(`   - New rim option 02: ${this.rimMeshes.new_02.length}`);
    console.log(`   - New rim option 03: ${this.rimMeshes.new_03.length}`);
    console.log(`   - New rim option 04: ${this.rimMeshes.new_04.length}`);
    console.log(`   - New rim option 05: ${this.rimMeshes.new_05.length}`);
    console.log(`   - New rim option 06: ${this.rimMeshes.new_06.length}`);
    console.log(`   - Available options: ${this.availableRimOptions.join(', ')}\n`);
  }
  
  /**
   * Set initial rim visibility
   * Original rims visible, ALL new rim options hidden
   */
  setInitialRimVisibility() {
    console.log('🎨 Setting initial rim visibility...');
    
    // Show original rims
    this.rimMeshes.original.forEach(rim => {
      rim.visible = true;
    });
    
    // Hide ALL new rim options (01-06)
    for (let i = 1; i <= 6; i++) {
      const optionKey = `new_0${i}`;
      this.rimMeshes[optionKey].forEach(rim => {
        rim.visible = false;
      });
    }
    
    this.currentRimOption = 'original';
    console.log('✅ Initial state: Original rims visible, all new rims hidden');
  }
  
  /**
   * Change rims - Show specific rim option, hide all others
   * @param {string} option - 'original', 'new_01', 'new_02', etc.
   */
  changeRims(option) {
    console.log(`\n🔄 Changing rims to: ${option}`);
    
    // Validate option
    if (!this.availableRimOptions.includes(option)) {
      console.error(`❌ Invalid rim option: ${option}`);
      console.log(`   Available options: ${this.availableRimOptions.join(', ')}`);
      return false;
    }
    
    // Hide ALL rims first
    this.rimMeshes.original.forEach(rim => {
      rim.visible = false;
    });
    
    for (let i = 1; i <= 6; i++) {
      const optionKey = `new_0${i}`;
      this.rimMeshes[optionKey].forEach(rim => {
        rim.visible = false;
      });
    }
    
    // Show selected rim option
    this.rimMeshes[option].forEach(rim => {
      rim.visible = true;
      console.log(`  ✅ Visible: ${rim.name}`);
    });
    
    this.currentRimOption = option;
    console.log(`✅ Switched to: ${option}`);
    console.log(`\n📊 Current rim state: ${this.currentRimOption}\n`);
    
    return true;
  }
  
  /**
   * Cycle to next rim option
   * Click 1: original → new_01
   * Click 2: new_01 → new_02
   * Click 3: new_02 → new_03
   * etc.
   */
  nextRimOption() {
    console.log('\n🔄 Cycling to next rim option...');
    console.log(`   Current: ${this.currentRimOption}`);
    console.log(`   Available: ${this.availableRimOptions.join(', ')}`);
    
    // Find current index
    const currentIndex = this.availableRimOptions.indexOf(this.currentRimOption);
    
    // Get next index (cycle back to start if at end)
    const nextIndex = (currentIndex + 1) % this.availableRimOptions.length;
    const nextOption = this.availableRimOptions[nextIndex];
    
    console.log(`   Next: ${nextOption}`);
    
    // Change to next option
    this.changeRims(nextOption);
    
    return nextOption;
  }
  
  /**
   * Restore original rims
   * Convenience function - same as changeRims('original')
   */
  restoreOriginalRims() {
    this.changeRims('original');
  }
  
  /**
   * Get current rim option
   * @returns {string} Current rim option (e.g., 'original', 'new_01', etc.)
   */
  getCurrentRimOption() {
    return this.currentRimOption;
  }
  
  /**
   * Get list of available rim options
   * @returns {Array<string>} Array of available rim options
   */
  getAvailableRimOptions() {
    return this.availableRimOptions;
  }
}

// Export to global scope
window.PartsManager = PartsManager;
