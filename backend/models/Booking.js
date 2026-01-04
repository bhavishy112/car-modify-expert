const mongoose = require('mongoose');

/**
 * Booking Schema
 * Stores booking information when user finalizes their customized car
 */

const bookingSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  customization: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Customization',
    required: true
  },
  // User details
  customerName: {
    type: String,
    required: [true, 'Please provide customer name'],
    trim: true
  },
  customerEmail: {
    type: String,
    required: [true, 'Please provide customer email']
  },
  customerPhone: {
    type: String,
    required: [true, 'Please provide customer phone']
  },
  // Address details
  address: {
    street: {
      type: String,
      required: [true, 'Please provide street address']
    },
    city: {
      type: String,
      required: [true, 'Please provide city']
    },
    state: {
      type: String,
      required: [true, 'Please provide state']
    },
    zipCode: {
      type: String,
      required: [true, 'Please provide zip code']
    },
    country: {
      type: String,
      required: [true, 'Please provide country'],
      default: 'India'
    }
  },
  // Booking details
  totalAmount: {
    type: Number,
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'processing', 'completed', 'cancelled'],
    default: 'pending'
  },
  bookingDate: {
    type: Date,
    default: Date.now
  },
  expectedDeliveryDate: {
    type: Date
  },
  notes: {
    type: String,
    trim: true
  }
});

module.exports = mongoose.model('Booking', bookingSchema);
