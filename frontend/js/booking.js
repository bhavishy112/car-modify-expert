/**
 * Booking JavaScript
 * Handles booking form submission
 */

const API_URL = 'http://localhost:5000/api';

/**
 * Handle booking form submission
 */
async function handleBooking(e) {
  e.preventDefault();

  const token = localStorage.getItem('token');
  const customization = JSON.parse(localStorage.getItem('currentCustomization') || '{}');

  if (!token || !customization.customizationId) {
    alert('Session expired. Please start again.');
    window.location.href = 'select-car.html';
    return;
  }

  // Get form data
  const customerName = document.getElementById('customer-name').value;
  const customerEmail = document.getElementById('customer-email').value;
  const customerPhone = document.getElementById('customer-phone').value;
  const street = document.getElementById('street').value;
  const city = document.getElementById('city').value;
  const state = document.getElementById('state').value;
  const zipCode = document.getElementById('zip-code').value;
  const country = document.getElementById('country').value;
  const notes = document.getElementById('notes').value;

  const btnText = document.getElementById('btn-text');
  const btnLoading = document.getElementById('btn-loading');

  // Show loading
  btnText.style.display = 'none';
  btnLoading.style.display = 'inline-block';

  try {
    const response = await fetch(`${API_URL}/bookings`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        customizationId: customization.customizationId,
        customerName,
        customerEmail,
        customerPhone,
        address: {
          street,
          city,
          state,
          zipCode,
          country
        },
        totalAmount: customization.totalPrice,
        notes
      })
    });

    const data = await response.json();

    if (data.success) {
      showAlert('Booking confirmed successfully! 🎉', 'success');
      
      // Clear customization from localStorage
      localStorage.removeItem('currentCustomization');

      // Redirect to success page or home after 2 seconds
      setTimeout(() => {
        alert(`Thank you for your booking!\n\nBooking ID: ${data.data._id}\nExpected Delivery: ${new Date(data.data.expectedDeliveryDate).toLocaleDateString()}\n\nYou will receive a confirmation email shortly.`);
        window.location.href = 'select-car.html';
      }, 2000);
    } else {
      showAlert(data.message || 'Booking failed. Please try again.', 'error');
      btnText.style.display = 'inline';
      btnLoading.style.display = 'none';
    }
  } catch (error) {
    console.error('Booking error:', error);
    showAlert('Network error. Please try again.', 'error');
    btnText.style.display = 'inline';
    btnLoading.style.display = 'none';
  }
}

/**
 * Show alert message
 */
function showAlert(message, type) {
  const alertContainer = document.getElementById('alert-container');
  alertContainer.innerHTML = `
    <div class="alert alert-${type}">
      ${message}
    </div>
  `;
  
  // Scroll to top to show alert
  window.scrollTo({ top: 0, behavior: 'smooth' });
}
