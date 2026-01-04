# Car Modify Expert

A full-stack web application for 3D car customization with real-time pricing and booking system.

## 🚀 Features

- 🔐 JWT-based authentication (Register/Login)
- 🚗 Interactive 3D car viewer with 360° rotation
- 🎨 Real-time color customization
- 🔧 Parts selection and customization
- 💰 Live price calculation
- 📝 Booking system with user details
- 📱 Responsive modern UI

## 🛠️ Tech Stack

**Backend:**
- Node.js + Express.js
- MongoDB + Mongoose
- JWT Authentication
- bcryptjs

**Frontend:**
- HTML5, CSS3, Vanilla JavaScript
- Three.js for 3D rendering
- GLTFLoader for .glb models
- OrbitControls for camera

## 📁 Project Structure

```
car-modify-expert/
├── backend/          # Node.js API server
│   ├── server.js
│   ├── config/       # Database config
│   ├── models/       # Mongoose schemas
│   └── routes/       # API routes
└── frontend/         # Static web app
    ├── *.html        # Pages
    ├── css/          # Styles
    ├── js/           # JavaScript
    └── assets/       # 3D models
```

## 🚀 Quick Start

### Prerequisites
- Node.js (v14+)
- MongoDB
- Modern browser

### Backend Setup

```bash
cd backend
npm install
```

Create `.env` file:
```env
MONGO_URI=mongodb://localhost:27017/car-modify-expert
JWT_SECRET=your-secret-key
PORT=5000
```

Start server:
```bash
npm run dev
```

### Frontend Setup

```bash
cd frontend
python -m http.server 8000
# OR
npx http-server -p 8000
```

Open: `http://localhost:8000`

## 📖 Full Documentation

See [SETUP.md](SETUP.md) for detailed setup instructions.

## 🎯 User Flow

1. Register/Login
2. Select a car
3. Customize in 3D (colors, parts)
4. Review summary
5. Book with delivery details
6. Receive confirmation

## 🔧 API Endpoints

### Auth
- `POST /api/auth/register` - Register user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get profile

### Cars
- `GET /api/cars` - List all cars
- `GET /api/cars/:id` - Get car details
- `POST /api/cars/customize` - Save customization

### Bookings
- `POST /api/bookings` - Create booking
- `GET /api/bookings` - Get user bookings
- `GET /api/bookings/:id` - Get booking details

## 🎨 3D Customization

The app uses Three.js to:
- Load `.glb` car models
- Apply color changes to car body mesh
- Show/hide parts based on selection
- Enable 360° rotation with mouse
- Zoom in/out with scroll

## 📝 License

This is a college final year project.

## 👨‍💻 Author

Final Year Project - Car Modify Expert

---

**Made with ❤️ using Node.js, MongoDB, and Three.js**
