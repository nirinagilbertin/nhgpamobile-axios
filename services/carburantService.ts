import api from '../config/api';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Carburant, CreateCarburantData, UpdateCarburantData } from '../types/carburant';

export const carburantService = {
  // Récupérer tous les pleins
  async getCarburants(): Promise<Carburant[]> {
    try {
      const response = await api.get<Carburant[]>('/carburants');
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Erreur lors de la récupération des pleins');
    }
  },

  // Créer un plein
  async createCarburant(data: CreateCarburantData): Promise<Carburant> {
    try {
      // Récupérer l'ID du conducteur connecté
      const userData = await AsyncStorage.getItem('userData');
      if (!userData) {
        throw new Error('Utilisateur non connecté');
      }

      const conducteur = JSON.parse(userData);

      const carburantData = {
        date: data.date,
        litre: Number(data.litre),
        coutTotal: Number(data.coutTotal),
        station: data.station.trim(),
        vehicule: data.vehicule,
        conducteur: conducteur._id
      };

      console.log('🔄 Données création plein (formatées):', carburantData);
      console.log('🌐 URL: /carburants');
      console.log('📤 Headers:', api.defaults.headers);

      const response = await api.post<Carburant>('/carburants', carburantData);

      console.log('✅ Réponse serveur:', response.data);
      return response.data;
    } catch (error: any) {
      console.error('💥 Erreur détaillée création plein:', {
        message: error.message,
        status: error.response?.status,
        data: error.response?.data,
        config: {
          url: error.config?.url,
          data: error.config?.data,
          method: error.config?.method
        }
      });

      // Message d'erreur plus précis
      const errorMessage = error.response?.data?.message ||
        error.message ||
        'Erreur lors de la création du plein';
      throw new Error(errorMessage);
    }
  },

  // Mettre à jour un plein
  async updateCarburant(id: string, data: UpdateCarburantData): Promise<Carburant> {
    try {
      const response = await api.put<Carburant>(`/carburants/${id}`, data);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Erreur lors de la mise à jour du plein');
    }
  },

  // Supprimer un plein
  async deleteCarburant(id: string): Promise<void> {
    try {
      await api.delete(`/carburants/${id}`);
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Erreur lors de la suppression du plein');
    }
  }
};