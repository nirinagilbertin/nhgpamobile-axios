import { Ionicons } from '@expo/vector-icons';
import { Picker } from '@react-native-picker/picker';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { carburantService } from '../../services/carburantService';
import { trajetService } from '../../services/trajetService';
import { Carburant } from '../../types/carburant';
import { Vehicule } from '../../types/trajet';

export default function ModifierPleinScreen() {
  const [carburant, setCarburant] = useState<Carburant | null>(null);
  const [vehicules, setVehicules] = useState<Vehicule[]>([]);
  const [selectedVehicule, setSelectedVehicule] = useState('');
  const [date, setDate] = useState('');
  const [litre, setLitre] = useState('');
  const [coutTotal, setCoutTotal] = useState('');
  const [station, setStation] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const router = useRouter();
  const { id } = useLocalSearchParams();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      // Charger les véhicules
      const vehiculesData = await trajetService.getVehicules();
      setVehicules(vehiculesData);

      // Charger le plein à modifier
      const carburants = await carburantService.getCarburants();
      const currentCarburant = carburants.find(c => c._id === id);
      
      if (currentCarburant) {
        setCarburant(currentCarburant);
        setSelectedVehicule(currentCarburant.vehicule._id);
        setDate(currentCarburant.date.split('T')[0]); // Format YYYY-MM-DD
        setLitre(currentCarburant.litre.toString());
        setCoutTotal(currentCarburant.coutTotal.toString());
        setStation(currentCarburant.station);
      } else {
        throw new Error('Plein non trouvé');
      }
    } catch (error: any) {
      Alert.alert('Erreur', error.message);
    } finally {
      setLoading(false);
    }
  };

  const calculerPrixLitre = () => {
    if (litre && coutTotal) {
      const litreNum = parseFloat(litre);
      const coutNum = parseFloat(coutTotal);
      if (litreNum > 0) {
        return (coutNum / litreNum).toFixed(3);
      }
    }
    return '0.000';
  };

  const handleModifierPlein = async () => {
    if (!carburant) return;

    // Validation
    if (!selectedVehicule) {
      Alert.alert('Erreur', 'Veuillez sélectionner un véhicule');
      alert('Veuillez sélectionner un véhicule');
      return;
    }

    if (!date) {
      Alert.alert('Erreur', 'Veuillez saisir une date');
      alert('Veuillez saisir une date');
      return;
    }

    if (!litre || isNaN(Number(litre)) || Number(litre) <= 0) {
      Alert.alert('Erreur', 'Veuillez saisir une quantité valide');
      alert('Veuillez saisir une quantité valide');
      return;
    }

    if (!coutTotal || isNaN(Number(coutTotal)) || Number(coutTotal) <= 0) {
      Alert.alert('Erreur', 'Veuillez saisir un coût total valide');
      alert('Veuillez saisir un coût total valide');
      return;
    }

    if (!station.trim()) {
      Alert.alert('Erreur', 'Veuillez saisir le nom de la station');
      alert('Veuillez saisir le nom de la station');
      return;
    }

    try {
      setSubmitting(true);
      
      await carburantService.updateCarburant(carburant._id, {
        date,
        litre: Number(litre),
        coutTotal: Number(coutTotal),
        station: station.trim(),
        vehicule: selectedVehicule,
      });

      // Alerte et redirection
      const prixLitre = calculerPrixLitre();
      const successMessage = `Plein modifié avec succès!\n${litre}L à ${prixLitre}€/L\nTotal: ${coutTotal}€`;

      if (Platform.OS === 'web') {
        alert(successMessage);
        router.replace('/(tabs)/plein');
      } else {
        Alert.alert(
          'Succès',
          successMessage,
          [
            {
              text: 'OK',
              onPress: () => router.replace('/(tabs)/plein')
            }
          ]
        );
      }
    } catch (error: any) {
      Alert.alert('Erreur', error.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleSupprimerPlein = () => {
    if (!carburant) return;

    Alert.alert(
      'Supprimer le plein',
      `Êtes-vous sûr de vouloir supprimer ce plein de ${carburant.litre}L ?`,
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer',
          style: 'destructive',
          onPress: async () => {
            try {
              await carburantService.deleteCarburant(carburant._id);
              
              if (Platform.OS === 'web') {
                alert('Plein supprimé avec succès');
                router.replace('/(tabs)/plein');
              } else {
                Alert.alert(
                  'Succès',
                  'Plein supprimé avec succès',
                  [
                    {
                      text: 'OK',
                      onPress: () => router.replace('/(tabs)/plein')
                    }
                  ]
                );
              }
            } catch (error: any) {
              Alert.alert('Erreur', error.message);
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
        <Text style={styles.loadingText}>Chargement du plein...</Text>
      </View>
    );
  }

  if (!carburant) {
    return (
      <View style={styles.errorContainer}>
        <Ionicons name="warning-outline" size={64} color="#ff9500" />
        <Text style={styles.errorText}>Plein non trouvé</Text>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Text style={styles.backButtonText}>Retour</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const prixLitre = calculerPrixLitre();

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Text style={styles.title}>Modifier le Plein</Text>
          <Text style={styles.subtitle}>
            {new Date(carburant.date).toLocaleDateString('fr-FR')} - {carburant.litre}L
          </Text>
        </View>

        <View style={styles.form}>
          {/* Sélection du véhicule */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Véhicule *</Text>
            <View style={styles.pickerContainer}>
              <Picker
                selectedValue={selectedVehicule}
                onValueChange={setSelectedVehicule}
                style={styles.picker}
              >
                {vehicules.map((vehicule) => (
                  <Picker.Item
                    key={vehicule._id}
                    label={`${vehicule.marque} ${vehicule.modele} - ${vehicule.immatriculation} (${vehicule.typeCarburant})`}
                    value={vehicule._id}
                  />
                ))}
              </Picker>
            </View>
          </View>

          {/* Date */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Date *</Text>
            <TextInput
              style={styles.input}
              value={date}
              onChangeText={setDate}
              placeholder="YYYY-MM-DD"
            />
            <Text style={styles.helperText}>
              Format: AAAA-MM-JJ
            </Text>
          </View>

          {/* Quantité et coût */}
          <View style={styles.row}>
            <View style={[styles.inputGroup, styles.flex1]}>
              <Text style={styles.label}>Quantité (L) *</Text>
              <TextInput
                style={styles.input}
                value={litre}
                onChangeText={setLitre}
                placeholder="0.00"
                keyboardType="decimal-pad"
              />
            </View>

            <View style={[styles.inputGroup, styles.flex1]}>
              <Text style={styles.label}>Coût total (Ar) *</Text>
              <TextInput
                style={styles.input}
                value={coutTotal}
                onChangeText={setCoutTotal}
                placeholder="0.00"
                keyboardType="decimal-pad"
              />
            </View>
          </View>

          {/* Prix au litre calculé */}
          {(litre || coutTotal) && (
            <View style={styles.calculationBox}>
              <Text style={styles.calculationTitle}>Calcul automatique</Text>
              <Text style={styles.calculationText}>
                Prix au litre: <Text style={styles.calculationValue}>{prixLitre}Ar/L</Text>
              </Text>
              {litre && coutTotal && (
                <Text style={styles.calculationNote}>
                  {litre}L × {prixLitre}Ar/L = {coutTotal}Ar
                </Text>
              )}
            </View>
          )}

          {/* Station */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Station *</Text>
            <TextInput
              style={styles.input}
              value={station}
              onChangeText={setStation}
              placeholder="Nom de la station service"
            />
          </View>

          {/* Informations originales */}
          <View style={styles.originalInfoBox}>
            <Text style={styles.originalInfoTitle}>Informations originales</Text>
            <Text style={styles.originalInfoText}>
              📅 Date: {new Date(carburant.date).toLocaleDateString('fr-FR')}
            </Text>
            <Text style={styles.originalInfoText}>
              ⛽ Quantité: {carburant.litre}L
            </Text>
            <Text style={styles.originalInfoText}>
              💰 Coût: {carburant.coutTotal.toFixed(2)}€
            </Text>
            <Text style={styles.originalInfoText}>
              📊 Prix/L: {carburant.prixLitre.toFixed(3)}€/L
            </Text>
            <Text style={styles.originalInfoText}>
              🏪 Station: {carburant.station}
            </Text>
          </View>
        </View>

        {/* Boutons d'action */}
        <View style={styles.actions}>
          <TouchableOpacity
            style={styles.deleteButton}
            onPress={handleSupprimerPlein}
            disabled={submitting}
          >
            <Ionicons name="trash-outline" size={20} color="white" />
            <Text style={styles.deleteButtonText}>Supprimer</Text>
          </TouchableOpacity>

          <View style={styles.actionRow}>
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={() => router.replace('/(tabs)/plein')}
              disabled={submitting}
            >
              <Text style={styles.cancelButtonText}>Annuler</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={[styles.updateButton, submitting && styles.updateButtonDisabled]}
              onPress={handleModifierPlein}
              disabled={submitting}
            >
              {submitting ? (
                <ActivityIndicator color="white" />
              ) : (
                <>
                  <Ionicons name="save-outline" size={20} color="white" />
                  <Text style={styles.updateButtonText}>Modifier</Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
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
  form: {
    padding: 20,
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: 8,
  },
  pickerContainer: {
    backgroundColor: 'white',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#ddd',
    overflow: 'hidden',
  },
  picker: {
    height: 50,
  },
  input: {
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#ddd',
    fontSize: 16,
  },
  helperText: {
    fontSize: 12,
    color: '#666',
    marginTop: 6,
    fontStyle: 'italic',
  },
  row: {
    flexDirection: 'row',
    gap: 12,
  },
  flex1: {
    flex: 1,
  },
  calculationBox: {
    backgroundColor: '#f0f9ff',
    padding: 16,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#007AFF',
    marginBottom: 20,
  },
  calculationTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#007AFF',
    marginBottom: 8,
  },
  calculationText: {
    fontSize: 14,
    color: '#007AFF',
  },
  calculationValue: {
    fontWeight: 'bold',
  },
  calculationNote: {
    fontSize: 12,
    color: '#007AFF',
    marginTop: 4,
    fontStyle: 'italic',
  },
  originalInfoBox: {
    backgroundColor: '#fff3cd',
    padding: 16,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#ffc107',
  },
  originalInfoTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#856404',
    marginBottom: 8,
  },
  originalInfoText: {
    fontSize: 14,
    color: '#856404',
    marginBottom: 4,
  },
  actions: {
    padding: 20,
    gap: 12,
  },
  deleteButton: {
    flexDirection: 'row',
    backgroundColor: '#ff3b30',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  deleteButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: 'white',
  },
  actionRow: {
    flexDirection: 'row',
    gap: 12,
  },
  cancelButton: {
    flex: 1,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#ddd',
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666',
  },
  updateButton: {
    flex: 2,
    flexDirection: 'row',
    backgroundColor: '#007AFF',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  updateButtonDisabled: {
    backgroundColor: '#ccc',
  },
  updateButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: 'white',
  },
});