/**
 * Main Customization Page Logic - Unified Interface
 * Handles 3D car viewer, color selection, parts selection in single page
 */

const API_URL = 'http://localhost:5000/api';

// Global variables
let viewer3D = null;
let currentCar = null;
let availableColors = [];
let availableParts = [];
let currentView = null; // 'colors', 'parts', or null
let currentCategory = null; // For parts navigation

// Category icons mapping
const categoryIcons = {
  wheels: '🛞',
  hood: '🚗',
  bumper: '🔰',
  spoiler: '✈️',
  exhaust: '💨',
  seats: '💺',
  lights: '💡',
  mirrors: '🪞',
  grille: '▦',
  suspension: '🔩'
};

/**
 * Initialize page
 */
document.addEventListener('DOMContentLoaded', async () => {
  // Get car ID/name from URL
  const urlParams = new URLSearchParams(window.location.search);
  let carParam = urlParams.get('id') || urlParams.get('car');

  // If no car parameter, use default BMW M5 CS
  if (!carParam) {
    carParam = 'bmw-m5-cs';
    console.log('No car parameter found, loading default:', carParam);
  }

  // Load car data
  await loadCarData(carParam);

  // Initialize 3D viewer
  initViewer();

  // Load color and parts data
  loadColorOptions();
  loadPartOptions();

  // Update total price display
  updateTotalDisplay();
});

/**
 * Load car data from API
 */
async function loadCarData(carParam) {
  // DIRECT FALLBACK MODE - Skip API calls to avoid connection errors
  // Backend API is not required for frontend-only demo
  console.log('Loading car data in FALLBACK mode (no API required)');
  console.log('Car parameter:', carParam);
  
  // Use fallback data directly
  currentCar = getFallbackCarData(carParam);
  CustomizationState.setCarData(carParam, currentCar);
  
  console.log('✅ Car data loaded from fallback:', currentCar);
  console.log('   Model path:', currentCar.modelPath);
  
  /* ORIGINAL API CODE - DISABLED TO AVOID CONNECTION ERRORS
  try {
    // Try to fetch by ID first
    let response = await fetch(`${API_URL}/cars/${carParam}`);
    let data = await response.json();

    if (data.success) {
      currentCar = data.data;
      CustomizationState.setCarData(carParam, currentCar);
      console.log('Car data loaded from API:', currentCar);
      return;
    }

    // If not found, try to get all cars and find by name
    response = await fetch(`${API_URL}/cars`);
    data = await response.json();

    if (data.success && data.data) {
      const carName = carParam.toLowerCase().replace(/-/g, ' ');
      currentCar = data.data.find(car => 
        car.name.toLowerCase().includes(carName) || 
        car.model.toLowerCase().includes(carName)
      );

      if (currentCar) {
        CustomizationState.setCarData(currentCar._id, currentCar);
        console.log('Car data loaded from API by name:', currentCar);
        return;
      }
    }

    // Fallback to hardcoded data if API fails
    console.warn('Could not load from API, using fallback data');
    currentCar = getFallbackCarData(carParam);
    CustomizationState.setCarData(carParam, currentCar);
  } catch (error) {
    console.error('Error loading car:', error);
    // Use fallback data on error
    currentCar = getFallbackCarData(carParam);
    CustomizationState.setCarData(carParam, currentCar);
  }
  */
}

/**
 * Get fallback car data
 */
function getFallbackCarData(carParam) {
  const carModel = 'assets/models/2017_chevrolet_camaro_ss.glb';
  
  const fallbackData = {
    'bmw-m5-cs': { name: 'BMW M5 CS', year: '2021', basePrice: 142000, modelPath: 'assets/models/bmw_m5_cs_wheels.glb' },
    'bmw-m8': { name: 'BMW M8 Competition Coupé', year: '2020', basePrice: 146000, modelPath: 'assets/models/2020_bmw_m8_competition_coupe.glb' },
    'bmw-m3': { name: 'BMW M5 CS', year: '2021', basePrice: 142000, modelPath: 'assets/models/bmw_m5_cs_wheels.glb' },
    'bmw-m3-e30': { name: 'BMW M3 E30', year: '1991', basePrice: 45000, modelPath: carModel },
    'porsche-911': { name: 'Porsche 911', year: '2017', basePrice: 120000, modelPath: carModel },
    'audi-r8': { name: 'Audi R8', year: '2020', basePrice: 150000, modelPath: carModel },
    'lamborghini-huracan': { name: 'Lamborghini Huracan', year: '2021', basePrice: 200000, modelPath: carModel },
    'ferrari-f8': { name: 'Ferrari F8', year: '2020', basePrice: 280000, modelPath: carModel },
    'toyota-supra': { name: 'Toyota Supra', year: '2024', basePrice: 55000, modelPath: 'assets/models/toyota_supra_primepaint_webglass_v6.glb' }
  };

  return fallbackData[carParam] || { 
    name: 'Sports Car', 
    year: '2024', 
    basePrice: 75000, 
    modelPath: carModel 
  };
}

