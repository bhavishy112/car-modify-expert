/**
 * Parts Selection Page Logic
 * Handles two-level navigation: categories → specific parts
 */

const API_URL = 'http://localhost:5000/api';

// Global variables
let viewer3D = null;
let currentCar = null;
let availableParts = [];
let currentCategory = null;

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
  const carId = urlParams.get('id');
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

  // Load part categories
  loadPartCategories();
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

  // Load car model
  const modelPath = currentCar.modelPath || 'assets/models/free_bmw_m3_e30.glb';
  viewer3D.loadModel(modelPath);

  // Apply saved color if exists
  const savedColor = CustomizationState.getColor();
  if (savedColor) {
    setTimeout(() => {
      viewer3D.setColor(savedColor.hexCode);
    }, 1000); // Wait for model to load
  }
}

/**
 * Load part categories
 */
function loadPartCategories() {
  // Get parts from car data or use defaults
  if (currentCar.parts && currentCar.parts.length > 0) {
    availableParts = currentCar.parts;
  } else {
    // Default parts
    availableParts = [
      { category: 'wheels', name: 'Sport Wheels 18"', price: 1200 },
      { category: 'wheels', name: 'Racing Wheels 19"', price: 1800 },
      { category: 'wheels', name: 'Chrome Wheels 20"', price: 2500 },
      { category: 'spoiler', name: 'Sport Spoiler', price: 800 },
      { category: 'spoiler', name: 'Racing Spoiler', price: 1200 },
      { category: 'spoiler', name: 'GT Wing', price: 1500 },
      { category: 'bumper', name: 'Sport Front Bumper', price: 900 },
      { category: 'bumper', name: 'Racing Front Bumper', price: 1400 },
      { category: 'exhaust', name: 'Sport Exhaust', price: 1100 },
      { category: 'exhaust', name: 'Titanium Exhaust', price: 2000 },
      { category: 'seats', name: 'Sport Seats', price: 1500 },
      { category: 'seats', name: 'Racing Seats', price: 2200 },
      { category: 'hood', name: 'Carbon Fiber Hood', price: 1800 },
      { category: 'hood', name: 'Vented Hood', price: 1300 },
      { category: 'lights', name: 'LED Headlights', price: 800 },
      { category: 'lights', name: 'Xenon Headlights', price: 1200 }
    ];
  }

  renderCategories();
}

/**
 * Render part categories
 */
function renderCategories() {
  // Get unique categories
  const categories = [...new Set(availableParts.map(p => p.category))];
  
  const container = document.getElementById('categories-grid');
  
  container.innerHTML = categories.map(category => `
    <div class="category-card" onclick="selectCategory('${category}')">
      <div class="category-icon">${categoryIcons[category] || '🔧'}</div>
      <div class="category-name">${category}</div>
    </div>
  `).join('');

  // Show categories, hide parts
  document.getElementById('categories-grid').classList.remove('hidden');
  document.getElementById('parts-grid').classList.add('hidden');
  
  // Update breadcrumb
  document.getElementById('breadcrumb').innerHTML = '<span>🔧 Select Parts</span>';
  
  currentCategory = null;
}

/**
 * Select a category
 */
function selectCategory(category) {
  currentCategory = category;
  
  // Get parts for this category
  const categoryParts = availableParts.filter(p => p.category === category);
  
  // Render parts
  renderParts(categoryParts);
  
  // Update breadcrumb
  document.getElementById('breadcrumb').innerHTML = `
    <span class="breadcrumb-link" onclick="renderCategories()">🔧 Select Parts</span>
    <span>›</span>
    <span>${category.charAt(0).toUpperCase() + category.slice(1)}</span>
  `;
  
  // Hide categories, show parts
  document.getElementById('categories-grid').classList.add('hidden');
  document.getElementById('parts-grid').classList.remove('hidden');
}

/**
 * Render parts for selected category
 */
function renderParts(parts) {
  const container = document.getElementById('parts-grid');
  const selectedParts = CustomizationState.getParts();

  container.innerHTML = parts.map((part, index) => {
    const isActive = selectedParts.some(p => p.category === part.category && p.name === part.name);
    return `
      <div class="part-item-card ${isActive ? 'active' : ''}" onclick="togglePart(${index})">
        <div class="part-icon">${categoryIcons[part.category] || '🔧'}</div>
        <div class="part-name">${part.name}</div>
        <div class="part-price">+$${part.price.toLocaleString()}</div>
      </div>
    `;
  }).join('');
}

/**
 * Toggle part selection
 */
function togglePart(index) {
  const categoryParts = availableParts.filter(p => p.category === currentCategory);
  const part = categoryParts[index];
  
  const selectedParts = CustomizationState.getParts();
  const isSelected = selectedParts.some(p => p.category === part.category && p.name === part.name);
  
  if (isSelected) {
    // Remove part
    CustomizationState.removePart(part.category);
  } else {
    // Add part (replaces existing part in same category)
    CustomizationState.setPart(part);
  }
  
  // Re-render parts
  renderParts(categoryParts);
  
  console.log('Part toggled:', part);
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
 * Go back - smart navigation
 */
function goBack() {
  // If currently viewing parts (category selected), go back to categories
  if (currentCategory) {
    renderCategories();
    return;
  }
  
  // Otherwise go back to main customization page
  const state = CustomizationState.getState();
  if (state.carId) {
    window.location.href = `customize-main.html?id=${state.carId}`;
  } else {
    window.location.href = 'car-select.html';
  }
}
