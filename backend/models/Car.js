const mongoose = require('mongoose');

/**
 * Car Schema
 * Stores car information including available colors and parts
 */

const carSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please provide a car name'],
    trim: true
  },
  brand: {
    type: String,
    required: [true, 'Please provide a car brand'],
    trim: true
  },
  model: {
    type: String,
    required: [true, 'Please provide a car model'],
    trim: true
  },
  year: {
    type: Number,
    required: [true, 'Please provide a car year']
  },
  basePrice: {
    type: Number,
    required: [true, 'Please provide a base price'],
    min: 0
  },
  modelPath: {
    type: String,
    required: [true, 'Please provide 3D model path']
  },
  // Available colors with prices
  colors: [{
    name: {
      type: String,
      required: true
    },
    hexCode: {
      type: String,
      required: true
    },
    price: {
      type: Number,
      required: true,
      default: 0
    }
  }],
  // Available parts with prices
  parts: [{
    category: {
      type: String,
      required: true,
      enum: ['wheels', 'bumper', 'seats', 'spoiler', 'exhaust', 'lights']
    },
    name: {
      type: String,
      required: true
    },
    meshName: {
      type: String,
      required: true // Name of the mesh in the .glb file
    },
    price: {
      type: Number,
      required: true,
      default: 0
    },
    thumbnail: {
      type: String // Optional thumbnail image path
    }
  }],
  description: {
    type: String,
    trim: true
  },
  image: {
    type: String, // Preview image for car selection
    default: '/assets/images/default-car.jpg'
  },
  isAvailable: {
    type: Boolean,
    default: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Car', carSchema);
