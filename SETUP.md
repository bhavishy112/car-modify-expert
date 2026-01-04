# Car Modify Expert - Setup Guide

## Quick Start

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or Atlas)
- Modern web browser
- Code editor (VS Code recommended)

---

## Backend Setup

### 1. Install Dependencies

```bash
cd backend
npm install
```

This installs:
- express
- mongoose
- bcryptjs
- jsonwebtoken
- cors
- dotenv
- nodemon (dev)

### 2. Configure Environment

Create `.env` file in `backend/` folder:

```env
MONGO_URI=mongodb://localhost:27017/car-modify-expert
JWT_SECRET=your-super-secret-jwt-key-change-this
PORT=5000
NODE_ENV=development
```

**For MongoDB Atlas:**
```env
MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/car-modify-expert
```

### 3. Start MongoDB

**Local MongoDB:**
```bash
mongod
```

**MongoDB Atlas:**
- Create cluster at mongodb.com/cloud/atlas
- Get connection string
- Update MONGO_URI in `.env`

### 4. Add Sample Data

Use MongoDB Compass or mongosh:

```javascript
// Connect to database
use car-modify-expert

// Insert sample car
db.cars.insertOne({
  name: "BMW M3 E30",
  brand: "BMW",
  model: "M3 E30",
  year: 2024,
  basePrice: 75000,
  modelPath: "/assets/models/car.glb",
  colors: [
    { name: "Racing Red", hexCode: "#ff0000", price: 0 },
    { name: "Ocean Blue", hexCode: "#0066ff", price: 500 },
    { name: "Midnight Black", hexCode: "#000000", price: 300 },
    { name: "Pearl White", hexCode: "#ffffff", price: 200 },
    { name: "Silver Metallic", hexCode: "#c0c0c0", price: 400 },
    { name: "Lime Green", hexCode: "#00ff00", price: 600 }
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
})
```

### 5. Start Backend Server

```bash
npm run dev
```

Server runs on: `http://localhost:5000`

Test API: Open browser → `http://localhost:5000`

---

## Frontend Setup

### 1. Add 3D Model

Place your `.glb` car model in:
```
frontend/assets/models/car.glb
```

**Don't have a model?**
- Download free models from: sketchfab.com, turbosquid.com
- Or the app will create a placeholder box

### 2. Start Frontend Server

**Option 1: Python**
```bash
cd frontend
python -m http.server 8000
```

**Option 2: Node.js http-server**
```bash
cd frontend
npx http-server -p 8000
```

**Option 3: VS Code Live Server**
- Install "Live Server" extension
- Right-click `index.html`
- Select "Open with Live Server"

### 3. Open Application

Open browser: `http://localhost:8000`

---

## Testing the Application

### 1. Register Account
- Go to Register page
- Fill in details
- Click "Create Account"

### 2. Select Car
- Browse available cars
- Click on a car to customize

### 3. Customize Car
- **Rotate**: Left-click + drag
- **Zoom**: Scroll wheel
- **Pan**: Right-click + drag
- Select color
- Add parts
- Watch price update

### 4. Review Summary
- Click "Proceed to Summary"
- Review selections
- Check total price

### 5. Complete Booking
- Fill in delivery details
- Click "Confirm Booking"
- Note booking ID

---

## API Testing

### Register User
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "password123"
  }'
```

### Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "password123"
  }'
```

### Get Cars
```bash
curl http://localhost:5000/api/cars
```

---

## Project Structure

```
car-modify-expert/
│
├── backend/
│   ├── server.js
│   ├── package.json
│   ├── .env
│   ├── config/
│   │   └── db.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Car.js
│   │   ├── Customization.js
│   │   └── Booking.js
│   └── routes/
│       ├── auth.js
│       ├── car.js
│       └── booking.js
│
└── frontend/
    ├── index.html
    ├── login.html
    ├── register.html
    ├── select-car.html
    ├── customize.html
    ├── summary.html
    ├── booking.html
    ├── css/
    │   └── style.css
    ├── js/
    │   ├── auth.js
    │   ├── car.js
    │   ├── customize.js
    │   └── booking.js
    └── assets/
        └── models/
            └── car.glb
```

---

## Common Issues

### Backend won't start
- Check MongoDB is running
- Verify `.env` file exists
- Check port 5000 is not in use

### Frontend can't connect to backend
- Ensure backend is running on port 5000
- Check CORS is enabled in server.js
- Verify API_URL in frontend JS files

### 3D model not loading
- Check model path in database
- Ensure `.glb` file exists
- Check browser console for errors
- Placeholder car will appear if model fails

### Authentication errors
- Clear browser localStorage
- Check JWT_SECRET in `.env`
- Verify token format in requests

---

## Development Tips

1. **Use MongoDB Compass** for easy database management
2. **Use Postman** for API testing
3. **Check browser console** for frontend errors
4. **Check terminal** for backend errors
5. **Use nodemon** for auto-restart during development

---

## Next Steps

1. ✅ Backend running
2. ✅ Frontend running
3. ✅ Database populated
4. ✅ Test user registration
5. ✅ Test car customization
6. ✅ Test booking flow

**Ready for presentation!** 🎉
