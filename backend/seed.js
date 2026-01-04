/**
 * Seed Data Script
 * Populates the database with sample cars
 * Run this after starting the server
 */

const mongoose = require('mongoose');
const Car = require('./models/Car');
require('dotenv').config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/car-modify-expert';

// Sample cars data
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
    parts: [
      { category: "wheels", name: "Sport Alloy Wheels", meshName: "wheels_sport", price: 2000 },
      { category: "wheels", name: "Carbon Fiber Wheels", meshName: "wheels_carbon", price: 3500 },
      { category: "bumper", name: "Carbon Front Bumper", meshName: "bumper_carbon", price: 1500 },
      { category: "spoiler", name: "GT Wing Spoiler", meshName: "spoiler_gt", price: 1200 },
      { category: "exhaust", name: "Titanium Exhaust", meshName: "exhaust_titanium", price: 2500 },
      { category: "seats", name: "Racing Bucket Seats", meshName: "seats_racing", price: 3000 }
    ],
    description: "High-performance luxury sports car with iconic design",
    isAvailable: true
  },
  {
    name: "Mercedes-Benz AMG GT",
    brand: "Mercedes-Benz",
    model: "AMG GT",
    year: 2024,
    basePrice: 120000,
    modelPath: "/assets/models/car.glb",
    colors: [
      { name: "AMG Red", hexCode: "#cc0000", price: 0 },
      { name: "Designo Diamond White", hexCode: "#f5f5f5", price: 800 },
      { name: "Obsidian Black", hexCode: "#0a0a0a", price: 500 },
      { name: "Selenite Grey", hexCode: "#8b8b8b", price: 600 }
    ],
    parts: [
      { category: "wheels", name: "AMG Performance Wheels", meshName: "wheels_amg", price: 4000 },
      { category: "bumper", name: "AMG Aero Package", meshName: "bumper_aero", price: 3000 },
      { category: "exhaust", name: "AMG Performance Exhaust", meshName: "exhaust_performance", price: 3500 },
      { category: "spoiler", name: "Carbon Fiber Spoiler", meshName: "spoiler_carbon", price: 2000 }
    ],
    description: "Ultimate luxury sports car with breathtaking performance",
    isAvailable: true
  },
  {
    name: "Porsche 911 Turbo",
    brand: "Porsche",
    model: "911 Turbo",
    year: 2024,
    basePrice: 180000,
    modelPath: "/assets/models/car.glb",
    colors: [
      { name: "Guards Red", hexCode: "#e20000", price: 0 },
      { name: "Racing Yellow", hexCode: "#ffed00", price: 1000 },
      { name: "GT Silver", hexCode: "#c4c4c4", price: 700 },
      { name: "Miami Blue", hexCode: "#00a3e0", price: 1200 }
    ],
    parts: [
      { category: "wheels", name: "Turbo S Wheels", meshName: "wheels_turbos", price: 5000 },
      { category: "bumper", name: "Sport Design Package", meshName: "bumper_sport", price: 4000 },
      { category: "exhaust", name: "Sport Exhaust System", meshName: "exhaust_sport", price: 4500 },
      { category: "spoiler", name: "Active Aero Spoiler", meshName: "spoiler_active", price: 3000 },
      { category: "seats", name: "Carbon Bucket Seats", meshName: "seats_carbon", price: 6000 }
    ],
    description: "Legendary sports car with unmatched precision and power",
    isAvailable: true
  },
  {
    name: "Toyota Supra",
    brand: "Toyota",
    model: "Supra",
    year: 2024,
    basePrice: 55000,
    modelPath: "/assets/models/toyota_supra.glb",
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
    parts: [
      { category: "wheels", name: "Sport Alloy Wheels", meshName: "wheels_sport", price: 2000 },
      { category: "wheels", name: "Carbon Fiber Wheels", meshName: "wheels_carbon", price: 3500 },
      { category: "bumper", name: "Carbon Front Bumper", meshName: "bumper_carbon", price: 1500 },
      { category: "spoiler", name: "GT Wing Spoiler", meshName: "spoiler_gt", price: 1200 },
      { category: "exhaust", name: "Titanium Exhaust", meshName: "exhaust_titanium", price: 2500 },
      { category: "seats", name: "Racing Bucket Seats", meshName: "seats_racing", price: 3000 }
    ],
    description: "Iconic Japanese sports car with legendary performance",
    isAvailable: true
  }
];

// Connect to database and seed data
async function seedDatabase() {
  try {
    // Connect to MongoDB
    await mongoose.connect(MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('✅ Connected to MongoDB');

    // Clear existing cars (optional - comment out to keep existing data)
    await Car.deleteMany({});
    console.log('🗑️  Cleared existing cars');

    // Insert sample cars
    const result = await Car.insertMany(sampleCars);
    console.log(`✅ Inserted ${result.length} sample cars`);

    // Display inserted cars
    result.forEach(car => {
      console.log(`   - ${car.brand} ${car.model} (${car.year}) - $${car.basePrice.toLocaleString()}`);
    });

    console.log('\n🎉 Database seeded successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
}

// Run the seed function
seedDatabase();
