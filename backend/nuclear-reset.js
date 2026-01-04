/**
 * NUCLEAR OPTION - Delete EVERYTHING and re-seed
 */

const mongoose = require('mongoose');
const Car = require('./models/Car');
require('dotenv').config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/car-modify-expert';

const sampleCars = [
  {
    name: "BMW M3 E30",
    brand: "BMW",
    model: "M3 E30",
    year: 2024,
    basePrice: 75000,
    modelPath: "/assets/models/2018_bmw_m5_f90.glb",
    colors: [
      { name: "Frozen Metallic Blue", hexCode: "#4A6F8F", price: 850 },
      { name: "Rose Quartz Metallic", hexCode: "#B76E79", price: 920 },
      { name: "Emerald Performance Green", hexCode: "#0F4D3F", price: 950 },
      { name: "Pearl Glacier White", hexCode: "#EDEFF2", price: 800 },
      { name: "Obsidian Black Crystal", hexCode: "#111214", price: 1000 },
      { name: "Molten Copper Metallic", hexCode: "#9C4A1A", price: 880 },
      { name: "Midnight Sapphire Metallic", hexCode: "#0E2A47", price: 920 },
      { name: "Graphite Shadow Grey", hexCode: "#4B4F54", price: 890 },
      { name: "Champagne Silver Pearl", hexCode: "#C7BEB0", price: 870 },
      { name: "Crimson Velocity Red", hexCode: "#8E1B1B", price: 940 }
    ],
    parts: [],
    description: "High-performance luxury sports car",
    image: "/assets/images/default-car.jpg",
    isAvailable: true
  }
];

async function nuclearReset() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('✅ Connected to MongoDB\n');

    // DELETE EVERYTHING
    const deleteResult = await Car.deleteMany({});
    console.log(`🗑️  DELETED ${deleteResult.deletedCount} cars\n`);

    // Verify empty
    const count = await Car.countDocuments();
    console.log(`📊 Cars remaining: ${count}`);
    
    if (count !== 0) {
      console.log('❌ ERROR: Database not empty!');
      process.exit(1);
    }

    // Insert fresh data
    const result = await Car.insertMany(sampleCars);
    console.log(`\n✅ Inserted ${result.length} new cars\n`);

    // Verify
    const car = await Car.findOne({ name: 'BMW M3 E30' });
    console.log('📊 VERIFICATION:');
    console.log('   Name:', car.name);
    console.log('   ID:', car._id);
    console.log('   Model Path:', car.modelPath);
    console.log('   Colors:', car.colors.length);
    console.log('   First Color:', car.colors[0].name);

    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

nuclearReset();
