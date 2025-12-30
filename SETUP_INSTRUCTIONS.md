# 🚀 Setup Instructions - Step by Step

## ✅ Step 1: Backend Dependencies (DONE!)
Backend dependencies are already installed! ✅

---

## 📝 Step 2: Create .env File

You need to create a `.env` file in the `backend` folder manually:

1. **Navigate to backend folder:**
   ```
   cd backend
   ```

2. **Create a new file named `.env`** (no extension, just `.env`)

3. **Copy and paste this content into `.env`:**

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# Database Configuration
# For local MongoDB:
MONGODB_URI=mongodb://localhost:27017/defcom
# For MongoDB Atlas (cloud), use:
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/defcom

# JWT Configuration
JWT_SECRET=defcom-super-secret-jwt-key-change-this-in-production-2024
JWT_EXPIRE=7d

# Encryption Keys
ENCRYPTION_KEY=defcom-32-char-encryption-key-here

# VPN Configuration (To be configured later)
VPN_SERVER_URL=
VPN_CLIENT_CONFIG=

# Admin Configuration
ADMIN_EMAIL=admin@defcom.in
ADMIN_PASSWORD=change-this-password
```

---

## 🗄️ Step 3: Set Up MongoDB

You have **TWO OPTIONS**:

### Option A: MongoDB Atlas (Cloud - EASIER, Recommended for Start)

1. **Sign up for free MongoDB Atlas:**
   - Go to: https://www.mongodb.com/cloud/atlas/register
   - Create a free account

2. **Create a free cluster:**
   - Click "Build a Database"
   - Choose FREE tier (M0)
   - Select a region (choose closest to India)
   - Click "Create"

3. **Create Database User:**
   - Go to "Database Access"
   - Click "Add New Database User"
   - Username: `defcomuser`
   - Password: Create a strong password (save it!)
   - Database User Privileges: "Read and write to any database"
   - Click "Add User"

4. **Whitelist Your IP:**
   - Go to "Network Access"
   - Click "Add IP Address"
   - Click "Allow Access from Anywhere" (for development)
   - Click "Confirm"

5. **Get Connection String:**
   - Go to "Database" → "Connect"
   - Choose "Connect your application"
   - Copy the connection string
   - It looks like: `mongodb+srv://defcomuser:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority`

6. **Update .env file:**
   - Replace `<password>` with your actual password
   - Add database name: `mongodb+srv://defcomuser:YOUR_PASSWORD@cluster0.xxxxx.mongodb.net/defcom?retryWrites=true&w=majority`
   - Update `MONGODB_URI` in `.env` file

### Option B: Local MongoDB (More Setup Required)

1. **Download MongoDB:**
   - Go to: https://www.mongodb.com/try/download/community
   - Download for Windows
   - Install it

2. **Start MongoDB:**
   - MongoDB should start automatically as a service
   - Or run: `mongod` in terminal

3. **Use default connection:**
   - The `.env` file already has: `mongodb://localhost:27017/defcom`
   - No changes needed if using local MongoDB

---

## 🚀 Step 4: Start Backend Server

Once MongoDB is set up and `.env` file is created:

```bash
cd backend
npm run dev
```

You should see:
```
✅ MongoDB Connected
🚀 DefCom Backend Server running on port 5000
📡 Environment: development
```

**If you see errors:**
- **MongoDB connection error**: Check if MongoDB is running or if Atlas connection string is correct
- **Port 5000 in use**: Change `PORT=5001` in `.env` file

---

## 🧪 Step 5: Test Backend API

### Using Browser:
Open: http://localhost:5000

You should see:
```json
{
  "message": "DefCom Backend API",
  "status": "running",
  "version": "1.0.0"
}
```

### Using Postman/Thunder Client (VS Code Extension):

1. **Test Registration:**
   - Method: `POST`
   - URL: `http://localhost:5000/api/auth/register`
   - Headers: `Content-Type: application/json`
   - Body (JSON):
   ```json
   {
     "name": "Test User",
     "phone": "+919876543210",
     "password": "test123",
     "serviceNumber": "12345"
   }
   ```

2. **Test Login:**
   - Method: `POST`
   - URL: `http://localhost:5000/api/auth/login`
   - Headers: `Content-Type: application/json`
   - Body (JSON):
   ```json
   {
     "phone": "+919876543210",
     "password": "test123"
   }
   ```

---

## 📱 Step 6: Connect Mobile App (Next)

After backend is working:

1. **Install mobile app dependencies:**
   ```bash
   npm install axios @react-native-async-storage/async-storage
   ```

2. **Update API URL in mobile app:**
   - Open `services/api.js`
   - For Android emulator: Use `http://10.0.2.2:5000/api`
   - For iOS simulator: Use `http://localhost:5000/api`
   - For physical device: Use your computer's IP (e.g., `http://192.168.1.100:5000/api`)

3. **Update LoginScreen.js and RegisterScreen.js** to use the API

---

## ✅ Checklist

- [ ] Backend dependencies installed ✅
- [ ] `.env` file created in `backend` folder
- [ ] MongoDB set up (Atlas or Local)
- [ ] MongoDB connection string added to `.env`
- [ ] Backend server starts successfully
- [ ] Can access http://localhost:5000
- [ ] Can register a user via API
- [ ] Can login via API

---

## 🆘 Troubleshooting

### "Cannot find module" error:
```bash
cd backend
npm install
```

### MongoDB connection error:
- Check if MongoDB is running (local)
- Verify connection string in `.env` (Atlas)
- Check if IP is whitelisted (Atlas)

### Port 5000 already in use:
- Change `PORT=5001` in `.env` file
- Update API URLs accordingly

### "JWT_SECRET" error:
- Make sure `.env` file exists in `backend` folder
- Check if JWT_SECRET is set in `.env`

---

## 🎯 What's Next?

Once backend is running:
1. Test all API endpoints
2. Connect mobile app to backend
3. Implement real-time messaging
4. Add security features

**Start with Step 2 (Create .env file) and Step 3 (Set up MongoDB)!**