/**
 * Initialize 3D viewer
 */
function initViewer() {
  console.log('=== Initializing 3D Viewer ===');
  
  // Car-specific background colors
  const carBackgrounds = {
    'bmw-m3': '#3D3E3E',           // Dark gray for BMW M5
    'bmw-m3-e30': '#2C2C2C',       // Darker gray for BMW M3 E30
    'porsche-911': '#1A1A1A',      // Almost black for Porsche
    'audi-r8': '#3A3A3A',          // Medium dark gray for Audi
    'lamborghini-huracan': '#000000', // Pure black for Lamborghini
    'ferrari-f8': '#1C1C1C'        // Very dark gray for Ferrari
  };
  
  // Get background color for current car
  const urlParams = new URLSearchParams(window.location.search);
  const carParam = urlParams.get('id') || urlParams.get('car') || 'bmw-m3';
  const backgroundColor = carBackgrounds[carParam] || '#3D3E3E'; // Default
  
  console.log('Using background color:', backgroundColor, 'for car:', carParam);
  
  // Create viewer instance with custom background
  viewer3D = new CarViewer3D('canvas-container', backgroundColor);

  // Load car model from currentCar data
  console.log('Current car data:', currentCar);
  
  // Use model path from car data (API or fallback)
  const modelPath = currentCar.modelPath || 'assets/models/2018_bmw_m5_f90.glb';
  
  console.log('Loading model from path:', modelPath);
  
  viewer3D.loadModel(modelPath);

  // Apply saved color if exists
  const savedColor = CustomizationState.getColor();
  if (savedColor) {
    console.log('Applying saved color:', savedColor);
    setTimeout(() => {
      viewer3D.setColor(savedColor.hexCode);
    }, 2000); // Wait for model to load
  }
}

/**
 * Load color options
 */
function loadColorOptions() {
  console.log('🚨🚨🚨 LOADING COLOR OPTIONS - FILE UPDATED! 🚨🚨🚨');
  console.log('Timestamp:', new Date().toISOString());
  
  // ALWAYS USE PREMIUM COLORS - LOCKED CONFIGURATION
  // These colors are defined in premium-colors.js and should NEVER change
  // Even if database has colors, we ignore them to ensure consistency
  
  availableColors = [
    { name: 'Frozen Metallic Blue', hexCode: '#4A6F8F', price: 850 },
    { name: 'Midnight Sapphire Blue', hexCode: '#0E2A47', price: 920 },
    { name: 'Graphite Shadow Grey', hexCode: '#4B4F54', price: 890 },
    { name: 'Champagne Silver Pearl', hexCode: '#C7BEB0', price: 870 },
    { name: 'Emerald Performance Green', hexCode: '#0F4D3F', price: 950 },
    { name: 'Obsidian Black Crystal', hexCode: '#111214', price: 1000 },
    { name: 'Crimson Velocity Red', hexCode: '#8E1B1B', price: 940 },
    { name: 'Molten Copper Metallic', hexCode: '#9C4A1A', price: 880 },
    { name: 'Pearl Glacier White', hexCode: '#EDEFF2', price: 800 },
    { name: 'Midnight Graphite Blue-Grey', hexCode: '#2F3B46', price: 910 }
  ];
  
  console.log('🔒 LOCKED PREMIUM COLORS LOADED!');
  console.log('   Total:', availableColors.length, 'colors');
  console.log('   First:', availableColors[0].name);
  console.log('   Last:', availableColors[9].name);
  console.log('   ⚠️ These colors will NEVER change, even with new car models!');
}

