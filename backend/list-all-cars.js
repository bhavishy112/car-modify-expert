/**
 * List ALL cars in database
 */

const mongoose = require('mongoose');
const Car = require('./models/Car');
require('dotenv').config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/car-modify-expert';

async function listAllCars() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('✅ Connected to MongoDB\n');

    // Find ALL cars
    const cars = await Car.find({});
    
    console.log(`📊 Total cars in database: ${cars.length}\n`);
    
    cars.forEach((car, index) => {
      console.log(`${index + 1}. ${car.name}`);
      console.log(`   ID: ${car._id}`);
      console.log(`   Brand: ${car.brand}`);
      console.log(`   Model: ${car.model}`);
      console.log(`   Model Path: ${car.modelPath}`);
      console.log(`   Colors: ${car.colors.length}`);
      console.log(`   Created: ${car.createdAt}`);
      console.log('');
    });

    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

listAllCars();
