/**
 * Customization JavaScript with Three.js - REDESIGNED
 * Handles 3D car rendering, floating panels, and customization
 */

const API_URL = 'http://localhost:5000/api';

// Three.js variables
let scene, camera, renderer, controls;
let carModel, carBody;
let currentCar = null;
let selectedColor = null;
let selectedParts = [];
let currentMode = 'colors';
let currentColorTab = 'exterior';
let selectedCategory = null;

/**
 * Initialize customization page
 */
async function initializeCustomization(carId) {
  // Load car details
  currentCar = await getCarDetails(carId);
  
  if (!currentCar) {
    alert('Failed to load car details');
    window.location.href = 'select-car.html';
    return;
  }

  // Update price display
  document.getElementById('base-price').textContent = `$${currentCar.basePrice.toLocaleString()}`;

  // Initialize 3D scene
  init3DScene();

  // Load 3D model
  load3DModel();

  // Load initial content (colors)
  loadColorOptions();
  switchMode('colors');
}

/**
 * Switch between modes (colors, parts, booking)
 */
function switchMode(mode) {
  currentMode = mode;

  // Update menu buttons
  document.querySelectorAll('.menu-btn').forEach(btn => btn.classList.remove('active'));
  document.getElementById(`btn-${mode}`).classList.add('active');

  // Update panel title
  const titles = {
    colors: 'Select Color',
    parts: 'Select Parts',
    booking: 'Complete Booking'
  };
  document.getElementById('panel-title').textContent = titles[mode];

  // Hide all panels
  document.getElementById('colors-panel').style.display = 'none';
  document.getElementById('parts-panel').style.display = 'none';
  document.getElementById('booking-panel').style.display = 'none';

  // Show selected panel
  document.getElementById(`${mode}-panel`).style.display = 'block';

  // Open bottom panel
  document.getElementById('bottom-panel').classList.add('active');

  // Load content based on mode
  if (mode === 'parts' && !selectedCategory) {
    loadPartCategories();
  }
}

/**
 * Close bottom panel
 */
function closePanel() {
  document.getElementById('bottom-panel').classList.remove('active');
  document.querySelectorAll('.menu-btn').forEach(btn => btn.classList.remove('active'));
}

/**
 * Switch color tabs (exterior/interior)
 */
function switchColorTab(tab) {
  currentColorTab = tab;

  // Update tabs
  document.querySelectorAll('.color-tab').forEach(t => t.classList.remove('active'));
  document.getElementById(`tab-${tab}`).classList.add('active');

  // Show/hide grids
  document.getElementById('color-grid-exterior').style.display = tab === 'exterior' ? 'grid' : 'none';
  document.getElementById('color-grid-interior').style.display = tab === 'interior' ? 'grid' : 'none';
}

/**
 * Load color options
 */
