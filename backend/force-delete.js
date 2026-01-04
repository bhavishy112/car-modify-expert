/**
 * Force Delete All Cars Script
 * This will completely wipe the cars collection
 */

const mongoose = require('mongoose');
const Car = require('./models/Car');
require('dotenv').config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/car-modify-expert';

async function forceDeleteAll() {
  try {
    // Connect to MongoDB
    await mongoose.connect(MONGO_URI);
    console.log('✅ Connected to MongoDB');

    // Force delete ALL cars
    const result = await Car.deleteMany({});
    console.log(`🗑️  Deleted ${result.deletedCount} cars`);

    // Verify empty
    const count = await Car.countDocuments();
    console.log(`📊 Remaining cars: ${count}`);

    if (count === 0) {
      console.log('✅ Database is now EMPTY!');
    } else {
      console.log('⚠️  Some cars still remain!');
    }

    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

forceDeleteAll();
