# DefCom Backend Server

Backend API server for DefCom Secure Communication Platform.

## Setup Instructions

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Set Up Environment Variables**
   ```bash
   cp .env.example .env
   ```
   Then edit `.env` file with your configuration.

3. **Install MongoDB**
   - Download and install MongoDB from https://www.mongodb.com/try/download/community
   - Or use MongoDB Atlas (cloud): https://www.mongodb.com/cloud/atlas

4. **Start MongoDB** (if using local MongoDB)
   ```bash
   mongod
   ```

5. **Run the Server**
   ```bash
   # Development mode (with auto-reload)
   npm run dev

   # Production mode
   npm start
   ```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user (requires auth token)

### Users
- `GET /api/users` - Get all users (Admin only)

### Groups
- `GET /api/groups` - Get user groups (to be implemented)

### Messages
- `POST /api/messages` - Send message (to be implemented)

## Testing with Postman/Thunder Client

1. **Register a user:**
   ```
   POST http://localhost:5000/api/auth/register
   Body (JSON):
   {
     "name": "John Doe",
     "phone": "+919876543210",
     "password": "password123",
     "serviceNumber": "12345"
   }
   ```

2. **Login:**
   ```
   POST http://localhost:5000/api/auth/login
   Body (JSON):
   {
     "phone": "+919876543210",
     "password": "password123"
   }
   ```

3. **Get current user (add token to header):**
   ```
   GET http://localhost:5000/api/auth/me
   Headers:
   Authorization: Bearer <your-jwt-token>
   ```

## Next Steps

1. Implement Group model and routes
2. Implement Message model and routes
3. Add real-time messaging with Socket.io
4. Implement encryption for messages
5. Add file upload functionality
6. Set up VPN integration

