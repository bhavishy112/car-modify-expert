/**
 * Direct API Test - Bypasses all caching
 */

const http = require('http');

const options = {
  hostname: 'localhost',
  port: 5000,
  path: '/api/cars/bmw-m3',
  method: 'GET'
};

console.log('🔍 Testing API: http://localhost:5000/api/cars/bmw-m3\n');

const req = http.request(options, (res) => {
  let data = '';

  res.on('data', (chunk) => {
    data += chunk;
  });

  res.on('end', () => {
    try {
      const json = JSON.parse(data);
      
      if (json.success && json.data) {
        console.log('✅ API Response Received!\n');
        console.log('📊 Car Name:', json.data.name);
        console.log('🚗 Model Path:', json.data.modelPath);
        console.log('🎨 Colors Count:', json.data.colors.length);
        console.log('📅 Created At:', json.data.createdAt);
        console.log('\n🎨 Color List:');
        json.data.colors.forEach((color, index) => {
          console.log(`   ${index + 1}. ${color.name} - ${color.hexCode} - $${color.price}`);
        });
        
        // Validation
        console.log('\n✅ VALIDATION:');
        if (json.data.modelPath === '/assets/models/2018_bmw_m5_f90.glb') {
          console.log('   ✅ Model path is CORRECT!');
        } else {
          console.log('   ❌ Model path is WRONG:', json.data.modelPath);
        }
        
        if (json.data.colors.length === 10) {
          console.log('   ✅ Has 10 colors!');
        } else {
          console.log('   ❌ Only has', json.data.colors.length, 'colors');
        }
        
        if (json.data.colors[0].name === 'Frozen Metallic Blue') {
          console.log('   ✅ First color is premium!');
        } else {
          console.log('   ❌ First color is:', json.data.colors[0].name);
        }
      } else {
        console.log('❌ API Error:', json);
      }
    } catch (error) {
      console.error('❌ Parse Error:', error);
      console.log('Raw response:', data);
    }
  });
});

req.on('error', (error) => {
  console.error('❌ Request Error:', error);
});

req.end();
