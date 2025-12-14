import api from '../config/api';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LoginCredentials, AuthResponse, Conducteur } from '../types/auth';

export const authService = {
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    try {
      // ✅ URL corrigée avec /mobile/auth
      const response = await api.post<AuthResponse>('/mobile/auth/login', credentials);
      return response.data;
    } catch (error: any) {
      const message = error.response?.data?.message ||
        error.message ||
        'Erreur de connexion au serveur';
      throw new Error(message);
    }
  },

  async getProfile(): Promise<Conducteur> {
    try {
      // ✅ URL corrigée avec /mobile/auth
      const response = await api.get<{success: boolean; conducteur: Conducteur}>('/mobile/auth/profile');
      return response.data.conducteur;
    } catch (error: any) {
      const message = error.response?.data?.message || 
                     'Erreur lors de la récupération du profil';
      throw new Error(message);
    }
  },

  // Stockage avec AsyncStorage
  async setToken(token: string): Promise<void> {
    try {
      await AsyncStorage.setItem('userToken', token);
    } catch (error) {
      console.error('Erreur stockage token:', error);
      throw error;
    }
  },

  async getToken(): Promise<string | null> {
    try {
      return await AsyncStorage.getItem('userToken');
    } catch (error) {
      console.error('Erreur récupération token:', error);
      return null;
    }
  },

  async removeToken(): Promise<void> {
    try {
      await AsyncStorage.multiRemove(['userToken', 'userData']);
    } catch (error) {
      console.error('Erreur suppression token:', error);
      throw error;
    }
  },

  async setUser(user: Conducteur): Promise<void> {
    try {
      await AsyncStorage.setItem('userData', JSON.stringify(user));
    } catch (error) {
      console.error('Erreur stockage user:', error);
      throw error;
    }
  },

  async getUser(): Promise<Conducteur | null> {
    try {
      const userData = await AsyncStorage.getItem('userData');
      return userData ? JSON.parse(userData) : null;
    } catch (error) {
      console.error('Erreur récupération user:', error);
      return null;
    }
  },
};