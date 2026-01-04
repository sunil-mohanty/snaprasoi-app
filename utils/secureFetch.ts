// utils/secureFetch.ts
import { router } from 'expo-router';
import * as SecureStore from 'expo-secure-store';

const BACKEND_URL = 'https://snaprasoi-server-production.up.railway.app';

export const secureFetch = async (url: string, options: any = {}) => {
  try {
    // Get token from secure storage
    const token = await SecureStore.getItemAsync('auth_token');

    if (!token) {
      // No token, redirect to login
      router.replace('/(auth)/login');
      throw new Error('Not authenticated');
    }

    // Add Authorization header
    const headers = {
      ...options.headers,
      'Authorization': `Bearer ${token}`,
    };

    if (options.body && typeof options.body === 'string') {
      headers['Content-Type'] = 'application/json';
    }

    // Make request
    const response = await fetch(url, { ...options, headers });

    // Handle 401 (token expired)
    if (response.status === 401) {
      // Token expired, clear and redirect to login
      await SecureStore.deleteItemAsync('user_phone');
      await SecureStore.deleteItemAsync('auth_token');
      router.replace('/(auth)/login');
      throw new Error('Session expired. Please login again.');
    }

    return response;
  } catch (error) {
    console.error('secureFetch error:', error);
    throw error;
  }
};

// Helper to get current backend URL
export const getBackendURL = () => BACKEND_URL;