function loadColorOptions() {
  const exteriorContainer = document.getElementById('color-grid-exterior');
  const interiorContainer = document.getElementById('color-grid-interior');
  
  if (!currentCar.colors || currentCar.colors.length === 0) {
    // Premium Automotive Metallic Colors - PBR Compatible Base Colors
    const defaultColors = [
      { name: 'Frozen Metallic Blue', hexCode: '#4A6F8F', price: 850, type: 'exterior' },
      { name: 'Midnight Sapphire Blue', hexCode: '#0E2A47', price: 920, type: 'exterior' },
      { name: 'Graphite Shadow Grey', hexCode: '#4B4F54', price: 890, type: 'exterior' },
      { name: 'Champagne Silver Pearl', hexCode: '#C7BEB0', price: 870, type: 'exterior' },
      { name: 'Emerald Performance Green', hexCode: '#0F4D3F', price: 950, type: 'exterior' },
      { name: 'Obsidian Black Crystal', hexCode: '#111214', price: 1000, type: 'exterior' },
      { name: 'Crimson Velocity Red', hexCode: '#8E1B1B', price: 940, type: 'exterior' },
      { name: 'Molten Copper Metallic', hexCode: '#9C4A1A', price: 880, type: 'exterior' },
      { name: 'Pearl Glacier White', hexCode: '#EDEFF2', price: 800, type: 'exterior' },
      { name: 'Midnight Graphite Blue-Grey', hexCode: '#2F3B46', price: 910, type: 'exterior' }
    ];
    currentCar.colors = defaultColors;
  }

  // Separate exterior and interior colors
  const exteriorColors = currentCar.colors.filter(c => !c.type || c.type === 'exterior');
  const interiorColors = currentCar.colors.filter(c => c.type === 'interior');

  // Render exterior colors
  exteriorContainer.innerHTML = exteriorColors.map((color, index) => `
    <div class="color-swatch ${index === 0 ? 'active' : ''}" onclick="selectColor(${index}, 'exterior')">
      <div class="color-circle" style="background-color: ${color.hexCode};"></div>
      <div class="color-name">${color.name}</div>
      <div class="color-price">+$${color.price.toLocaleString()}</div>
    </div>
  `).join('');

  // Render interior colors
  if (interiorColors.length > 0) {
    interiorContainer.innerHTML = interiorColors.map((color, index) => `
      <div class="color-swatch" onclick="selectColor(${index}, 'interior')">
        <div class="color-circle" style="background-color: ${color.hexCode};"></div>
        <div class="color-name">${color.name}</div>
        <div class="color-price">+$${color.price.toLocaleString()}</div>
      </div>
    `).join('');
  } else {
    interiorContainer.innerHTML = '<p style="color: var(--text-secondary); text-align: center; padding: 2rem;">Interior colors coming soon</p>';
  }

  // Select first exterior color by default
  selectColor(0, 'exterior');
}

/**
 * Select a color
 */
function selectColor(index, type) {
  const colors = currentCar.colors.filter(c => !c.type || c.type === type);
  selectedColor = colors[index];

  // Update UI
  const container = type === 'exterior' ? 'color-grid-exterior' : 'color-grid-interior';
  document.querySelectorAll(`#${container} .color-swatch`).forEach((el, i) => {
    if (i === index) {
      el.classList.add('active');
    } else {
      el.classList.remove('active');
    }
  });

  // Update 3D model color (only for exterior)
  if (type === 'exterior') {
    updateCarColor(selectedColor.hexCode);
  }

  // Update price
  updateTotalPrice();
}

/**
 * Load part categories
 */
function loadPartCategories() {
  const container = document.getElementById('parts-categories');
  
  if (!currentCar.parts || currentCar.parts.length === 0) {
    container.innerHTML = '<p style="color: var(--text-secondary); text-align: center; padding: 2rem; grid-column: 1 / -1;">No parts available for this car</p>';
    return;
  }

  // Get unique categories
  const categories = [...new Set(currentCar.parts.map(p => p.category))];
  
  const categoryIcons = {
    wheels: '🛞',
    hood: '🚗',
    bumper: '🔰',
    spoiler: '✈️',
    exhaust: '💨',
    seats: '💺',
    lights: '💡'
  };

  container.innerHTML = categories.map(category => `
    <div class="category-card" onclick="selectPartCategory('${category}')">
      <div class="category-icon">${categoryIcons[category] || '🔧'}</div>
      <div class="category-name">${category}</div>
    </div>
  `).join('');

  // Show categories, hide parts list
  document.getElementById('parts-categories').style.display = 'grid';
  document.getElementById('parts-list-container').style.display = 'none';
}

/**
 * Select a part category
 */
function selectPartCategory(category) {
  selectedCategory = category;

  // Get parts for this category
  const categoryParts = currentCar.parts.filter(p => p.category === category);

  // Update title
  document.getElementById('selected-category-title').textContent = 
    `${category.charAt(0).toUpperCase() + category.slice(1)} Options`;

  // Render parts
  const container = document.getElementById('parts-list');
  container.innerHTML = categoryParts.map((part, index) => {
    const isSelected = selectedParts.some(p => p.name === part.name && p.category === part.category);
    return `
      <div class="part-card ${isSelected ? 'active' : ''}" onclick="togglePart(${index}, '${category}')">
        <div class="part-image">🔧</div>
        <div class="part-info">
          <div class="part-name">${part.name}</div>
          <div class="part-price">+$${part.price.toLocaleString()}</div>
        </div>
      </div>
    `;
  }).join('');

  // Hide categories, show parts list
  document.getElementById('parts-categories').style.display = 'none';
  document.getElementById('parts-list-container').style.display = 'block';
}

