# DefCom

DefCom is a cross-platform chat and HQ dashboard application built with Expo (React Native) for the client and an Express + Socket.IO backend for real-time messaging. It provides group chats, user auth, message persistence, and a simple HQ dashboard for administration.

**Repository layout**

- `App.js`  Expo app entry
- `backend/`  Express API, Socket.IO server and MongoDB models
- `components/`, `screens/`, `navigation/`  mobile app source
- `assets/`  images and icons
- `scripts/reset-project.js`  helper script

## Key features

- Real-time group chat using Socket.IO
- User registration and authentication
- Message history stored in MongoDB
- Admin/HQ routes and dashboard endpoints

## Prerequisites

- Node.js >= 18 and npm
- MongoDB (local or Atlas)
- (Optional) Expo CLI for native builds: `npm install -g expo-cli`

## Quick start (development)

1. Install root dependencies

```bash
npm install
```

2. Backend setup

```bash
cd backend
npm install
# create a .env file with at least MONGODB_URI (and optional PORT)
# e.g. MONGODB_URI=mongodb://localhost:27017/defcom
npm run start # or: node src/server.js
```

3. Start the mobile app (from project root)

```bash
npm start
# or for platform-specific:
npm run android
npm run ios
```

The client connects to the backend API and Socket.IO server. If running backend on another host/port, update the API base URL in `services/api.js` and the socket URL in `services/socket.js`.

## Environment variables

Create `backend/.env` with values such as:

- `MONGODB_URI`  MongoDB connection string
- `PORT`  backend port (default 5000)
- `NODE_ENV`  `development` or `production`

## Useful commands

- `npm install`  install client deps
- `cd backend && npm install`  install backend deps
- `npm start`  runs the Expo dev server

## Deploy & production notes

- Deploy the backend to a Node hosting service (Heroku, Render, Fly, etc.) and point the client socket/API URLs to the deployed backend.
- Use a managed MongoDB (Atlas) for production.

## Contributing

1. Fork the repo and create a feature branch
2. Open a pull request with a clear description

## License

Specify your license here (e.g., MIT).

---

If you'd like, I can also:

- Add a `.env.example` file in `backend/`
- Update `.gitignore` to ensure `node_modules/` and `.expo/` are excluded
- Create a basic GitHub Actions workflow for CI

Tell me which of these you'd like next.
