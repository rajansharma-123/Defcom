import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import io from 'socket.io-client';
// Get base URL (same as API)
const getBaseURL = () => {
  if (__DEV__) {
    if (Platform.OS === 'android') {
      return 'http://10.0.2.2:5000';
    }
    return 'http://localhost:5000';
  }
  return 'https://your-production-server.com';
};

let socket = null;

export const initSocket = async () => {
  try {
    if (socket?.connected) {
      return socket;
    }

    const token = await AsyncStorage.getItem('authToken');
    if (!token) {
      console.warn('No auth token found, socket will not connect');
      return null;
    }

    const baseURL = getBaseURL();

    socket = io(baseURL, {
      transports: ['websocket', 'polling'], // Add polling as fallback
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionAttempts: 5,
      timeout: 20000,
      auth: {
        token: token
      }
    });

    socket.on('connect', () => {
      console.log('✅ Socket connected:', socket.id);
    });

    socket.on('disconnect', () => {
      console.log('❌ Socket disconnected');
    });

    socket.on('connect_error', (error) => {
      console.error('Socket connection error:', error);
    });

    socket.on('error', (error) => {
      console.error('Socket error:', error);
    });

    return socket;
  } catch (error) {
    console.error('Init socket error:', error);
    return null;
  }
};

export const getSocket = () => {
  if (!socket) {
    console.warn('Socket not initialized. Call initSocket() first.');
  }
  return socket;
};

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};

export default {
  initSocket,
  getSocket,
  disconnectSocket
};

