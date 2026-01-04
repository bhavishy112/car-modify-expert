const mongoose = require('mongoose');

/**
 * Database Configuration
 * Connects to MongoDB using Mongoose
 */

const connectDB = async () => {
  try {
    // MongoDB connection string
    // Replace with your actual MongoDB URI (local or Atlas)
    const mongoURI = process.env.MONGO_URI || 'mongodb://localhost:27017/car-modify-expert';
    
    await mongoose.connect(mongoURI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    
    console.log('✅ MongoDB Connected Successfully');
  } catch (error) {
    console.error('❌ MongoDB Connection Error:', error.message);
    process.exit(1); // Exit process with failure
  }
};

module.exports = connectDB;
