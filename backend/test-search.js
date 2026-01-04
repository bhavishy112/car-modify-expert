/**
 * Find which car matches "bmw m3" search
 */

const mongoose = require('mongoose');
const Car = require('./models/Car');
require('dotenv').config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/car-modify-expert';

async function testSearch() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('✅ Connected to MongoDB\n');

    // Simulate the exact search the API does
    const searchTerm = 'bmw-m3'.toLowerCase().replace(/-/g, ' '); // "bmw m3"
    console.log('🔍 Searching for:', searchTerm);
    console.log('   Using regex:', new RegExp(searchTerm, 'i'), '\n');
    
    const car = await Car.findOne({
      $or: [
        { name: new RegExp(searchTerm, 'i') },
        { model: new RegExp(searchTerm, 'i') }
      ]
    });

    if (car) {
      console.log('✅ FOUND CAR:');
      console.log('   Name:', car.name);
      console.log('   Brand:', car.brand);
      console.log('   Model:', car.model);
      console.log('   ID:', car._id);
      console.log('   Model Path:', car.modelPath);
      console.log('   Colors:', car.colors.length);
      console.log('   Created:', car.createdAt);
    } else {
      console.log('❌ No car found');
    }

    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

testSearch();
