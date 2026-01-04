/**
 * Show exact database and collection info
 */

const mongoose = require('mongoose');
const Car = require('./models/Car');
require('dotenv').config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/car-modify-expert';

async function showDBInfo() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('✅ Connected to:', MONGO_URI);
    console.log('📊 Database name:', mongoose.connection.name);
    console.log('📊 Collection name:', Car.collection.name);
    console.log('📊 Collection namespace:', Car.collection.namespace);
    
    // Count in collection
    const count = await Car.collection.countDocuments();
    console.log(`\n📊 Documents in collection: ${count}`);
    
    // Get first document RAW (without Mongoose)
    const rawDoc = await Car.collection.findOne({ name: 'BMW M3 E30' });
    console.log('\n🔍 RAW MongoDB Document:');
    console.log('   _id:', rawDoc._id);
    console.log('   name:', rawDoc.name);
    console.log('   modelPath:', rawDoc.modelPath);
    console.log('   colors:', rawDoc.colors.length);
    
    // Get via Mongoose
    const mongooseDoc = await Car.findOne({ name: 'BMW M3 E30' });
    console.log('\n🔍 Mongoose Document:');
    console.log('   _id:', mongooseDoc._id);
    console.log('   name:', mongooseDoc.name);
    console.log('   modelPath:', mongooseDoc.modelPath);
    console.log('   colors:', mongooseDoc.colors.length);

    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

showDBInfo();
