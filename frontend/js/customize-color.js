/**
 * Color Selection Page Logic
 * Handles color selection with real-time 3D preview
 */

const API_URL = 'http://localhost:5000/api';

// Global variables
let viewer3D = null;
let currentCar = null;
let availableColors = [];

/**
 * Initialize page
 */
document.addEventListener('DOMContentLoaded', async () => {
  // Get user data if available
  let user = {};
  
  try {
    const userData = localStorage.getItem('user');
    if (userData && userData !== 'undefined') {
      user = JSON.parse(userData);
    }
  } catch (error) {
    user = { name: 'Guest' };
  }

  // Update user initial
  if (user && user.name) {
    document.getElementById('user-initial').textContent = user.name.charAt(0).toUpperCase();
  }

  // Get car ID from URL or state
  const urlParams = new URLSearchParams(window.location.search);
  const carId = urlParams.get('car');
  const state = CustomizationState.getState();

  if (!carId && !state.carId) {
    alert('No car selected!');
    window.location.href = 'car-select.html';
    return;
  }

  // Load car data
  await loadCarData(carId || state.carId);

  // Initialize 3D viewer
  initViewer();

  // Load color options
  loadColorOptions();
});

/**
 * Load car data from API or state
 */
async function loadCarData(carId) {
  const state = CustomizationState.getState();
  
  // Try to get from state first
  if (state.carData && state.carId === carId) {
    currentCar = state.carData;
    console.log('Car data loaded from state');
    return;
  }

  // Otherwise fetch from API
  try {
    const response = await fetch(`${API_URL}/cars/${carId}`);
    const data = await response.json();

    if (data.success) {
      currentCar = data.data;
      CustomizationState.setCarData(carId, currentCar);
      console.log('Car data loaded from API:', currentCar);
    } else {
      alert('Failed to load car details');
      window.location.href = 'car-select.html';
    }
  } catch (error) {
    console.error('Error loading car:', error);
    alert('Network error. Please try again.');
  }
}

/**
 * Initialize 3D viewer
 */
function initViewer() {
  // Create viewer instance
  viewer3D = new CarViewer3D('canvas-container');

  // Load car model from carData (fetched from API)
  if (carData && carData.modelPath) {
    console.log('🚗 Loading model:', carData.modelPath);
    viewer3D.loadModel(carData.modelPath);
  } else {
    console.error('❌ No model path found in carData');
  }

  // Apply saved color if exists
  const savedColor = CustomizationState.getColor();
  if (savedColor) {
    setTimeout(() => {
      viewer3D.setColor(savedColor.hexCode);
    }, 1000); // Wait for model to load
  }
}

/**
 * Load color options
 */
function loadColorOptions() {
  // Get colors from car data or use defaults
  if (currentCar.colors && currentCar.colors.length > 0) {
    availableColors = currentCar.colors.filter(c => !c.type || c.type === 'exterior');
  } else {
    // Premium Automotive Metallic Colors - PBR Compatible Base Colors
    availableColors = [
      { name: 'Frozen Metallic Blue', hexCode: '#4A6F8F', price: 850 },
      { name: 'Rose Quartz Metallic', hexCode: '#B76E79', price: 920 },
      { name: 'Emerald Performance Green', hexCode: '#0F4D3F', price: 950 },
      { name: 'Pearl Glacier White', hexCode: '#EDEFF2', price: 800 },
      { name: 'Obsidian Black Crystal', hexCode: '#111214', price: 1000 },
      { name: 'Molten Copper Metallic', hexCode: '#9C4A1A', price: 880 },
      { name: 'Midnight Sapphire Metallic', hexCode: '#0E2A47', price: 920 },
      { name: 'Graphite Shadow Grey', hexCode: '#4B4F54', price: 890 },
      { name: 'Champagne Silver Pearl', hexCode: '#C7BEB0', price: 870 },
      { name: 'Crimson Velocity Red', hexCode: '#8E1B1B', price: 940 }
    ];
  }

  renderColorGrid();
}

/**
 * Render color grid
 */
function renderColorGrid() {
  const container = document.getElementById('color-grid');
  const savedColor = CustomizationState.getColor();

  container.innerHTML = availableColors.map((color, index) => {
    const isActive = savedColor && savedColor.hexCode === color.hexCode;
    return `
      <div class="color-swatch-card ${isActive ? 'active' : ''}" onclick="selectColor(${index})">
        <div class="color-circle" style="background-color: ${color.hexCode};"></div>
        <div class="color-name">${color.name}</div>
        <div class="color-price">${color.price === 0 ? 'Free' : '+$' + color.price.toLocaleString()}</div>
      </div>
    `;
  }).join('');
}

/**
 * Select a color
 */
function selectColor(index) {
  const color = availableColors[index];
  
  // Save to state
  CustomizationState.setColor(color);

  // Update UI
  renderColorGrid();

  // Apply to 3D model
  if (viewer3D) {
    viewer3D.setColor(color.hexCode);
  }

  console.log('Color selected:', color);
}

/**
 * Zoom in
 */
function zoomIn() {
  if (viewer3D) {
    viewer3D.zoomIn();
  }
}

/**
 * Zoom out
 */
function zoomOut() {
  if (viewer3D) {
    viewer3D.zoomOut();
  }
}

/**
 * Go back to main customization page
 */
function goBack() {
  const state = CustomizationState.getState();
  if (state.carId) {
    window.location.href = `customize-main.html?id=${state.carId}`;
  } else {
    window.location.href = 'car-select.html';
  }
}