/**
 * Load part options
 */
function loadPartOptions() {
  // Get parts from car data or use defaults
  if (currentCar.parts && currentCar.parts.length > 0) {
    availableParts = currentCar.parts;
  } else {
    // Default parts - minimum 5 per category
    availableParts = [
      // Wheels (5 options)
      { category: 'wheels', name: 'Sport Wheels 18"', price: 1200 },
      { category: 'wheels', name: 'Racing Wheels 19"', price: 1800 },
      { category: 'wheels', name: 'Chrome Wheels 20"', price: 2500 },
      { category: 'wheels', name: 'Carbon Fiber Wheels', price: 3200 },
      { category: 'wheels', name: 'Forged Alloy Wheels', price: 2800 },
      
      // Spoiler (5 options)
      { category: 'spoiler', name: 'Sport Spoiler', price: 800 },
      { category: 'spoiler', name: 'Racing Spoiler', price: 1200 },
      { category: 'spoiler', name: 'GT Wing', price: 1500 },
      { category: 'spoiler', name: 'Carbon Fiber Spoiler', price: 1800 },
      { category: 'spoiler', name: 'Adjustable Wing', price: 2000 },
      
      // Bumper (5 options)
      { category: 'bumper', name: 'Sport Front Bumper', price: 900 },
      { category: 'bumper', name: 'Racing Front Bumper', price: 1400 },
      { category: 'bumper', name: 'Carbon Fiber Bumper', price: 2200 },
      { category: 'bumper', name: 'Aggressive Bumper', price: 1600 },
      { category: 'bumper', name: 'Aero Bumper Kit', price: 2500 },
      
      // Exhaust (5 options)
      { category: 'exhaust', name: 'Sport Exhaust', price: 1100 },
      { category: 'exhaust', name: 'Titanium Exhaust', price: 2000 },
      { category: 'exhaust', name: 'Cat-Back Exhaust', price: 1500 },
      { category: 'exhaust', name: 'Dual Exhaust System', price: 1800 },
      { category: 'exhaust', name: 'Performance Exhaust', price: 2200 },
      
      // Seats (5 options)
      { category: 'seats', name: 'Sport Seats', price: 1500 },
      { category: 'seats', name: 'Racing Seats', price: 2200 },
      { category: 'seats', name: 'Bucket Seats', price: 2800 },
      { category: 'seats', name: 'Leather Sport Seats', price: 3000 },
      { category: 'seats', name: 'Carbon Fiber Seats', price: 3500 },
      
      // Hood (5 options)
      { category: 'hood', name: 'Carbon Fiber Hood', price: 1800 },
      { category: 'hood', name: 'Vented Hood', price: 1300 },
      { category: 'hood', name: 'Ram Air Hood', price: 1600 },
      { category: 'hood', name: 'Lightweight Hood', price: 1400 },
      { category: 'hood', name: 'Performance Hood', price: 2000 },
      
      // Lights (5 options)
      { category: 'lights', name: 'LED Headlights', price: 800 },
      { category: 'lights', name: 'Xenon Headlights', price: 1200 },
      { category: 'lights', name: 'Adaptive LED Lights', price: 1500 },
      { category: 'lights', name: 'Halo Headlights', price: 1000 },
      { category: 'lights', name: 'Laser Headlights', price: 2000 }
    ];
  }
}

/**
 * Show color selection panel
 */
function showColors() {
  currentView = 'colors';
  currentCategory = null;
  
  // Update sidebar active state
  document.querySelectorAll('.sidebar-box').forEach(box => box.classList.remove('active'));
  document.getElementById('btn-color').classList.add('active');
  
  // Show panel
  const panel = document.getElementById('bottom-panel');
  panel.style.display = 'block';
  panel.style.justifyContent = 'flex-start';
  
  // Get saved color or use first color as default
  const savedColor = CustomizationState.getColor();
  const selectedColor = savedColor || availableColors[0];
  
  // Render new layout: Left info box + Right color grid
  panel.innerHTML = `
    <div class="color-panel-container">
      <!-- Left: Selected Color Info -->
      <div class="selected-color-info">
        <div class="color-preview" style="background-color: ${selectedColor.hexCode};" id="color-preview"></div>
        <div class="color-price-display" id="selected-color-price">Price: ${selectedColor.price === 0 ? 'Free' : '$' + selectedColor.price.toLocaleString()}</div>
      </div>
      
      <!-- Right: All Colors in Circular Grid -->
      <div class="color-grid">
        ${availableColors.map((color, index) => {
          const isActive = selectedColor.hexCode === color.hexCode;
          return `
            <div class="color-card ${isActive ? 'active' : ''}" onclick="selectColor(${index})">
              <div class="color-circle" style="background-color: ${color.hexCode};"></div>
              <div class="color-name">${color.name}</div>
            </div>
          `;
        }).join('')}
      </div>
    </div>
  `;
}

