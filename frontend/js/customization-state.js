/**
 * Customization State Management
 * Centralized state for car customization across pages
 */

const CustomizationState = {
  // Storage keys
  STORAGE_KEY: 'car_customization_state',
  
  // Get current state
  getState() {
    const stored = localStorage.getItem(this.STORAGE_KEY);
    if (stored) {
      try {
        return JSON.parse(stored);
      } catch (e) {
        console.error('Error parsing state:', e);
        return this.getDefaultState();
      }
    }
    return this.getDefaultState();
  },
  
  // Default state
  getDefaultState() {
    return {
      carId: null,
      carData: null,
      selectedColor: null,
      selectedParts: [],
      basePrice: 0,
      timestamp: Date.now()
    };
  },
  
  // Save state
  saveState(state) {
    state.timestamp = Date.now();
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(state));
  },
  
  // Update car
  setCarData(carId, carData) {
    const state = this.getState();
    state.carId = carId;
    state.carData = carData;
    state.basePrice = carData.basePrice || 0;
    this.saveState(state);
  },
  
  // Update color
  setColor(color) {
    const state = this.getState();
    state.selectedColor = color;
    this.saveState(state);
  },
  
  // Get car data
  getCar() {
    const state = this.getState();
    return state.carData;
  },
  
  // Get selected color
  getColor() {
    const state = this.getState();
    return state.selectedColor;
  },
  
  // Add/Update part
  setPart(part) {
    const state = this.getState();
    // Remove existing part from same category
    state.selectedParts = state.selectedParts.filter(p => p.category !== part.category);
    // Add new part
    state.selectedParts.push(part);
    this.saveState(state);
  },
  
  // Remove part
  removePart(category) {
    const state = this.getState();
    state.selectedParts = state.selectedParts.filter(p => p.category !== category);
    this.saveState(state);
  },
  
  // Get selected parts
  getParts() {
    const state = this.getState();
    return state.selectedParts || [];
  },
  
  // Calculate total price
  getTotalPrice() {
    const state = this.getState();
    const basePrice = state.basePrice || 0;
    const colorPrice = state.selectedColor ? (state.selectedColor.price || 0) : 0;
    const partsPrice = state.selectedParts.reduce((sum, part) => sum + (part.price || 0), 0);
    
    return basePrice + colorPrice + partsPrice;
  },
  
  // Reset state
  reset() {
    localStorage.removeItem(this.STORAGE_KEY);
  },
  
  // Clear old state (older than 24 hours)
  clearOldState() {
    const state = this.getState();
    const now = Date.now();
    const dayInMs = 24 * 60 * 60 * 1000;
    
    if (state.timestamp && (now - state.timestamp > dayInMs)) {
      this.reset();
    }
  }
};

// Clear old state on load
CustomizationState.clearOldState();
