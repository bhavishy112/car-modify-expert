/**
 * WheelManager - Handles wheel replacement for 3D car model
 * Updated to dynamically detect wheel meshes and perform direct replacement
 */

class WheelManager {
  constructor(viewer3D) {
    if (!viewer3D || !viewer3D.scene || !viewer3D.carModel) {
      throw new Error('viewer3D, scene, and carModel are required');
    }
    
    this.viewer = viewer3D;
    this.scene = viewer3D.scene;
    this.carModel = viewer3D.carModel;
    
    // Will be populated dynamically by detecting actual wheel meshes
    this.wheelMeshes = [];
    
    // GLTFLoader
    this.loader = new THREE.GLTFLoader();
    
    console.log('✅ WheelManager initialized');
    
    // Auto-detect wheel meshes on initialization
    this.detectWheelMeshes();
  }
  
  /**
   * Dynamically detect wheel meshes in the car model
   * Looks for meshes with names containing 'wheel', 'tire', or 'rim'
   */
  detectWheelMeshes() {
    console.log('\n🔍 ===== DETECTING WHEEL MESHES =====');
    
    this.wheelMeshes = [];
    
    this.carModel.traverse((child) => {
      if (child.isMesh) {
        const name = child.name.toLowerCase();
        
        // Check if this looks like a wheel mesh
        if (name.includes('wheel') || name.includes('tire') || name.includes('rim')) {
          this.wheelMeshes.push({
            mesh: child,
            name: child.name,
            originalName: child.name,
            position: child.position.clone(),
            rotation: child.rotation.clone(),
            scale: child.scale.clone(),
            parent: child.parent
          });
          
          console.log(`✅ Found wheel mesh: ${child.name}`);
          console.log(`   Position: (${child.position.x.toFixed(2)}, ${child.position.y.toFixed(2)}, ${child.position.z.toFixed(2)})`);
          console.log(`   Parent: ${child.parent.name || 'Scene'}`);
        }
      }
    });
    
    console.log(`\n📊 Total wheel meshes detected: ${this.wheelMeshes.length}`);
    console.log('===== DETECTION COMPLETE =====\n');
    
    if (this.wheelMeshes.length === 0) {
      console.warn('⚠️ WARNING: No wheel meshes detected! Check mesh naming convention.');
    }
    
    return this.wheelMeshes;
  }
  
  /**
   * Load wheel model from GLB file
   */
  async loadWheelModel(wheelPath) {
    return new Promise((resolve, reject) => {
      console.log(`📥 Loading wheel model: ${wheelPath}`);
      
      this.loader.load(
        wheelPath,
        (gltf) => {
          console.log('✅ Wheel model loaded successfully');
          resolve(gltf.scene);
        },
        (progress) => {
          // Progress callback (optional)
        },
        (error) => {
          console.error('❌ Error loading wheel model:', error);
          reject(error);
        }
      );
    });
  }
  
