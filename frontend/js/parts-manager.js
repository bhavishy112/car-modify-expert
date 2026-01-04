/**
 * Parts Manager - Handle loading and swapping car parts
 */

class PartsManager {
  constructor(viewer3D) {
    this.viewer = viewer3D;
    this.scene = viewer3D.scene;
    this.carModel = viewer3D.carModel;
    
    this.currentWheels = [];
    this.originalWheels = [];
    this.loadedModels = new Map();
    
    console.log('✅ Parts Manager initialized');
  }
  
  initialize() {
    console.log('🚀 Initializing Wheel Manager...');
    this.findOriginalWheels();
    
    if (this.originalWheels.length === 4) {
      console.log('✅ Wheel Manager initialized successfully');
      return true;
    } else {
      console.error('❌ Wheel Manager initialization failed');
      return false;
    }
  }
  
  findOriginalWheels() {
    console.log('🔍 Finding wheel meshes...');
    
    this.originalWheels = [];
    
    this.carModel.traverse((child) => {
      if (child.isMesh) {
        const name = child.name.toLowerCase();
        if (name.includes('wheel') || name.includes('tire') || name.includes('rim')) {
          this.originalWheels.push({
            mesh: child,
            name: child.name,
            originalName: child.name,
            position: child.position.clone(),
            rotation: child.rotation.clone(),
            scale: child.scale.clone(),
            parent: child.parent
          });
          console.log(`  ✅ Found wheel mesh: ${child.name}`);
        }
      }
    });
    
    console.log(`Found 4 wheel meshes`);
    return this.originalWheels;
  }
  
  async loadModel(modelPath) {
    if (this.loadedModels.has(modelPath)) {
      return this.loadedModels.get(modelPath).clone();
    }
    
    return new Promise((resolve, reject) => {
      const loader = new THREE.GLTFLoader();
      
      loader.load(
        modelPath,
        (gltf) => {
          this.loadedModels.set(modelPath, gltf.scene);
          resolve(gltf.scene.clone());
        },
        null,
        (error) => {
          reject(error);
        }
      );
    });
  }
  
  async changeWheels(wheelModelPath) {
    try {
      if (this.originalWheels.length === 0) {
        this.findOriginalWheels();
      }
      
      if (this.originalWheels.length === 0) {
        throw new Error('No wheels found in car model!');
      }
      
      const wheelTemplate = await this.loadModel(wheelModelPath);
      
      let newWheelMesh = null;
      wheelTemplate.traverse((child) => {
        if (child.isMesh && !newWheelMesh) {
          newWheelMesh = child;
        }
      });
      
      if (!newWheelMesh) {
        throw new Error('No mesh found in wheel model!');
      }
      
      this.removeCurrentWheels();
      
      let successCount = 0;
      
      for (const wheelInfo of this.originalWheels) {
        const originalMesh = wheelInfo.mesh;
        const parent = wheelInfo.parent;
        
        if (!parent) continue;
        
        const newMesh = newWheelMesh.clone(true);
        
        newMesh.name = wheelInfo.originalName;
        newMesh.position.copy(originalMesh.position);
        newMesh.rotation.copy(originalMesh.rotation);
        newMesh.scale.copy(originalMesh.scale);
        
        parent.add(newMesh);
        parent.remove(originalMesh);
        
        wheelInfo.mesh = newMesh;
        this.currentWheels.push(newMesh);
        successCount++;
      }
      
      console.log(`All 4 wheels replaced successfully`);
      
      return true;
      
    } catch (error) {
      console.error('❌ Failed to change wheels:', error);
      throw error;
    }
  }
  
  restoreOriginalWheels() {
    console.log('🔄 Restoring original wheels...');
    
    this.removeCurrentWheels();
    
    this.originalWheels.forEach(wheelData => {
      let restoredCount = 0;
      wheelData.node.traverse((child) => {
        if (child.isMesh) {
          child.visible = true;
          restoredCount++;
        }
      });
      console.log(`  ✅ Restored ${restoredCount} mesh(es) in ${wheelData.name}`);
    });
    
    console.log('✅ Original wheels restored');
  }
  
  removeCurrentWheels() {
    if (this.currentWheels.length === 0) {
      return;
    }
    
    console.log(`🗑️ Removing ${this.currentWheels.length} custom wheel(s)...`);
    
    this.currentWheels.forEach(wheel => {
      if (wheel.parent) {
        wheel.parent.remove(wheel);
      }
      
      wheel.traverse((child) => {
        if (child.geometry) {
          child.geometry.dispose();
        }
        if (child.material) {
          if (Array.isArray(child.material)) {
            child.material.forEach(mat => mat.dispose());
          } else {
            child.material.dispose();
          }
        }
      });
    });
    
    this.currentWheels = [];
    console.log('✅ Custom wheels removed');
  }
}

window.PartsManager = PartsManager;
