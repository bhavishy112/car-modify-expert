/**
 * Car Selection JavaScript
 * Handles loading and displaying cars
 */

const API_URL = 'http://localhost:5000/api';

/**
 * Load all available cars
 */
async function loadCars() {
  const loadingEl = document.getElementById('loading');
  const carsContainer = document.getElementById('cars-container');
  const errorEl = document.getElementById('error-message');

  try {
    const response = await fetch(`${API_URL}/cars`);
    const data = await response.json();

    if (data.success && data.data.length > 0) {
      // Hide loading
      loadingEl.style.display = 'none';
      carsContainer.style.display = 'grid';

      // Display cars
      carsContainer.innerHTML = data.data.map(car => `
        <div class="car-card" onclick="selectCar('${car._id}')">
          <div class="car-image" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); display: flex; align-items: center; justify-content: center; color: white; font-size: 3rem;">
            🚗
          </div>
          <div class="car-info">
            <h3 class="car-name">${car.brand} ${car.model}</h3>
            <p style="color: var(--gray); margin-bottom: 0.5rem;">${car.year}</p>
            <p style="color: var(--gray); font-size: 0.9rem; margin-bottom: 1rem;">${car.description || 'Premium luxury car'}</p>
            <div style="display: flex; justify-content: space-between; align-items: center;">
              <span class="car-price">$${car.basePrice.toLocaleString()}</span>
              <span style="color: var(--primary-color); font-weight: 600;">Customize →</span>
            </div>
          </div>
        </div>
      `).join('');
    } else {
      // No cars found
      loadingEl.style.display = 'none';
      errorEl.style.display = 'block';
      errorEl.innerHTML = '<p style="color: var(--gray); font-size: 1.2rem;">No cars available at the moment.</p>';
    }
  } catch (error) {
    console.error('Load cars error:', error);
    loadingEl.style.display = 'none';
    errorEl.style.display = 'block';
  }
}

/**
 * Select a car and navigate to customization page
 */
function selectCar(carId) {
  window.location.href = `customize.html?id=${carId}`;
}

/**
 * Get single car details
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
