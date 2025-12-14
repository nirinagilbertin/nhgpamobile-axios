import api from '../config/api';
import { Trajet, CreateTrajetData, UpdateTrajetData, Vehicule } from '../types/trajet';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const trajetService = {
  // Récupérer tous les trajets
  async getTrajets(): Promise<Trajet[]> {
    try {
      const response = await api.get<Trajet[]>('/trajets');
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Erreur lors de la récupération des trajets');
    }
  },

  // Récupérer les véhicules
  async getVehicules(): Promise<Vehicule[]> {
    try {
      const response = await api.get<Vehicule[]>('/vehicules');
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Erreur lors de la récupération des véhicules');
    }
  },

  // Créer un trajet
  async createTrajet(data: CreateTrajetData): Promise<Trajet> {
    try {
      // Date et heure actuelles
      const now = new Date();
      const date = now.toISOString().split('T')[0];
      const heure = now.toTimeString().split(' ')[0].substring(0, 5);

      // Récupérer l'ID du conducteur connecté
      const userData = await AsyncStorage.getItem('userData');
      if (!userData) {
        throw new Error('Utilisateur non connecté');
      }
      
      const conducteur = JSON.parse(userData);
      
      console.log('🔄 Données envoyées au serveur:', {
        ...data,
        date,
        heure,
        status: 'en cours',
        conducteur: conducteur._id
      });

      const trajetData = {
        ...data,
        date,
        heure,
        status: 'en cours',
        conducteur: conducteur._id // ✅ Ajout du conducteur
      };

      const response = await api.post<Trajet>('/trajets', trajetData);
      console.log('✅ Réponse du serveur:', response.data);
      return response.data;
    } catch (error: any) {
      console.error('💥 Erreur détaillée:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status
      });
      throw new Error(error.response?.data?.message || 'Erreur lors de la création du trajet');
    }
  },

  // Mettre à jour le kilométrage du véhicule
  async updateVehiculeKilometrage(vehiculeId: string, nouveauKilometrage: number): Promise<void> {
    try {
      console.log('🔄 Tentative mise à jour véhicule:', {
        vehiculeId,
        nouveauKilometrage,
        url: `/vehicules/${vehiculeId}`
      });

      const response = await api.put(`/vehicules/${vehiculeId}`, {
        kilometreCompteur: nouveauKilometrage
      });

      console.log('✅ Réponse mise à jour véhicule:', response.data);

      // Vérifier que la mise à jour a bien fonctionné
      if (response.data.kilometreCompteur === nouveauKilometrage) {
        console.log('🎉 Kilométrage véhicule mis à jour avec succès!');
      } else {
        console.warn('⚠️ Kilométrage différent dans la réponse:', response.data.kilometreCompteur);
      }

    } catch (error: any) {
      console.error('💥 Erreur détaillée mise à jour véhicule:', {
        message: error.message,
        status: error.response?.status,
        data: error.response?.data,
        url: error.config?.url
      });
      throw new Error(error.response?.data?.message || 'Erreur lors de la mise à jour du véhicule');
    }
  },

  // Mettre à jour un trajet ET le véhicule
  async updateTrajetAvecVehicule(id: string, data: UpdateTrajetData): Promise<Trajet> {
    try {
      console.log('🚗 Début mise à jour trajet + véhicule');

      // Récupérer le trajet existant
      const trajets = await this.getTrajets();
      const trajetExistant = trajets.find(t => t._id === id);

      if (!trajetExistant) {
        throw new Error('Trajet non trouvé');
      }

      console.log('📋 Trajet existant:', {
        id: trajetExistant._id,
        vehiculeId: trajetExistant.vehicule._id,
        kmDepart: trajetExistant.kmDepart
      });

      // Préparer les données de mise à jour
      const requestData: any = {
        kmArriver: data.kmArriver,
        status: data.status
      };

      // Calculer la distance parcourue
      if (data.kmArriver && data.status === 'terminé') {
        requestData.distanceParcourue = data.kmArriver - trajetExistant.kmDepart;
        console.log('📏 Distance calculée:', requestData.distanceParcourue, 'km');

        // ✅ Mettre à jour le kilométrage du véhicule
        console.log('🚗 Début mise à jour véhicule...');
        await this.updateVehiculeKilometrage(trajetExistant.vehicule._id, data.kmArriver);
        console.log('✅ Véhicule mis à jour, continuation trajet...');
      }

      console.log('🔄 Mise à jour du trajet...');

      // Mettre à jour le trajet
      const response = await api.put<Trajet>(`/trajets/${id}`, requestData);
      console.log('✅ Trajet mis à jour:', response.data);

      return response.data;
    } catch (error: any) {
      console.error('💥 Erreur globale mise à jour:', error);
      throw new Error(error.response?.data?.message || 'Erreur lors de la mise à jour du trajet');
    }
  },

  // Annuler un trajet
  async cancelTrajet(id: string): Promise<void> {
    try {
      await api.delete(`/trajets/${id}`);
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Erreur lors de l\'annulation du trajet');
    }
  }
};