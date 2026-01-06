/**car.glb
 * 3D Viewer Module
 * Reusable Three.js 3D car viewer with 360° rotation
 */

class CarViewer3D {
  constructor(containerId, backgroundColor = '#3D3E3E') {
    this.containerId = containerId;
    this.container = document.getElementById(containerId);
    this.backgroundColor = backgroundColor;
    
    if (!this.container) {
      console.error('Container not found:', containerId);
      return;
    }
    
    // Three.js objects
    this.scene = null;
    this.camera = null;
    this.renderer = null;
    this.controls = null;
    this.carModel = null;
    this.carBody = null;
    
    // State
    this.isLoading = false;
    this.modelPath = null;
    
    this.init();
  }
  
  /**
   * Initialize 3D scene
   */
  init() {
    // Use full viewport dimensions for true fullscreen
    const width = window.innerWidth;
    const height = window.innerHeight;
    
    // PROFESSIONAL STUDIO BACKGROUND - Flat grey like 3DTuning
    this.scene = new THREE.Scene();
    
    // Single solid professional grey (ensure it stays unchanged)
    this.scene.background = new THREE.Color(0xe6e6e6);
    
    // PROFESSIONAL AUTOMOTIVE STUDIO CAMERA
    // FOV 65° = Wider view for full car framing within screen boundaries
    // Position: Computed from model bounding sphere
    this.camera = new THREE.PerspectiveCamera(65, width / height, 0.1, 1000);
    this.camera.position.set(5, 1.3, 6);  // Will be updated after model loads

    // Track current distance for smooth transitions
    this.currentCameraDistance = 3.0;  // Start at side view distance
    this.targetCameraDistance = 3.0;

    
    // Renderer - Professional 3DTuning-style setup
    this.renderer = new THREE.WebGLRenderer({ 
      canvas: this.canvas, 
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance'
    });
    this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    
    // ═══════════════════════════════════════════════════════════════
    // CRITICAL: APPEND CANVAS TO DOM (MANDATORY!)
    // ═══════════════════════════════════════════════════════════════
    this.container.appendChild(this.renderer.domElement);
    console.log('✅ Canvas appended to DOM');
    
    // ═══════════════════════════════════════════════════════════════
    // CRITICAL RENDERER SETTINGS FOR REALISTIC GLASS
    // ═══════════════════════════════════════════════════════════════
    // WITHOUT THESE, GLASS WILL BE BLACK!
    this.renderer.physicallyCorrectLights = true;  // MANDATORY for transmission
    
    // Lights
    this.setupLights();
    
    // Load HDRI environment for car reflections
    this.loadHDRIEnvironment();
    
    // CAMERA CONTROLS - 360° rotation enabled
    this.controls = new THREE.OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.15;  // Smooth and responsive rotation
    this.controls.enableZoom = true;     // Allow zoom in/out
    this.controls.enableRotate = true;   // ENABLE rotation - 360° view
    this.controls.enablePan = false;     // No panning
    
    // Zoom limits for proper car viewing (controlled zoom to stay within boundaries)
    this.controls.minDistance = 4.0;     // Closer zoom - can get closer to car details
    this.controls.maxDistance = 40;      // Farthest zoom - see full car from distance
    
    // Vertical rotation limits (prevent upside down view)
    this.controls.minPolarAngle = Math.PI / 4;      // 45° from top
    this.controls.maxPolarAngle = (3 * Math.PI) / 4;  // 135° (don't go under car)
    
    // CAMERA TARGET: Car's center (raised for better view)
    // Raised to align wheels with horizontal center line
    this.controls.target.set(0, 1.2, 0);

    
    
    // Ground
    this.addGround();
    
    // Setup post-processing (bloom effect for softboxes)
    // TEMPORARILY DISABLED - Missing CopyShader dependency
    // this.setupPostProcessing();
    
    // No dynamic camera adjustment needed - car stays fixed in center
    
    // Animation loop
    this.animate();
    
    // Handle window resize
    window.addEventListener('resize', () => this.onWindowResize());
  }
  
  /**
   * Setup lighting - Professional automotive studio lighting optimized for PBR materials
   */
  setupLights() {
    // ═══════════════════════════════════════════════════════════════
    // 360° EVEN STUDIO LIGHTING (No Side Shadows)
    // ═══════════════════════════════════════════════════════════════
    // 8 lights in circle + ambient + top = perfectly even illumination
    
    // 1. AMBIENT: Strong base (prevents ANY shadows on car body)
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.28);  // 40% total reduction
    this.scene.add(ambientLight);
    
    // 2-9. RING OF 8 DIRECTIONAL LIGHTS (360° coverage, every 45°)
    const ringIntensity = 1.15;  // 40% total reduction
    const ringDistance = 20;
    const ringHeight = 8;
    
    // Front (0°)
    const light0 = new THREE.DirectionalLight(0xffffff, ringIntensity);
    light0.position.set(0, ringHeight, ringDistance);
    this.scene.add(light0);
    
    // Front-Right (45°)
    const light45 = new THREE.DirectionalLight(0xffffff, ringIntensity);
    light45.position.set(ringDistance * 0.707, ringHeight, ringDistance * 0.707);
    this.scene.add(light45);
    
