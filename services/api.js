import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Change this to your backend server URL
// For Android emulator: use http://10.0.2.2:5000/api
// For iOS simulator: use http://localhost:5000/api
// For physical device: use your computer's IP (e.g., http://192.168.1.100:5000/api)
import { Platform } from 'react-native';

const getBaseURL = () => {
  if (__DEV__) {
    // Android emulator uses 10.0.2.2 to access localhost
    if (Platform.OS === 'android') {
      return 'http://10.0.2.2:5000/api';
    }
    // iOS simulator and web can use localhost
    return 'http://localhost:5000/api';
  }
  return 'https://your-production-server.com/api';
};

const API_BASE_URL = getBaseURL();

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
api.interceptors.request.use(
  async (config) => {
    const token = await AsyncStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Handle response errors
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      await AsyncStorage.removeItem('authToken');
      // You can navigate to login screen here
    }
    return Promise.reject(error);
  }
);

export default api;

