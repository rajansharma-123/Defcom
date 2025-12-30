# 🚀 DefCom Platform - Quick Start Guide

## ✅ What's Been Set Up

1. **Mobile App** - React Native/Expo app with basic UI
2. **Backend Server** - Express.js server with authentication
3. **API Services** - Mobile app API integration files
4. **Documentation** - Roadmap and next steps

---

## 🎯 IMMEDIATE NEXT STEPS (Do These Now!)

### Step 1: Install Backend Dependencies

```bash
cd backend
npm install
```

### Step 2: Set Up Environment Variables

1. Copy the example env file:
   ```bash
   cd backend
   # On Windows PowerShell:
   Copy-Item .env.example .env
   # On Mac/Linux:
   # cp .env.example .env
   ```

2. Edit `.env` file and set:
   - `JWT_SECRET` - Generate a random secret key
   - `MONGODB_URI` - Your MongoDB connection string

### Step 3: Install MongoDB

**Option A: Local MongoDB**
- Download: https://www.mongodb.com/try/download/community
- Install and start MongoDB service

**Option B: MongoDB Atlas (Cloud - Recommended)**
- Sign up: https://www.mongodb.com/cloud/atlas
- Create free cluster
- Get connection string
- Update `MONGODB_URI` in `.env`

### Step 4: Start Backend Server

```bash
cd backend
npm run dev
```

You should see:
```
✅ MongoDB Connected
🚀 DefCom Backend Server running on port 5000
```

### Step 5: Install Mobile App Dependencies

```bash
# In the root directory (defcom-app)
npm install axios @react-native-async-storage/async-storage
```

### Step 6: Update Mobile App to Connect to Backend

1. Update `services/api.js` - Change `API_BASE_URL` if needed
2. Update `screens/LoginScreen.js` - Connect to backend API
3. Update `screens/RegisterScreen.js` - Connect to backend API

### Step 7: Test the Connection

1. Start backend: `cd backend && npm run dev`
2. Start mobile app: `npm start`
3. Try registering a new user
4. Try logging in

---

## 📱 Testing the App

### Test Registration:
1. Open app
2. Go to Register screen
3. Enter:
   - Name: Test User
   - Phone: +919876543210
   - Password: test123
4. Click Register
5. Check backend console for success message

### Test Login:
1. Use the credentials you just registered
2. Click Login
3. Should navigate to HomeScreen

---

## 🐛 Troubleshooting

### Backend won't start:
- Check if MongoDB is running
- Check if port 5000 is available
- Verify `.env` file exists and has correct values

### Mobile app can't connect:
- Check if backend is running
- Verify `API_BASE_URL` in `services/api.js`
- For Android emulator, use `http://10.0.2.2:5000` instead of `localhost`
- For iOS simulator, use `http://localhost:5000`
- For physical device, use your computer's IP address: `http://192.168.x.x:5000`

### MongoDB connection error:
- Verify MongoDB is running
- Check connection string in `.env`
- For Atlas, whitelist your IP address

---

## 📋 Current Status

✅ **Completed:**
- Basic mobile app UI
- Backend server structure
- Authentication API (register/login)
- API service files
- Database models

⏳ **Next to Implement:**
- Connect mobile app to backend
- Real-time messaging (Socket.io)
- Group management
- Message encryption
- Security features (screenshot blocking, etc.)

---

## 📚 Important Files

- `PROJECT_ROADMAP.md` - Full project roadmap
- `NEXT_STEPS.md` - Detailed next steps
- `backend/README.md` - Backend documentation
- `services/api.js` - API configuration
- `services/auth.js` - Authentication service

---

## 🆘 Need Help?

1. Check the documentation files
2. Review error messages in console
3. Verify all dependencies are installed
4. Check network connectivity

**Start with Step 1 and work through each step!**

