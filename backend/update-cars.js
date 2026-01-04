/**
 * Update Existing Cars Script
 * Updates all existing BMW M3 E30 cars with new data
 */

const mongoose = require('mongoose');
const Car = require('./models/Car');
require('dotenv').config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/car-modify-expert';

async function updateCars() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('✅ Connected to MongoDB');

    // Find and UPDATE all BMW M3 E30 cars
    const result = await Car.updateMany(
      { name: 'BMW M3 E30' },
      {
        $set: {
          modelPath: '/assets/models/2018_bmw_m5_f90.glb',
          colors: [
            { name: 'Frozen Metallic Blue', hexCode: '#4A6F8F', price: 850 },
            { name: 'Rose Quartz Metallic', hexCode: '#B76E79', price: 920 },
            { name: 'Emerald Performance Green', hexCode: '#0F4D3F', price: 950 },
            { name: 'Pearl Glacier White', hexCode: '#EDEFF2', price: 800 },
            { name: 'Obsidian Black Crystal', hexCode: '#111214', price: 1000 },
            { name: 'Molten Copper Metallic', hexCode: '#9C4A1A', price: 880 },
            { name: 'Midnight Sapphire Metallic', hexCode: '#0E2A47', price: 920 },
            { name: 'Graphite Shadow Grey', hexCode: '#4B4F54', price: 890 },
            { name: 'Champagne Silver Pearl', hexCode: '#C7BEB0', price: 870 },
            { name: 'Crimson Velocity Red', hexCode: '#8E1B1B', price: 940 }
          ]
        }
      }
    );

    console.log(`✅ Updated ${result.modifiedCount} BMW M3 E30 cars`);

    // Verify
    const car = await Car.findOne({ name: 'BMW M3 E30' });
    console.log('\n📊 Verification:');
    console.log('   Model Path:', car.modelPath);
    console.log('   Colors:', car.colors.length);
    console.log('   First Color:', car.colors[0].name);

    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

updateCars();
