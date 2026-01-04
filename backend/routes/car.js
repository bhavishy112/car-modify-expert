const express = require('express');
const router = express.Router();
const Car = require('../models/Car');

// @route   GET /api/cars
// @desc    Get all cars
// @access  Public
router.get('/', async (req, res) => {
  try {
    const cars = await Car.find({ isAvailable: true });
    res.status(200).json({
      success: true,
      count: cars.length,
      data: cars
    });
  } catch (error) {
    console.error('Get Cars Error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching cars',
      error: error.message
    });
  }
});

// @route   GET /api/cars/:id
// @desc    Get single car by ID or name
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    console.log('🔍 API Request for car:', req.params.id);
    
    const mongoose = require('mongoose');
    let car;
    
    // Check if ID is a valid MongoDB ObjectId
    if (mongoose.Types.ObjectId.isValid(req.params.id)) {
      console.log('   Searching by ObjectId');
      car = await Car.findById(req.params.id);
    } else {
      // Search by name or model (case-insensitive)
      const searchTerm = req.params.id.toLowerCase().replace(/-/g, ' ');
      console.log('   Searching by name/model:', searchTerm);
      car = await Car.findOne({
        $or: [
          { name: new RegExp(searchTerm, 'i') },
          { model: new RegExp(searchTerm, 'i') }
        ]
      });
    }
    
    if (!car) {
      console.log('   ❌ Car not found');
      return res.status(404).json({
        success: false,
        message: 'Car not found'
      });
    }

    console.log('   ✅ Found car:', car.name);
    console.log('   Model Path:', car.modelPath);
    console.log('   Colors:', car.colors.length);

    res.status(200).json({
      success: true,
      data: car
    });
  } catch (error) {
    console.error('Get Car Error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching car',
      error: error.message
    });
  }
});

module.exports = router;
