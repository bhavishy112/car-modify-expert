const express = require('express');
const cors = require('cors');
const path = require('path');
const connectDB = require('./config/db');

/**
 * Car Modify Expert - Backend Server
 * Main server file that initializes Express app and connects to MongoDB
 */

// Initialize Express app
const app = express();

// Connect to MongoDB
connectDB();

// Middleware
app.use(cors()); // Enable CORS for frontend
app.use(express.json()); // Parse JSON bodies
app.use(express.urlencoded({ extended: true })); // Parse URL-encoded bodies

// Configure MIME types for 3D model files
express.static.mime.define({'model/gltf-binary': ['glb']});
express.static.mime.define({'model/gltf+json': ['gltf']});

// Serve static frontend files with proper headers
app.use(express.static(path.join(__dirname, '../frontend'), {
  setHeaders: (res, filePath) => {
    // Set proper MIME type for .glb files
    if (filePath.endsWith('.glb')) {
      res.setHeader('Content-Type', 'model/gltf-binary');
      res.setHeader('Access-Control-Allow-Origin', '*');
    }
    // Set proper MIME type for .gltf files
    if (filePath.endsWith('.gltf')) {
      res.setHeader('Content-Type', 'model/gltf+json');
      res.setHeader('Access-Control-Allow-Origin', '*');
    }
  }
}));

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/cars', require('./routes/car'));
app.use('/api/bookings', require('./routes/booking'));

// Root route
app.get('/', (req, res) => {
  res.json({
    message: 'Welcome to Car Modify Expert API',
    version: '1.0.0',
    endpoints: {
      auth: '/api/auth (register, login, me)',
      cars: '/api/cars (list, details, customize)',
      bookings: '/api/bookings (create, list, details)'
    }
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Server Error:', err.stack);
  res.status(500).json({
    success: false,
    message: 'Something went wrong!',
    error: err.message
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found'
  });
});

// Server configuration
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📡 API available at http://localhost:${PORT}`);
  console.log(`📚 API Documentation at http://localhost:${PORT}/`);
});