  /**
   * Replace a single wheel mesh directly
   * Preserves exact mesh name, parent, position, rotation, and scale
   */
  replaceWheelMesh(wheelInfo, newWheelTemplate) {
    console.log(`\n🔧 Replacing: ${wheelInfo.name}`);
    
    const originalMesh = wheelInfo.mesh;
    const parent = wheelInfo.parent;
    
    if (!parent) {
      console.warn(`  ⚠️ No parent found for ${wheelInfo.name}`);
      return false;
    }
    
    // Clone new wheel
    const newMesh = newWheelTemplate.clone(true);
    
    // CRITICAL: Preserve exact mesh name
    newMesh.name = wheelInfo.originalName;
    
    // CRITICAL: Copy exact transforms
    newMesh.position.copy(originalMesh.position);
    newMesh.rotation.copy(originalMesh.rotation);
    newMesh.scale.copy(originalMesh.scale);
    
    console.log(`  ✅ Cloned new wheel`);
    console.log(`  📝 Name preserved: ${newMesh.name}`);
    console.log(`  📍 Position: (${newMesh.position.x.toFixed(2)}, ${newMesh.position.y.toFixed(2)}, ${newMesh.position.z.toFixed(2)})`);
    console.log(`  � Rotation: (${newMesh.rotation.x.toFixed(2)}, ${newMesh.rotation.y.toFixed(2)}, ${newMesh.rotation.z.toFixed(2)})`);
    console.log(`  � Scale: (${newMesh.scale.x.toFixed(2)}, ${newMesh.scale.y.toFixed(2)}, ${newMesh.scale.z.toFixed(2)})`);
    
    // Add new mesh to parent BEFORE removing old one
    parent.add(newMesh);
    console.log(`  ✅ Added to parent: ${parent.name || 'Scene'}`);
    
    // Remove old mesh
    parent.remove(originalMesh);
    console.log(`  ✅ Removed original mesh`);
    
    // Update our reference
    wheelInfo.mesh = newMesh;
    
    console.log(`  ✅✅✅ ${wheelInfo.name} REPLACED SUCCESSFULLY! ✅✅✅`);
    
    return true;
  }
  
  /**
   * Replace all detected wheels
   */
  async replaceAllWheels(newWheelPath) {
    console.log('\n🔄 ===== REPLACING ALL WHEELS =====');
    console.log(`New wheel model: ${newWheelPath}\n`);
    
    // Re-detect wheels to ensure we have latest state
    this.detectWheelMeshes();
    
    if (this.wheelMeshes.length === 0) {
      console.error('❌ No wheel meshes detected! Cannot replace wheels.');
      return false;
    }
    
    // Load new wheel model
    const newWheelModel = await this.loadWheelModel(newWheelPath);
    
    // Find the first mesh in the new wheel model to use as template
    let newWheelTemplate = null;
    newWheelModel.traverse((child) => {
      if (child.isMesh && !newWheelTemplate) {
        newWheelTemplate = child;
      }
    });
    
    if (!newWheelTemplate) {
      console.error('❌ No mesh found in new wheel model!');
      return false;
    }
    
    console.log(`✅ Using wheel template: ${newWheelTemplate.name || 'unnamed'}`);
    console.log(`   Vertices: ${newWheelTemplate.geometry.attributes.position.count}\n`);
    
    // Replace each wheel
    let successCount = 0;
    
    this.wheelMeshes.forEach(wheelInfo => {
      const success = this.replaceWheelMesh(wheelInfo, newWheelTemplate);
      if (success) {
        successCount++;
      }
    });
    
    console.log(`\n✅✅✅ REPLACED ${successCount} / ${this.wheelMeshes.length} WHEELS ✅✅✅`);
    console.log('===== REPLACEMENT COMPLETE =====\n');
    
    return successCount === this.wheelMeshes.length;
  }
  
  /**
   * Get wheel info for debugging
   */
  getWheelInfo() {
    console.log('\n📊 ===== WHEEL INFO =====');
    
    if (this.wheelMeshes.length === 0) {
      console.log('No wheel meshes detected. Run detectWheelMeshes() first.');
      return;
    }
    
    this.wheelMeshes.forEach((wheelInfo, index) => {
      console.log(`\n${index + 1}. ${wheelInfo.name}:`);
      console.log(`   Type: ${wheelInfo.mesh.type}`);
      console.log(`   Position: (${wheelInfo.position.x.toFixed(2)}, ${wheelInfo.position.y.toFixed(2)}, ${wheelInfo.position.z.toFixed(2)})`);
      console.log(`   Parent: ${wheelInfo.parent.name || 'Scene'}`);
      
      if (wheelInfo.mesh.geometry) {
        const vertexCount = wheelInfo.mesh.geometry.attributes.position.count;
        console.log(`   Vertices: ${vertexCount.toLocaleString()}`);
      }
    });
    
    console.log('\n===== END WHEEL INFO =====\n');
  }
}

// Make available globally
window.WheelManager = WheelManager;