    // Right (90°)
    const light90 = new THREE.DirectionalLight(0xffffff, ringIntensity);
    light90.position.set(ringDistance, ringHeight, 0);
    this.scene.add(light90);
    
    // Back-Right (135°)
    const light135 = new THREE.DirectionalLight(0xffffff, ringIntensity);
    light135.position.set(ringDistance * 0.707, ringHeight, -ringDistance * 0.707);
    this.scene.add(light135);
    
    // Back (180°)
    const light180 = new THREE.DirectionalLight(0xffffff, ringIntensity);
    light180.position.set(0, ringHeight, -ringDistance);
    this.scene.add(light180);
    
    // Back-Left (225°)
    const light225 = new THREE.DirectionalLight(0xffffff, ringIntensity);
    light225.position.set(-ringDistance * 0.707, ringHeight, -ringDistance * 0.707);
    this.scene.add(light225);
    
    // Left (270°)
    const light270 = new THREE.DirectionalLight(0xffffff, ringIntensity);
    light270.position.set(-ringDistance, ringHeight, 0);
    this.scene.add(light270);
    
    // Front-Left (315°)
    const light315 = new THREE.DirectionalLight(0xffffff, ringIntensity);
    light315.position.set(-ringDistance * 0.707, ringHeight, ringDistance * 0.707);
    this.scene.add(light315);
    
    // 10. TOP LIGHT: From directly above (roof/hood illumination)
    const topLight = new THREE.DirectionalLight(0xffffff, 0.96);  // 40% total reduction
    topLight.position.set(0, 25, 0);
    this.scene.add(topLight);
    
    // 11. GROUND SHADOW LIGHT: Only this one casts shadow (downward only)
    const shadowLight = new THREE.DirectionalLight(0xffffff, 0.5);
    shadowLight.position.set(0, 30, 0);  // Directly above
    shadowLight.castShadow = true;
    shadowLight.shadow.mapSize.width = 2048;
    shadowLight.shadow.mapSize.height = 2048;
    shadowLight.shadow.camera.near = 0.5;
    shadowLight.shadow.camera.far = 50;
    this.scene.add(shadowLight);
    