/**
 * Show parts selection panel
 */
function showParts() {
  currentView = 'parts';
  currentCategory = null;
  
  // Update sidebar active state
  document.querySelectorAll('.sidebar-box').forEach(box => box.classList.remove('active'));
  document.getElementById('btn-parts').classList.add('active');
  
  // Show panel
  const panel = document.getElementById('bottom-panel');
  panel.style.display = 'block';
  panel.style.justifyContent = 'flex-start';
  
  // Render categories
  renderPartCategories();
}

/**
 * Render part categories
 */
function renderPartCategories() {
  const panel = document.getElementById('bottom-panel');
  
  // Get unique categories
  const categories = [...new Set(availableParts.map(p => p.category))];
  
  panel.innerHTML = `
    <div class="parts-categories">
      ${categories.map(category => `
        <div class="category-card" onclick="selectCategory('${category}')">
          <div class="category-icon">${categoryIcons[category] || '🔧'}</div>
          <div class="category-name">${category}</div>
        </div>
      `).join('')}
    </div>
  `;
}

/**
 * Select a category and show parts
 */
function selectCategory(category) {
  currentCategory = category;
  
  const panel = document.getElementById('bottom-panel');
  const categoryParts = availableParts.filter(p => p.category === category);
  const selectedParts = CustomizationState.getParts();
  
  panel.innerHTML = `
    <div class="parts-list">
      <div class="back-button-card" onclick="renderPartCategories()">
        <div class="back-button-icon">←</div>
        <div class="back-button-text">Back to Categories</div>
      </div>
      ${categoryParts.map((part, index) => {
        const isActive = selectedParts.some(p => p.category === part.category && p.name === part.name);
        return `
          <div class="part-card ${isActive ? 'active' : ''}" onclick="togglePart('${category}', ${index})">
            <div class="part-image">
              <div class="part-icon">${categoryIcons[part.category] || '🔧'}</div>
            </div>
            <div class="part-details">
              <div class="part-name">${part.name}</div>
              <div class="part-price">+$${part.price.toLocaleString()}</div>
            </div>
          </div>
        `;
      }).join('')}
    </div>
  `;
}

/**
 * Toggle part selection
 */
