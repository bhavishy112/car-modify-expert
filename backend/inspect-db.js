/**
 * Database Inspector
 * Shows all databases and collections
 */

const mongoose = require('mongoose');
const Car = require('./models/Car');
require('dotenv').config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/car-modify-expert';

async function inspectDatabase() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('✅ Connected to:', MONGO_URI);
    console.log('📊 Database name:', mongoose.connection.name);
    
    // Count cars
    const count = await Car.countDocuments();
    console.log(`📊 Total cars in database: ${count}`);
    
    // List all cars
    const cars = await Car.find({}, 'name modelPath colors.name createdAt');
    console.log('\n🚗 Cars in database:');
    cars.forEach((car, index) => {
      console.log(`\n${index + 1}. ${car.name}`);
      console.log(`   ID: ${car._id}`);
      console.log(`   Model Path: ${car.modelPath}`);
      console.log(`   Colors: ${car.colors.length} (${car.colors.map(c => c.name).join(', ')})`);
      console.log(`   Created: ${car.createdAt}`);
    });

    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

inspectDatabase();