/**
 * Back to categories
 */
function backToCategories() {
  selectedCategory = null;
  loadPartCategories();
}

/**
 * Toggle part selection
 */
function togglePart(index, category) {
  const categoryParts = currentCar.parts.filter(p => p.category === category);
  const part = categoryParts[index];
  
  const partIndex = selectedParts.findIndex(p => p.category === part.category && p.name === part.name);
  
  if (partIndex > -1) {
    // Remove part
    selectedParts.splice(partIndex, 1);
  } else {
    // Remove any other part from same category (only one per category)
    selectedParts = selectedParts.filter(p => p.category !== part.category);
    // Add new part
    selectedParts.push(part);
  }

  // Re-render parts list
  selectPartCategory(category);

  // Update total price
  updateTotalPrice();
}

/**
 * Update total price
 */
function updateTotalPrice() {
  const basePrice = currentCar.basePrice;
  const colorPrice = selectedColor ? selectedColor.price : 0;
  const partsPrice = selectedParts.reduce((sum, part) => sum + part.price, 0);
  const total = basePrice + colorPrice + partsPrice;

  document.getElementById('base-price').textContent = `$${basePrice.toLocaleString()}`;
  document.getElementById('color-price').textContent = `$${colorPrice.toLocaleString()}`;
  document.getElementById('parts-price').textContent = `$${partsPrice.toLocaleString()}`;
  document.getElementById('total-price').textContent = `$${total.toLocaleString()}`;
}

/**
 * Initialize Three.js scene
 */
function init3DScene() {
  const container = document.getElementById('canvas-container');
  const width = container.clientWidth;
  const height = container.clientHeight;

  // Scene
  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0a1929);

  // Camera
  camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
  camera.position.set(5, 2, 5);

  // Renderer
  renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(width, height);
  renderer.shadowMap.enabled = true;
  
  // CRITICAL: Color space settings (FINAL)
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.physicallyCorrectLights = false;
  
  container.appendChild(renderer.domElement);

  // SIMPLE PRE-HDRI LIGHTING (FINAL - DO NOT CHANGE)
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
  scene.add(ambientLight);

  const keyLight = new THREE.DirectionalLight(0xffffff, 0.8);
  keyLight.position.set(10, 15, 10);
  keyLight.castShadow = true;
  scene.add(keyLight);

  const fillLight = new THREE.DirectionalLight(0xffffff, 0.4);
  fillLight.position.set(-10, 10, -10);
  scene.add(fillLight);

  // Controls (OrbitControls for 360° rotation)
  controls = new THREE.OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.05;
  controls.minDistance = 3;
  controls.maxDistance = 15;
  controls.maxPolarAngle = Math.PI / 2;

  // Animation loop
  animate();

  // Handle window resize
  window.addEventListener('resize', onWindowResize);
}

/**
 * Load 3D car model
 */
function load3DModel() {
  const loader = new THREE.GLTFLoader();
  
  // Try to load the car model
  loader.load(
    currentCar.modelPath || 'assets/models/car.glb',
    (gltf) => {
      carModel = gltf.scene;
      
      // Find car body mesh (usually the main mesh)
      carModel.traverse((child) => {
        if (child.isMesh) {
          if (!carBody) {
            carBody = child; // First mesh is assumed to be the body
          }
          child.castShadow = true;
          child.receiveShadow = true;
        }
      });

      // Center and scale the model
      const box = new THREE.Box3().setFromObject(carModel);
      const center = box.getCenter(new THREE.Vector3());
      carModel.position.sub(center);

      scene.add(carModel);

      // Hide loading
      document.getElementById('loading-3d').style.display = 'none';

      // Apply initial color
      if (selectedColor) {
        updateCarColor(selectedColor.hexCode);
      }
    },
    (progress) => {
      console.log('Loading model:', (progress.loaded / progress.total * 100) + '%');
    },
    (error) => {
      console.error('Error loading model:', error);
      // Create a simple placeholder car
      createPlaceholderCar();
      document.getElementById('loading-3d').style.display = 'none';
    }
  );
}

