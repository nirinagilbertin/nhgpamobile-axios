import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  ScrollView,
  Platform,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { trajetService } from '../../services/trajetService';
import { Trajet } from '../../types/trajet';

export default function FinaliserTrajetScreen() {
  const [trajet, setTrajet] = useState<Trajet | null>(null);
  const [kmArriver, setKmArriver] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const router = useRouter();
  const { trajetId } = useLocalSearchParams();

  useEffect(() => {
    loadTrajet();
  }, []);

  const loadTrajet = async () => {
    try {
      const trajets = await trajetService.getTrajets();
      const currentTrajet = trajets.find(t => t._id === trajetId);
      setTrajet(currentTrajet || null);
      
      if (currentTrajet?.vehicule?.kilometreCompteur) {
        setKmArriver(currentTrajet.vehicule.kilometreCompteur.toString());
      }
    } catch (error: any) {
      Alert.alert('Erreur', error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleTerminerTrajet = async () => {
    if (!trajet) return;

    if (!kmArriver || isNaN(Number(kmArriver))) {
      Alert.alert('Erreur', 'Veuillez saisir un kilométrage d\'arrivée valide');
      alert('Veuillez saisir un kilométrage d\'arrivée valide');
      return;
    }

    const kmArriverNum = Number(kmArriver);
    if (kmArriverNum <= trajet.kmDepart) {
      Alert.alert('Erreur', 'Le kilométrage d\'arrivée doit être supérieur au kilométrage de départ');
      alert('Le kilométrage d\'arrivée doit être supérieur au kilométrage de départ');
      return;
    }

    try {
      setSubmitting(true);

      // ✅ Utiliser la nouvelle méthode qui met à jour le trajet ET le véhicule
      await trajetService.updateTrajetAvecVehicule(trajet._id, {
        kmArriver: kmArriverNum,
        status: 'terminé' as const
      });

      // Message de succès avec info sur la mise à jour
      const successMessage = `Trajet terminé avec succès!\nNouveau kilométrage véhicule: ${kmArriverNum} km`;

      if (Platform.OS === 'web') {
        alert(successMessage);
        router.replace('/(tabs)/trajet');
      } else {
        Alert.alert(
          'Succès',
          successMessage,
          [
            {
              text: 'OK',
              onPress: () => router.replace('/(tabs)/trajet')
            }
          ]
        );
      }
    } catch (error: any) {
      console.error('💥 Erreur finalisation:', error);
      Alert.alert('Erreur', error.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleAnnulerTrajet = () => {
    if (!trajet) return;

    Alert.alert(
      'Annuler le trajet',
      'Êtes-vous sûr de vouloir annuler ce trajet ? Cette action est irréversible.',
      [
        { text: 'Non', style: 'cancel' },
        {
          text: 'Oui, annuler',
          style: 'destructive',
          onPress: async () => {
            try {
              setSubmitting(true);
              await trajetService.cancelTrajet(trajet._id);
              Alert.alert(
                'Succès',
                'Trajet annulé',
                [{ text: 'OK', onPress: () => router.back() }]
              );
            } catch (error: any) {
              Alert.alert('Erreur', error.message);
            } finally {
              setSubmitting(false);
            }
          },
        },
      ]
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Chargement du trajet...</Text>
      </View>
    );
  }

  if (!trajet) {
    return (
      <View style={styles.errorContainer}>
        <Ionicons name="warning-outline" size={64} color="#ff9500" />
        <Text style={styles.errorText}>Trajet non trouvé</Text>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Text style={styles.backButtonText}>Retour</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const distanceParcourue = kmArriver ? Number(kmArriver) - trajet.kmDepart : 0;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
      <View style={styles.header}>
        <Text style={styles.title}>Finaliser le Trajet</Text>
        <Text style={styles.subtitle}>Terminez ou annulez le trajet en cours</Text>
      </View>

      {/* Informations du trajet */}
      <View style={styles.trajetInfo}>
        <Text style={styles.sectionTitle}>Informations du trajet</Text>
        
        <View style={styles.infoRow}>
          <Ionicons name="calendar-outline" size={20} color="#666" />
          <Text style={styles.infoText}>
            {new Date(trajet.date).toLocaleDateString('fr-FR')} à {trajet.heure}
          </Text>
        </View>

        <View style={styles.infoRow}>
          <Ionicons name="car-outline" size={20} color="#666" />
          <Text style={styles.infoText}>
            {trajet.vehicule.marque} {trajet.vehicule.modele} - {trajet.vehicule.immatriculation}
          </Text>
        </View>

        <View style={styles.infoRow}>
          <Ionicons name="location-outline" size={20} color="#666" />
          <Text style={styles.infoText}>
            {trajet.motif.join(', ')}
          </Text>
        </View>

        <View style={styles.infoRow}>
          <Ionicons name="speedometer-outline" size={20} color="#666" />
          <Text style={styles.infoText}>
            Départ: {trajet.kmDepart} km
          </Text>
        </View>
      </View>

      {/* Kilométrage d'arrivée */}
      <View style={styles.inputGroup}>
        <Text style={styles.label}>Kilométrage d'arrivée *</Text>
        <TextInput
          style={styles.input}
          value={kmArriver}
          onChangeText={setKmArriver}
          placeholder="Saisir le kilométrage d'arrivée"
          keyboardType="numeric"
          editable={!submitting}
        />
        <TouchableOpacity
          style={styles.kilometrageButton}
          onPress={() => setKmArriver(trajet.vehicule.kilometreCompteur.toString())}
          disabled={submitting}
        >
          <Ionicons name="refresh" size={16} color="#007AFF" />
          <Text style={styles.kilometrageButtonText}>Kilométrage actuel du véhicule</Text>
        </TouchableOpacity>
        
        {kmArriver && !isNaN(Number(kmArriver)) && (
          <View style={styles.distancePreview}>
            <Text style={styles.distanceText}>
              Distance parcourue: {distanceParcourue} km
            </Text>
          </View>
        )}
      </View>

      {/* Résumé */}
      {kmArriver && !isNaN(Number(kmArriver)) && (
        <View style={styles.resumeBox}>
          <Text style={styles.resumeTitle}>Résumé du trajet</Text>
          <View style={styles.resumeRow}>
            <Text style={styles.resumeLabel}>Départ:</Text>
            <Text style={styles.resumeValue}>{trajet.kmDepart} km</Text>
          </View>
          <View style={styles.resumeRow}>
            <Text style={styles.resumeLabel}>Arrivée:</Text>
            <Text style={styles.resumeValue}>{kmArriver} km</Text>
          </View>
          <View style={styles.resumeRow}>
            <Text style={styles.resumeLabel}>Distance:</Text>
            <Text style={[styles.resumeValue, styles.distanceHighlight]}>
              {distanceParcourue} km
            </Text>
          </View>
        </View>
      )}

      {/* Boutons d'action */}
      <View style={styles.actions}>
        <TouchableOpacity
          style={[styles.cancelTrajetButton, submitting && styles.buttonDisabled]}
          onPress={handleAnnulerTrajet}
          disabled={submitting}
        >
          <Ionicons name="close-circle" size={20} color="white" />
          <Text style={styles.cancelTrajetButtonText}>Annuler le trajet</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.terminerButton, submitting && styles.buttonDisabled]}
          onPress={handleTerminerTrajet}
          disabled={submitting || !kmArriver}
        >
          {submitting ? (
            <ActivityIndicator color="white" />
          ) : (
            <>
              <Ionicons name="checkmark-circle" size={20} color="white" />
              <Text style={styles.terminerButtonText}>Terminer le trajet</Text>
            </>
          )}
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 30,
  },
  header: {
    padding: 20,
    backgroundColor: 'white',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1a1a1a',
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    marginTop: 4,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#666',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    fontSize: 18,
    color: '#666',
    marginTop: 16,
    textAlign: 'center',
  },
  backButton: {
    marginTop: 20,
    paddingHorizontal: 24,
    paddingVertical: 12,
    backgroundColor: '#007AFF',
    borderRadius: 8,
  },
  backButtonText: {
    color: 'white',
    fontWeight: '600',
  },
  trajetInfo: {
    backgroundColor: 'white',
    margin: 20,
    padding: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1a1a1a',
    marginBottom: 12,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  infoText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 8,
    flex: 1,
  },
  inputGroup: {
    backgroundColor: 'white',
    margin: 20,
    marginTop: 0,
    padding: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#f8f9fa',
    padding: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    fontSize: 16,
    marginBottom: 8,
  },
  kilometrageButton: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    padding: 8,
  },
  kilometrageButtonText: {
    fontSize: 14,
    color: '#007AFF',
    marginLeft: 6,
    fontWeight: '500',
  },
  distancePreview: {
    marginTop: 12,
    padding: 12,
    backgroundColor: '#e8f5e8',
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#34c759',
  },
  distanceText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2d8515',
  },
  resumeBox: {
    backgroundColor: 'white',
    margin: 20,
    padding: 16,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#007AFF',
  },
  resumeTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#007AFF',
    marginBottom: 12,
  },
  resumeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  resumeLabel: {
    fontSize: 14,
    color: '#666',
  },
  resumeValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1a1a1a',
  },
  distanceHighlight: {
    color: '#34c759',
    fontSize: 16,
  },
  actions: {
    padding: 20,
    gap: 12,
  },
  cancelTrajetButton: {
    flexDirection: 'row',
    backgroundColor: '#ff3b30',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  cancelTrajetButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: 'white',
  },
  terminerButton: {
    flexDirection: 'row',
    backgroundColor: '#34c759',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  terminerButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: 'white',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
});