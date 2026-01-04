const mongoose = require('mongoose');

/**
 * Customization Schema
 * Stores user's car customization choices
 */

const customizationSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  car: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Car',
    required: true
  },
  selectedColor: {
    name: String,
    hexCode: String,
    price: {
      type: Number,
      default: 0
    }
  },
  selectedParts: [{
    category: String,
    name: String,
    meshName: String,
    price: {
      type: Number,
      default: 0
    }
  }],
  totalPrice: {
    type: Number,
    required: true,
    default: 0
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Update the updatedAt timestamp before saving
customizationSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('Customization', customizationSchema);