/**
 * Create a placeholder car (simple box) if model fails to load
 */
function createPlaceholderCar() {
  const geometry = new THREE.BoxGeometry(2, 1, 4);
  const material = new THREE.MeshStandardMaterial({ color: 0xff0000 });
  carBody = new THREE.Mesh(geometry, material);
  carBody.castShadow = true;
  carBody.receiveShadow = true;
  
  scene.add(carBody);
  carModel = carBody;
}

/**
 * Update car color - FIXED to update ALL body parts
 */
function updateCarColor(hexColor) {
  if (!carModel) {
    console.warn('Car model not loaded yet');
    return;
  }
  
  // Body part names that should receive color updates
  const bodyPartNames = ['Object_22', 'Object_25'];
  
  // Traverse entire car model and update all body parts
  carModel.traverse((child) => {
    if (child.isMesh) {
      // Check if this is a body part
      const isBodyPart = bodyPartNames.includes(child.name);
      
      if (isBodyPart && child.material) {
        // Handle both single material and material arrays
        if (Array.isArray(child.material)) {
          child.material.forEach(mat => {
            if (mat.color) {
              // Proper color space handling
              mat.color.set(hexColor);
              
              // LOCKED material values
              mat.metalness = 0.6;
              mat.roughness = 0.3;
              mat.envMapIntensity = 1.0;
              
              mat.needsUpdate = true;
            }
          });
        } else {
          if (child.material.color) {
            // Proper color space handling
            child.material.color.set(hexColor);
            
            // LOCKED material values
            child.material.metalness = 0.6;
            child.material.roughness = 0.3;
            child.material.envMapIntensity = 1.0;
            
            child.material.needsUpdate = true;
          }
        }
        console.log(`✅ Color updated for: ${child.name} to ${hexColor}`);
      }
    }
  });
}

/**
 * Animation loop
 */
function animate() {
  requestAnimationFrame(animate);
  controls.update();
  renderer.render(scene, camera);
}

/**
 * Handle window resize
 */
function onWindowResize() {
  const container = document.getElementById('canvas-container');
  const width = container.clientWidth;
  const height = container.clientHeight;

  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  renderer.setSize(width, height);
}

/**
 * Proceed to summary page
 */
async function proceedToSummary() {
  const token = localStorage.getItem('token');

  if (!token) {
    alert('Please login first');
    window.location.href = 'login.html';
    return;
  }

  // Calculate total price
  const basePrice = currentCar.basePrice;
  const colorPrice = selectedColor ? selectedColor.price : 0;
  const partsPrice = selectedParts.reduce((sum, part) => sum + part.price, 0);
  const totalPrice = basePrice + colorPrice + partsPrice;

  // Save customization to backend
  try {
    const response = await fetch(`${API_URL}/cars/customize`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        carId: currentCar._id,
        selectedColor,
        selectedParts,
        totalPrice
      })
    });

    const data = await response.json();

    if (data.success) {
      // Store customization in localStorage for summary page
      localStorage.setItem('currentCustomization', JSON.stringify({
        car: currentCar,
        selectedColor,
        selectedParts,
        totalPrice,
        customizationId: data.data._id
      }));

      // Navigate to summary
      window.location.href = 'summary.html';
    } else {
      alert('Failed to save customization: ' + data.message);
    }
  } catch (error) {
    console.error('Save customization error:', error);
    alert('Network error. Please try again.');
  }
}

/**
 * Get car details (reused from car.js)
 */
async function getCarDetails(carId) {
  try {
    const response = await fetch(`${API_URL}/cars/${carId}`);
    const data = await response.json();

    if (data.success) {
      return data.data;
    }

    return null;
  } catch (error) {
    console.error('Get car details error:', error);
    return null;
  }
}
