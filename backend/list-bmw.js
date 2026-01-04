/**
 * List ALL BMW M3 E30 cars
 */

const mongoose = require('mongoose');
const Car = require('./models/Car');
require('dotenv').config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/car-modify-expert';

async function listAllBMW() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('✅ Connected to MongoDB\n');

    // Find ALL BMW M3 E30 cars
    const cars = await Car.find({ name: 'BMW M3 E30' });
    
    console.log(`📊 Found ${cars.length} BMW M3 E30 cars:\n`);
    
    cars.forEach((car, index) => {
      console.log(`${index + 1}. ID: ${car._id}`);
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

listAllBMW();