async function togglePart(category, index) {
  const categoryParts = availableParts.filter(p => p.category === category);
  const part = categoryParts[index];
  
  const selectedParts = CustomizationState.getParts();
  const isSelected = selectedParts.some(p => p.category === part.category && p.name === part.name);
  
  if (isSelected) {
    // Remove part
    CustomizationState.removePart(part.category);
    
    // ═══════════════════════════════════════════════════════════
    // RIM VISIBILITY TOGGLE - Restore original rims
    // ═══════════════════════════════════════════════════════════
    if (category === 'wheels') {
      console.log('🛞 Restoring original rims');
      
      if (viewer3D && viewer3D.partsManager) {
        try {
          viewer3D.partsManager.restoreOriginalRims();
          console.log('✅ Original rims restored!');
        } catch (error) {
          console.error('❌ Rim restore failed:', error);
        }
      }
    }
  } else {
    // Add part (replaces existing part in same category)
    CustomizationState.setPart(part);
    
    // ═══════════════════════════════════════════════════════════
    // RIM SELECTION SYSTEM - Map wheel options to specific rims
    // ═══════════════════════════════════════════════════════════
    if (category === 'wheels') {
      console.log('🛞 Changing rims based on wheel selection:', part.name);
      
      if (viewer3D && viewer3D.partsManager) {
        try {
          // Map wheel options to rim designs
          // Each wheel option corresponds to a specific rim in Blender
          const rimMapping = {
            'Sport Wheels 18"': 'new_01',      // RL_RIM_NEW (first new rim)
            'Racing Wheels 19"': 'new_02',     // RL_RIM_NEW_01 (second new rim)
            'Chrome Wheels 20"': 'new_03',     // RL_RIM_NEW_02 (third new rim)
            'Carbon Fiber Wheels': 'new_04',   // RL_RIM_NEW_03 (fourth new rim)
            'Forged Alloy Wheels': 'new_05'    // RL_RIM_NEW_04 (fifth new rim)
          };
          
          const rimOption = rimMapping[part.name];
          
          if (rimOption) {
            // Check if this rim option is available
            const availableOptions = viewer3D.partsManager.getAvailableRimOptions();
            
            if (availableOptions.includes(rimOption)) {
              viewer3D.partsManager.changeRims(rimOption);
              console.log(`✅ Changed to rim: ${rimOption} (${part.name})`);
            } else {
              console.warn(`⚠️ Rim option ${rimOption} not available in model`);
              console.log(`   Available options: ${availableOptions.join(', ')}`);
              console.log(`   Falling back to first available new rim`);
              
              // Fallback: Use first available new rim
              const firstNewRim = availableOptions.find(opt => opt.startsWith('new_'));
              if (firstNewRim) {
                viewer3D.partsManager.changeRims(firstNewRim);
                console.log(`✅ Changed to fallback rim: ${firstNewRim}`);
              }
            }
          } else {
            console.warn(`⚠️ No rim mapping found for: ${part.name}`);
          }
        } catch (error) {
          console.error('❌ Rim change failed:', error);
        }
      }
    }
  }
  
  // Update total
  updateTotalDisplay();
  
  // Re-render parts
  selectCategory(category);
  
  console.log('Part toggled:', part);
}

/**
 * Select a color
 */
function selectColor(index) {
  const color = availableColors[index];
  
  console.log('Selecting color:', color);
  
  // Save to state
  CustomizationState.setColor(color);

  // Apply to 3D model
  if (viewer3D) {
    viewer3D.setColor(color.hexCode);
  }

  // Update total
  updateTotalDisplay();

  // Update the color preview circle - DIRECT STYLE UPDATE
  const colorPreview = document.getElementById('color-preview');
  const colorPriceDisplay = document.getElementById('selected-color-price');
  
  if (colorPreview) {
    // Directly set the background color
    colorPreview.style.backgroundColor = color.hexCode;
    console.log('Updated color preview to:', color.hexCode);
  } else {
    console.error('Color preview element not found!');
  }
  
  if (colorPriceDisplay) {
    // Update the price text
    colorPriceDisplay.textContent = color.price === 0 ? 'Free' : `Price: $${color.price.toLocaleString()}`;
    console.log('Updated price display to:', color.price);
  } else {
    console.error('Color price display element not found!');
  }

  // Update active state in grid
  document.querySelectorAll('.color-card').forEach(card => card.classList.remove('active'));
  document.querySelectorAll('.color-card')[index].classList.add('active');

  console.log('Color selected:', color);
}

/**
 * Hide bottom panel
 */
function hidePanel() {
  const panel = document.getElementById('bottom-panel');
  panel.style.display = 'flex';
  panel.style.justifyContent = 'center';
  
  // Restore default empty state
  panel.innerHTML = `
    <div class="panel-empty-state">
      <div class="icon">🎨🔧</div>
      <div class="message">Select Color or Parts to customize your car</div>
    </div>
  `;
  
  currentView = null;
  currentCategory = null;
  
  // Remove active state from sidebar
  document.querySelectorAll('.sidebar-box').forEach(box => box.classList.remove('active'));
}

/**
 * Update total price display
 */
function updateTotalDisplay() {
  const totalPrice = CustomizationState.getTotalPrice();
  const totalEl = document.getElementById('total-price');
  
  // SAFE GUARD: Element might not exist on all pages (e.g., BMW M3)
  if (!totalEl) return;
  
  totalEl.textContent = `$${totalPrice.toLocaleString()}`;
}

/**
 * Navigation functions
 */
function goHome() {
  window.location.href = 'home.html';
}

function goCarSelect() {
  window.location.href = 'car-select.html';
}


async function goBooking() {
  // Simply navigate to booking page
  // CustomizationState already has all the data
  window.location.href = 'booking.html';
}
