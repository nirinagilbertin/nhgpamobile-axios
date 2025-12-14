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
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Picker } from '@react-native-picker/picker';
import { Ionicons } from '@expo/vector-icons';
import { carburantService } from '../../services/carburantService';
import { trajetService } from '../../services/trajetService';
import { Vehicule } from '../../types/trajet';
import { useAuth } from '../../context/auth-context';

export default function AjouterPleinScreen() {
  const [vehicules, setVehicules] = useState<Vehicule[]>([]);
  const [selectedVehicule, setSelectedVehicule] = useState('');
  const [date, setDate] = useState('');
  const [litre, setLitre] = useState('');
  const [coutTotal, setCoutTotal] = useState('');
  const [station, setStation] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const router = useRouter();
  const { user } = useAuth();

  useEffect(() => {
    loadVehicules();
    // Date du jour par défaut
    setDate(new Date().toISOString().split('T')[0]);
  }, []);

  const loadVehicules = async () => {
    try {
      const data = await trajetService.getVehicules();
      setVehicules(data);
      if (data.length > 0) {
        setSelectedVehicule(data[0]._id);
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

  const handleAjouterPlein = async () => {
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
      
      await carburantService.createCarburant({
        date,
        litre: Number(litre),
        coutTotal: Number(coutTotal),
        station: station.trim(),
        vehicule: selectedVehicule,
      });

      // Alerte et redirection
      const prixLitre = calculerPrixLitre();
      const successMessage = `Plein ajouté avec succès!\n${litre}L à ${prixLitre}Ar/L\nTotal: ${coutTotal}Ar`;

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

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Chargement des véhicules...</Text>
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
          <Text style={styles.title}>Nouveau Plein</Text>
          <Text style={styles.subtitle}>Enregistrez un nouveau plein d'essence</Text>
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

          {/* Informations automatiques */}
          <View style={styles.infoBox}>
            <Text style={styles.infoTitle}>Informations automatiques</Text>
            <Text style={styles.infoText}>
              👤 Conducteur: {user?.prenom} {user?.nom}
            </Text>
            <Text style={styles.infoText}>
              ⛽ Prix/L calculé automatiquement
            </Text>
          </View>
        </View>

        {/* Boutons d'action */}
        <View style={styles.actions}>
          <TouchableOpacity
            style={styles.cancelButton}
            onPress={() => router.replace('/(tabs)/plein')}
            disabled={submitting}
          >
            <Text style={styles.cancelButtonText}>Annuler</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[styles.createButton, submitting && styles.createButtonDisabled]}
            onPress={handleAjouterPlein}
            disabled={submitting}
          >
            {submitting ? (
              <ActivityIndicator color="white" />
            ) : (
              <>
                <Ionicons name="add-circle" size={20} color="white" />
                <Text style={styles.createButtonText}>Ajouter le plein</Text>
              </>
            )}
          </TouchableOpacity>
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
  infoBox: {
    backgroundColor: '#e9f7fe',
    padding: 16,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#007AFF',
  },
  infoTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#007AFF',
    marginBottom: 8,
  },
  infoText: {
    fontSize: 14,
    color: '#007AFF',
    marginBottom: 4,
  },
  actions: {
    flexDirection: 'row',
    padding: 20,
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
  createButton: {
    flex: 2,
    flexDirection: 'row',
    backgroundColor: '#007AFF',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  createButtonDisabled: {
    backgroundColor: '#ccc',
  },
  createButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: 'white',
  },
});