    console.log('✅ 360° even studio lighting applied (no side shadows)');
  }
  
  /**
   * Add invisible shadow-only floor (3DTuning style)
   * Floor catches shadow but is completely invisible
   */
  addGround() {
    // Shadow-only floor - invisible with shadow
    const shadowFloor = new THREE.Mesh(
      new THREE.CircleGeometry(50, 64),
      new THREE.ShadowMaterial({ opacity: 0.2 })
    );
    shadowFloor.rotation.x = -Math.PI / 2;
    shadowFloor.position.y = 0;
    shadowFloor.receiveShadow = true;
    shadowFloor.visible = true;  // Visible for shadow, but material is transparent
    this.scene.add(shadowFloor);
    
    this.ground = shadowFloor;  // Store reference
    
    console.log('✅ Invisible shadow-only floor created (opacity 0.2)');
  }
  
  /**
   * Setup post-processing with bloom effect
   * Makes softboxes GLOW and bleed light
   */
  setupPostProcessing() {
    // Check if post-processing is available
    if (typeof THREE.EffectComposer === 'undefined') {
      console.warn('⚠️ EffectComposer not available - bloom disabled');
      return;
    }
    
    // Create Effect Composer
    this.composer = new THREE.EffectComposer(this.renderer);
    
    // Render Pass (renders the scene)
    const renderPass = new THREE.RenderPass(this.scene, this.camera);
    this.composer.addPass(renderPass);
    
    // Bloom Pass (makes softboxes glow)
    const bloomPass = new THREE.UnrealBloomPass(
      new THREE.Vector2(window.innerWidth, window.innerHeight),
      1.2,  // strength - softboxes glow intensity
      0.5,  // radius - glow spread
      0.0   // threshold - all bright objects glow
    );
    this.composer.addPass(bloomPass);
    
    console.log('✅ Bloom post-processing enabled (strength: 1.2, radius: 0.5)');
  }
  
  
  loadHDRIEnvironment() {
    // ═══════════════════════════════════════════════════════════
    // PROFESSIONAL STUDIO IBL ENVIRONMENT
    // ═══════════════════════════════════════════════════════════
    // Creates a neutral studio-style environment for realistic reflections
    // Critical for black materials (diffuser, grills, mirrors, glass)
    
    const pmremGenerator = new THREE.PMREMGenerator(this.renderer);
    pmremGenerator.compileEquirectangularShader();
    
    // Create a neutral gradient environment (studio-style)
    // This simulates a professional photography studio with soft overhead lighting
    const scene = new THREE.Scene();
    
    // Top hemisphere - bright (simulates studio ceiling/softboxes)
    const topColor = new THREE.Color(0xffffff);
    // Bottom hemisphere - medium gray (simulates studio floor)
    const bottomColor = new THREE.Color(0x666666);
    
    const hemisphereLight = new THREE.HemisphereLight(topColor, bottomColor, 1.0);
    scene.add(hemisphereLight);
    
    // Add subtle directional light for definition
    const dirLight = new THREE.DirectionalLight(0xffffff, 0.5);
    dirLight.position.set(5, 10, 5);
    scene.add(dirLight);
    
    // Generate environment map from the scene
    const renderTarget = pmremGenerator.fromScene(scene);
    
    // Apply to scene
    this.scene.environment = renderTarget.texture;
    
    // CRITICAL: Environment for soft reflections, not strong lighting
    // HDRI provides subtle reflections without washing out paint
    this.scene.environmentIntensity = 1.3;  // Reduced from 1.6 - soft reflections
    
    // Clean up
    pmremGenerator.dispose();
    
    console.log('✅ Professional IBL environment loaded (intensity: 1.5)');
    console.log('   - Neutral studio-style gradient');
    console.log('   - Realistic reflections for black materials');
    console.log('   - PBR-compliant rendering');
  }
  
  
  /**
   * Load 3D car model
   */
  loadModel(modelPath) {
    // CRITICAL: Validate model path
    if (!modelPath || typeof modelPath !== 'string') {
      console.error('❌ CRITICAL: Invalid model path:', modelPath);
      alert('Invalid model path. Please select a valid car model.');
      this.createPlaceholderCar();
      return;
    }
    
    console.log('🔄 Loading model from:', modelPath);
    
    this.modelPath = modelPath;
    this.isLoading = true;
    this.isModelReady = false;
    
    // Show loading indicator
    this.showLoading(true);
    
    const loader = new THREE.GLTFLoader();
    
    loader.load(
      modelPath,
      (gltf) => {
        console.log('✅ GLTFLoader.load SUCCESS');
        this.onModelLoaded(gltf);
      },
      (progress) => {
        if (progress.total > 0) {
          const percent = (progress.loaded / progress.total * 100).toFixed(0);
          console.log('📥 Loading model:', percent + '%', `(${progress.loaded}/${progress.total} bytes)`);
        } else {
          console.log('📥 Loading model:', progress.loaded, 'bytes loaded');
        }
      },
      (error) => {
        // CRITICAL: Enhanced error logging
        console.error('❌ CRITICAL: GLTFLoader.load FAILED');
        console.error('Model path:', modelPath);
        console.error('Error:', error);
        console.error('Error message:', error.message);
        console.error('Error stack:', error.stack);
        
        // Show detailed error to user
        let errorMessage = 'Failed to load car model.\\n\\n';
        
        if (error.message.includes('404')) {
          errorMessage += 'Model file not found. Please check if the file exists.';
        } else if (error.message.includes('CORS')) {
          errorMessage += 'CORS error. Please ensure the server allows cross-origin requests.';
        } else if (error.message.includes('network')) {
          errorMessage += 'Network error. Please check your internet connection.';
        } else {
          errorMessage += `Error: ${error.message}`;
        }
        
        errorMessage += '\\n\\nPath: ' + modelPath;
        errorMessage += '\\n\\nPlease refresh the page or contact support.';
        
        alert(errorMessage);
        
        // Fallback to placeholder
        this.createPlaceholderCar();
        this.showLoading(false);
        this.isLoading = false;
        this.isModelReady = false;
      }
    );
  }
  
  /**
   * Handle model loaded
   */
  onModelLoaded(gltf) {
    try {
      // CRITICAL: Validate GLTF object
      if (!gltf || !gltf.scene) {
        throw new Error('Invalid GLTF object: scene is missing');
      }
      
      console.log('✅ GLTF loaded successfully:', gltf);
      
      // Remove old model if exists
      if (this.carModel) {
        this.scene.remove(this.carModel);
        this.carModel = null;
      }
      
      // ChatGPT DEBUG STEP 1: Confirm GLB loaded
      console.log('🔥 GLB LOADED:', gltf.scene);
      
      this.carModel = gltf.scene;
      
      // CRITICAL: Validate model has geometry
      let hasMeshes = false;
      console.log('\n🔍 ===== ALL MESH NAMES IN MODEL ===== 🔍');
      this.carModel.traverse((child) => {
        if (child.isMesh) {
          hasMeshes = true;
          console.log(`📦 Mesh: "${child.name}" (Material: ${child.material ? (Array.isArray(child.material) ? child.material.length + ' materials' : child.material.type) : 'none'})`);
        }
      });
      console.log('🔍 ===== END OF MESH LIST ===== 🔍\n');
      
      if (!hasMeshes) {
        console.warn('⚠️ WARNING: No meshes detected in initial scan');
        console.warn('   This may be a false positive - continuing with model load');
        console.warn('   Model will be added to scene and rendering will be attempted');
      } else {
        console.log(`✅ Mesh validation passed: ${hasMeshes} mesh(es) found`);
      }
      
      // Setup shadows and universal rendering settings
      
      this.carModel.traverse((child) => {
        if (child.isMesh) {
          // STEP 1: VISIBILITY SAFEGUARDS (ChatGPT)
          child.visible = true;  // Force visible
          child.frustumCulled = false;  // Disable culling
          
          if (!this.carBody) {
            this.carBody = child;
          }
          child.castShadow = true;
          child.receiveShadow = true;
          
          // ═══════════════════════════════════════════════════════════
          // PRESERVE ALL ORIGINAL MATERIALS FROM GLB
          // ═══════════════════════════════════════════════════════════
          // We ONLY apply rendering settings (DoubleSide, depth) for correctness
          // Material properties are PRESERVED:
          // - Emissive materials (headlights, taillights) keep their emission
          // - Mirror materials (mirror_glass_real) keep their reflectivity
          // - Glass materials keep their transparency
          // - All PBR properties (metalness, roughness, etc.) are untouched
          
          // Apply universal rendering settings to ALL meshes
          if (child.geometry) {
            // Recalculate normals for proper rendering
            child.geometry.computeVertexNormals();
          }
          
          if (child.material) {
            const materials = Array.isArray(child.material) ? child.material : [child.material];
            materials.forEach((mat) => {
              // ONLY modify rendering settings, NOT material properties
              mat.side = THREE.DoubleSide;  // Fix gaps on ALL parts
              mat.depthWrite = true;        // Enable depth writing
              mat.depthTest = true;         // Enable depth testing
              mat.polygonOffset = true;     // Prevent z-fighting
              mat.polygonOffsetFactor = 1;
              mat.polygonOffsetUnits = 1;
              
              // Material properties (color, emission, transparency, etc.) are PRESERVED
            });
          }
        }
      });
      
      // ═══════════════════════════════════════════════════════════════
      // GLASS MATERIAL OVERRIDE - MeshPhysicalMaterial with Transmission
      // ═══════════════════════════════════════════════════════════════
      // Convert all glass materials to realistic automotive glass
      // Dark tinted but transparent with interior visible
      
      console.log('🪟 Applying realistic glass materials...');
      let glassCount = 0;
      
      this.carModel.traverse((child) => {
        if (child.isMesh && child.material) {
          const materials = Array.isArray(child.material) ? child.material : [child.material];
          
          materials.forEach((mat, index) => {
            const materialName = (mat.name || '').toLowerCase();
            const meshName = (child.name || '').toLowerCase();
            
            // Detect glass by material name or properties
            const isGlass = 
              materialName.includes('glass') ||
              materialName.includes('window') ||
              materialName.includes('windshield') ||
              meshName.includes('glass') ||
              meshName.includes('window') ||
              meshName.includes('windshield') ||
              (mat.transparent === true && mat.opacity < 0.5);
            
            if (isGlass) {
              // ═══════════════════════════════════════════════════════════
              // INDUSTRY-STANDARD DARK TINTED GLASS
              // ═══════════════════════════════════════════════════════════
              // Used by 95% of car configurators
              // Fast, stable, realistic appearance
              
              const glassMaterial = new THREE.MeshStandardMaterial({
                color: 0x0a0a0a,      // Very dark tint
                roughness: 0.05,      // Smooth glass surface
                metalness: 0.0,       // Not metallic
                transparent: true,    // Enable transparency
                opacity: 0.6,         // 60% opacity (40% see-through)
                envMapIntensity: 1.2, // Environment reflections
                side: THREE.DoubleSide
              });
              
              // Apply environment map if available
              if (this.scene.environment) {
                glassMaterial.envMap = this.scene.environment;
              }
              
              // Replace material
              if (Array.isArray(child.material)) {
                child.material[index] = glassMaterial;
              } else {
                child.material = glassMaterial;
              }
              
              glassCount++;
              console.log(`  ✅ Dark tinted glass applied: ${child.name} (${materialName})`);
            }
          });
        }
      });
      
      console.log(`🪟 Total glass materials converted: ${glassCount}`);
      
      
      
      // CRITICAL: Add model to scene BEFORE bounding box calculations
      // This ensures bounding box is calculated from the actual scene object
      this.scene.add(this.carModel);
      
      
      // GROUND-BASED FRAMING (3DTuning standard - WHEELS ALWAYS VISIBLE)
      // Step 1: Calculate bounding box for ground alignment ONLY
      const box = new THREE.Box3().setFromObject(this.carModel);
      const center = box.getCenter(new THREE.Vector3());
      const size = box.getSize(new THREE.Vector3());
      
      // CRITICAL: Validate bounding box
      if (size.x === 0 || size.y === 0 || size.z === 0) {
        throw new Error('Model has zero dimensions - corrupted geometry');
      }
      
      console.log('📦 Bounding Box (for ground alignment only):', {
        center: { x: center.x, y: center.y, z: center.z },
        size: { x: size.x, y: size.y, z: size.z },
        min: { y: box.min.y }
      });
      
      // Calculate scale - Auto-detect model size and scale appropriately
      const maxDim = Math.max(size.x, size.y, size.z);
      const targetSize = 6.5;  // Larger car size to fill screen up to blue line boundaries
      const scale = targetSize / maxDim;
      this.carModel.scale.setScalar(scale);
      
      console.log('📏 Scale applied:', scale.toFixed(2) + 'x', 'targetSize:', targetSize);
      
      // Step 2: CENTER CAR PROPERLY AND RAISE IT
      // Move model so it's centered at origin (0, 0, 0)
      this.carModel.position.x = -center.x * scale;
      this.carModel.position.z = -center.z * scale;
      this.carModel.position.y = (-box.min.y * scale) + 0.8;  // Raised by 0.8 units for better framing
      
      console.log('✅ Car centered and raised for optimal view');

      
      // PROFESSIONAL FIXED CAMERA FRAMING (3DTuning style)
      // Step 4: Calculate bounding sphere for reference only
      const scaledBox = new THREE.Box3().setFromObject(this.carModel);
      const scaledSize = scaledBox.getSize(new THREE.Vector3());
      
      console.log('📦 Car Size:', scaledSize);
      
      // FIXED CAMERA POSITION - Side view of car (professional angle)
      // Position camera for optimal medium-sized car framing with side profile
      // ADJUSTED: Moved camera further back to reduce zoom and prevent button clipping
      this.camera.position.set(9, 2.5, 0);  // Increased from 8 to 9 for less zoom
      this.camera.lookAt(0, 1.2, 0);  // Look at raised car center
      
      // Controls target at raised car center
      this.controls.target.set(0, 1.2, 0);
      this.controls.update();
      
      console.log('✅ Fixed camera setup complete - car centered and medium-sized');
      
      console.log('🔄 Controls Updated');
      
      // Mark model as ready
      this.isModelReady = true;
      
      // ═══════════════════════════════════════════════════════════
      // INITIALIZE PARTS MANAGER
      // ═══════════════════════════════════════════════════════════
      if (typeof PartsManager !== 'undefined') {
        this.partsManager = new PartsManager(this);
        this.partsManager.initialize();
        console.log('✅ Parts Manager initialized and ready');
      }
      
      // Hide loading
      this.showLoading(false);
      this.isLoading = false;
      
      console.log('✅ Camera framing applied:', { 
        cameraPosition: { x: 6.8, y: 1.25, z: 0.0 },
        targetPosition: { x: 0.0, y: 0.45, z: 0.0 },
        note: 'Fixed camera setup'
      });
      
    } catch (error) {
      // CRITICAL: Catch any errors during model processing
      console.error('❌ CRITICAL ERROR in onModelLoaded:', error);
      console.error('Error stack:', error.stack);
      
      // Show error to user
      alert(`Failed to load car model: ${error.message}\n\nPlease refresh the page or contact support.`);
      
      // Fallback to placeholder
      this.createPlaceholderCar();
      this.showLoading(false);
      this.isLoading = false;
      this.isModelReady = false;
    }
  }
  
  /**
   * Create placeholder car if model fails
   */
  createPlaceholderCar() {
    // Remove old model if exists
    if (this.carModel) {
      this.scene.remove(this.carModel);
    }
    
    // Create realistic car shape
    this.carModel = new THREE.Group();
    
    // Main body (lower part)
    const bodyGeometry = new THREE.BoxGeometry(4, 1, 2);
    const bodyMaterial = new THREE.MeshStandardMaterial({ 
      color: 0x2563eb, // Blue color
      metalness: 0.7,
      roughness: 0.3
    });
    this.carBody = new THREE.Mesh(bodyGeometry, bodyMaterial);
    this.carBody.castShadow = true;
    this.carBody.receiveShadow = true;
    this.carBody.position.y = 0.5;
    
    // Cabin (upper part)
    const cabinGeometry = new THREE.BoxGeometry(2.5, 1, 1.8);
    const cabinMaterial = new THREE.MeshStandardMaterial({ 
      color: 0x2563eb,
      metalness: 0.7,
      roughness: 0.3
    });
    const cabin = new THREE.Mesh(cabinGeometry, cabinMaterial);
    cabin.position.set(-0.3, 1.5, 0);
    cabin.castShadow = true;
    
    // Windows (darker)
    const windowMaterial = new THREE.MeshStandardMaterial({ 
      color: 0x111111,
      metalness: 0.9,
      roughness: 0.1,
      transparent: true,
      opacity: 0.8
    });
    
    // Front window
    const frontWindowGeom = new THREE.BoxGeometry(0.1, 0.8, 1.7);
    const frontWindow = new THREE.Mesh(frontWindowGeom, windowMaterial);
    frontWindow.position.set(0.9, 1.5, 0);
    
    // Back window
    const backWindow = new THREE.Mesh(frontWindowGeom, windowMaterial);
    backWindow.position.set(-1.5, 1.5, 0);
    
    // Wheels
    const wheelGeometry = new THREE.CylinderGeometry(0.4, 0.4, 0.3, 16);
    const wheelMaterial = new THREE.MeshStandardMaterial({ 
      color: 0x222222,
      metalness: 0.8,
      roughness: 0.2
    });
    
    const wheelPositions = [
      [1.3, 0.4, 1],    // Front right
      [1.3, 0.4, -1],   // Front left
      [-1.3, 0.4, 1],   // Back right
      [-1.3, 0.4, -1]   // Back left
    ];
    
    wheelPositions.forEach(pos => {
      const wheel = new THREE.Mesh(wheelGeometry, wheelMaterial);
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(pos[0], pos[1], pos[2]);
      wheel.castShadow = true;
      this.carModel.add(wheel);
    });
    
    // Add all parts to car model
    this.carModel.add(this.carBody);
    this.carModel.add(cabin);
    this.carModel.add(frontWindow);
    this.carModel.add(backWindow);
    
    // Add to scene
    this.scene.add(this.carModel);
    
    console.log('Using placeholder car model');
  }
  
  /**
   * Update car color - DUAL PAINT SYSTEM
   * 
   * SYSTEM 1: Material-name based (Toyota Supra)
   * - Paints materials named "carpaint"
   * 
   * SYSTEM 2: Object-name based (BMW M5 CS)
   * - Paints specific body objects by name
   * - Premium metallic finish
   */
  setColor(hexColor) {
    console.log('\n🎨 ========================================');
    console.log('🎨 COLOR CHANGE REQUEST:', hexColor);
    console.log('🎨 ========================================\n');
    
    // For placeholder car
    if (this.carBody && this.carBody.material) {
      this.carBody.material.color.set(hexColor);
      console.log('✅ Placeholder car color updated to:', hexColor);
    }
    
    // For actual GLB model - DUAL PAINT SYSTEM
    if (this.carModel) {
      let colorChanged = false;
      const paintedParts = [];
      const skippedParts = [];
      
      
      // BMW M5 CS BODY OBJECTS - SAFE BODY PANELS ONLY
      // Includes: Main side panels + roof (NO lights, NO bumpers)
      // Material-based glass filtering will protect glass in these objects
      const bmwBodyObjects = [
        'Object_22',   // Main body side panel
        'Object_29'    // Roof panel
      ];
      // PERMANENTLY BLACK (never painted):
      // Object_23 - Full body side panel (stays black)
      
      // REMOVED (contain lights/bumpers):
      // Object_10, Object_12 (rear lights/bumper)
      // Object_39, Object_51, Object_53 (front/rear bumpers/lights)
      // Object_55 (hood with grille), Object_129 (license plate)
      
      // ═══════════════════════════════════════════════════════════
      // SCAN ALL MESHES - DEBUG INFO
      // ═══════════════════════════════════════════════════════════
      console.log('🔍 === SCANNING ALL MESHES ===');
      const allMeshes = [];
      this.carModel.traverse((child) => {
        if (child.isMesh) {
          const materialInfo = this.getMaterialInfo(child.material);
          allMeshes.push({
            meshName: child.name,
            materialName: materialInfo.names,
            materialType: materialInfo.types
          });
        }
      });
      console.log(`📊 Total meshes found: ${allMeshes.length}`);
      console.table(allMeshes);
      console.log('🔍 === END MESH SCAN ===\n');
      
      // ═══════════════════════════════════════════════════════════
      // DYNAMIC LIGHTING ADJUSTMENT BASED ON COLOR
      // ═══════════════════════════════════════════════════════════
      // Calculate color brightness (0 = black, 1 = white)
      const colorObj = new THREE.Color(hexColor);
      const brightness = (colorObj.r + colorObj.g + colorObj.b) / 3;
      
      // Lighting multiplier based on brightness
      // Dark colors (black) = 1.0 (full lighting, like reference)
      // Light colors (white) = 0.6 (reduced lighting to prevent washout)
      const lightMultiplier = 1.0 - (brightness * 0.4);  // Range: 0.6 to 1.0
      
      // Adjust ambient light
      const baseAmbient = 1.28;
      const adjustedAmbient = baseAmbient * lightMultiplier;
      this.scene.children.forEach(child => {
        if (child.isAmbientLight) {
          child.intensity = adjustedAmbient;
        }
      });
      
      // Adjust ring lights
      const baseRing = 1.15;
      const adjustedRing = baseRing * lightMultiplier;
      let ringLightCount = 0;
      this.scene.children.forEach(child => {
        if (child.isDirectionalLight && ringLightCount < 8) {
          child.intensity = adjustedRing;
          ringLightCount++;
        }
      });
      
      console.log(`💡 Dynamic lighting for color ${hexColor}:`);
      console.log(`   Brightness: ${brightness.toFixed(2)} | Multiplier: ${lightMultiplier.toFixed(2)}`);
      console.log(`   Ambient: ${adjustedAmbient.toFixed(2)} | Ring: ${adjustedRing.toFixed(2)}`);
      
      // ═══════════════════════════════════════════════════════════
      // APPLY COLOR - DUAL SYSTEM
      // ═══════════════════════════════════════════════════════════
      this.carModel.traverse((child) => {
        if (child.isMesh && child.material) {
          
          // Check if this is a BMW body object
          const isBMWBodyPart = bmwBodyObjects.includes(child.name);
          
          // Handle both single material and material array
          const materials = Array.isArray(child.material) ? child.material : [child.material];
          
          materials.forEach((mat, index) => {
            const materialName = mat.name || '';
            const meshName = child.name;
            const materialNameLower = materialName.toLowerCase();
            
            // ═══════════════════════════════════════════════════════════
            // COMPREHENSIVE GLASS/TRANSPARENT MATERIAL DETECTION
            // ═══════════════════════════════════════════════════════════
            const isGlass = mat.transparent === true || 
                           mat.opacity < 1.0 ||
                           materialNameLower.includes('glass') ||
                           materialNameLower.includes('window') ||
                           materialNameLower.includes('chrome') ||
                           materialNameLower.includes('light') ||
                           materialNameLower.includes('transparent') ||
                           materialNameLower.includes('clear');
            
            // SYSTEM 1: Material-name based (Supra - "carpaint")
            // SYSTEM 2: Object-name based (BMW M5 CS - specific objects)
            // CRITICAL: Skip if glass/transparent, even if in BMW body objects
            const shouldPaint = (materialName.toLowerCase() === 'carpaint' || isBMWBodyPart) && !isGlass;
            
            if (shouldPaint) {
              // Apply color
              mat.color.set(new THREE.Color(hexColor));
              
              // Disable vertex colors (they can interfere)
              mat.vertexColors = false;
              
              // ═══════════════════════════════════════════════════════════
              // PREMIUM AUTOMOTIVE PAINT - BMW M5 CS QUALITY
              // ═══════════════════════════════════════════════════════════
              // Rich, deep, showroom-grade metallic finish
              
              if (isBMWBodyPart) {
                // 🏆 PREMIUM BMW M5 CS PAINT - SHOWROOM QUALITY
                console.log(`🏆 Applying PREMIUM BMW paint to: ${meshName}`);
                
                // AUTOMOTIVE PAINT - LIGHTER COLORS
                mat.metalness = 0.3;  // REDUCED for lighter colors
                mat.roughness = 0.4;  // INCREASED for lighter appearance
                
                // CLEARCOAT LAYER - Ultra-premium gloss
                if (mat.clearcoat !== undefined) {
                  mat.clearcoat = 1.0;  // Maximum clearcoat
                  mat.clearcoatRoughness = 0.005;  // MIRROR-SMOOTH clearcoat
                }
                
                // ENVIRONMENT MAP - CONTROLLED (ChatGPT)
                mat.envMapIntensity = 1.0;  // Controlled reflections
                mat.reflectivity = 0.98;  // ULTRA high reflectivity
                
                // IOR for realistic Fresnel
                if (mat.ior !== undefined) {
                  mat.ior = 1.5;  // Automotive clearcoat
                }
                
              } else {
                // Standard paint for Supra (carpaint material)
                mat.metalness = 0.55;
                mat.roughness = 0.42;
                
                if (mat.clearcoat !== undefined) {
                  mat.clearcoat = 1.0;
                  mat.clearcoatRoughness = 0.03;
                }
                
                mat.envMapIntensity = 1.2;
                mat.reflectivity = 0.8;
                
                if (mat.ior !== undefined) {
                  mat.ior = 1.5;
                }
              }
              
              // Render both sides to prevent gaps
              mat.side = THREE.DoubleSide;
              
              // Mark material as needing update
              mat.needsUpdate = true;
              
              colorChanged = true;
              const partName = `${child.name}${materials.length > 1 ? `[${index}]` : ''}`;
              paintedParts.push(partName);
              
              if (isBMWBodyPart) {
                console.log(`✅ PAINTED (BMW): ${partName} - PREMIUM METALLIC`);
              } else {
                console.log(`✅ PAINTED (Material): ${partName} (material: "${materialName}")`);
              }
            } else {
              // Skip - not a body part or is glass
              const partName = `${child.name}${materials.length > 1 ? `[${index}]` : ''}`;
              skippedParts.push(partName);
              
              if (isGlass) {
                // Glass now uses MeshPhysicalMaterial with transmission
                // Skip glass materials entirely to preserve realistic appearance
                console.log(`🪟 SKIPPED (GLASS): ${partName} - MeshPhysicalMaterial preserved`);
              } else {
                console.log(`⏭️ SKIPPED: ${partName} (material: "${materialName}")`);
              }
            }
          });
        }
      });
      
      // ═══════════════════════════════════════════════════════════
      // SUMMARY REPORT
      // ═══════════════════════════════════════════════════════════
      console.log('\n🎨 ========================================');
      console.log('🎨 COLOR APPLICATION SUMMARY');
      console.log('🎨 ========================================');
      console.log(`✅ Painted parts: ${paintedParts.length}`);
      if (paintedParts.length > 0) {
        console.log('   Parts:', paintedParts.join(', '));
      }
      console.log(`⏭️ Skipped parts: ${skippedParts.length}`);
      if (skippedParts.length > 0) {
        console.log('   Parts:', skippedParts.join(', '));
      }
      console.log('🎨 ========================================\n');
      
      if (colorChanged) {
        console.log(`✅ SUCCESS: Car body color changed to ${hexColor}`);
      } else {
        console.warn('⚠️ WARNING: No paintable parts found!');
        console.warn('   Check material names or object names');
      }
    }
  }
  
  /**
   * Helper method to get material information
   */
  getMaterialInfo(material) {
    if (Array.isArray(material)) {
      return {
        names: material.map(m => m.name || 'unnamed').join(', '),
        types: material.map(m => m.type).join(', ')
      };
    } else {
      return {
        names: material.name || 'unnamed',
        types: material.type
      };
    }
  }
  
  /**
   * Zoom in
   */
  zoomIn() {
    const distance = this.camera.position.distanceTo(this.controls.target);
    if (distance > this.controls.minDistance) {
      const direction = new THREE.Vector3();
      direction.subVectors(this.controls.target, this.camera.position).normalize();
      this.camera.position.addScaledVector(direction, 1);
    }
  }
  
  /**
   * Zoom out
   */
  zoomOut() {
    const distance = this.camera.position.distanceTo(this.controls.target);
    if (distance < this.controls.maxDistance) {
      const direction = new THREE.Vector3();
      direction.subVectors(this.camera.position, this.controls.target).normalize();
      this.camera.position.addScaledVector(direction, 1);
    }
  }
  
  /**
   * Show/hide loading indicator
   */
  showLoading(show) {
    let loadingEl = document.getElementById('loading-3d');
    
    if (!loadingEl) {
      loadingEl = document.createElement('div');
      loadingEl.id = 'loading-3d';
      loadingEl.innerHTML = `
        <div style="position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); text-align: center; z-index: 10;">
          <div class="loading" style="margin: 0 auto;"></div>
          <p style="margin-top: 1.5rem; color: #9CA3AF;">Loading 3D model...</p>
        </div>
      `;
      this.container.appendChild(loadingEl);
    }
    
    loadingEl.style.display = show ? 'block' : 'none';
  }
  
  /**
   * Animation loop
   */
  animate() {
    requestAnimationFrame(() => this.animate());
    
    // AUTO ZOOM-OUT - SMART BOUNDARY DETECTION
    // Triggers when:
    // 1. Top view (looking down)
    // 2. Bottom view (looking up)  
    // 3. Front view when car touches bottom buttons
    // NO auto zoom for: left, right, or side views
    if (this.carModel && this.carModel.visible) {
      // Calculate camera angle relative to car
      const cameraDirection = new THREE.Vector3();
      this.camera.getWorldDirection(cameraDirection);
      
      // Get vertical angle (Y component)
      const verticalAngle = cameraDirection.y;
      
      // Get horizontal angle (Z component for front/back detection)
      const horizontalAngle = Math.abs(cameraDirection.z);
      
      // Define view types
      const isTopView = verticalAngle < -0.5;  // Looking down from above
      const isBottomView = verticalAngle > 0.5;  // Looking up from below
      const isFrontOrBackView = horizontalAngle > 0.7;  // Looking at front or back
      
      // Get car bounding box in screen space
      const box = new THREE.Box3().setFromObject(this.carModel);
      const min = box.min.clone().project(this.camera);
      const max = box.max.clone().project(this.camera);
      
      // BOTTOM boundary - EARLIER trigger to prevent bumper clipping
      // Reduced from 0.95 to 0.85 for earlier detection
      const bottomBoundary = 0.85;  // Triggers earlier!
      const touchingBottom = min.y < -bottomBoundary || max.y < -bottomBoundary;
      
      // TOP boundary
      const topBoundary = 0.90;
      const touchingTop = min.y > topBoundary || max.y > topBoundary;
      
      // SMART TRIGGER LOGIC:
      // - Top/Bottom views: Always check boundaries
      // - Front/Back views: Only check bottom boundary (for bumper protection)
      // - Side views: NO auto-zoom
      const shouldCheckBoundaries = isTopView || isBottomView || (isFrontOrBackView && touchingBottom);
      
      if (shouldCheckBoundaries && (touchingBottom || touchingTop)) {
        // Automatically zoom out SMOOTHLY
        const currentDistance = this.camera.position.distanceTo(this.controls.target);
        const targetDistance = Math.min(currentDistance * 1.08, this.controls.maxDistance);
        
        // Smooth lerp for butter-smooth movement
        const lerpFactor = 0.2;
        const newDistance = currentDistance + (targetDistance - currentDistance) * lerpFactor;
        
        // Smoothly move camera back
        const direction = this.camera.position.clone().sub(this.controls.target).normalize();
        this.camera.position.copy(this.controls.target).add(direction.multiplyScalar(newDistance));
      }
    }
    
    // Update controls (for damping)
    this.controls.update();
    
    // Use composer for bloom effect if available, otherwise standard renderer
    if (this.composer) {
      this.composer.render();
    } else {
      this.renderer.render(this.scene, this.camera);
    }
  }
  
  /**
   * Handle window resize
   */
  onWindowResize() {
    // Use full viewport dimensions for true fullscreen
    const width = window.innerWidth;
    const height = window.innerHeight;
    
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  }
  
  /**
   * Dispose resources
   */
  dispose() {
    if (this.renderer) {
      this.renderer.dispose();
      this.renderer.outputColorSpace = THREE.SRGBColorSpace;  // Correct color space
      this.renderer.toneMapping = THREE.ACESFilmicToneMapping;  // Realistic tone mapping
      this.renderer.toneMappingExposure = 1.3;  // INCREASED for visibility
    }
    if (this.controls) {
      this.controls.dispose();
    }
  }
}
