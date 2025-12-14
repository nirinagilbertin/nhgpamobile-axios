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
import { trajetService } from '../../services/trajetService';
import { Vehicule } from '../../types/trajet';
import { useAuth } from '../../context/auth-context';

export default function CreerTrajetScreen() {
  const [vehicules, setVehicules] = useState<Vehicule[]>([]);
  const [selectedVehicule, setSelectedVehicule] = useState('');
  const [motifs, setMotifs] = useState<string[]>(['']);
  const [kmDepart, setKmDepart] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const router = useRouter();
  const { user } = useAuth();

  useEffect(() => {
    loadVehicules();
  }, []);

  const loadVehicules = async () => {
    try {
      const data = await trajetService.getVehicules();
      setVehicules(data);
      if (data.length > 0) {
        setSelectedVehicule(data[0]._id);
        setKmDepart(data[0].kilometreCompteur.toString());
      }
    } catch (error: any) {
      Alert.alert('Erreur', error.message);
    } finally {
      setLoading(false);
    }
  };

  const getCurrentKilometrage = () => {
    const vehicule = vehicules.find(v => v._id === selectedVehicule);
    return vehicule ? vehicule.kilometreCompteur.toString() : '';
  };

  const addMotif = () => {
    setMotifs([...motifs, '']);
  };

  const updateMotif = (index: number, value: string) => {
    const newMotifs = [...motifs];
    newMotifs[index] = value;
    setMotifs(newMotifs);
  };

  const removeMotif = (index: number) => {
    if (motifs.length > 1) {
      const newMotifs = motifs.filter((_, i) => i !== index);
      setMotifs(newMotifs);
    }
  };

  const handleCreateTrajet = async () => {
    // Validation
    const filteredMotifs = motifs.filter(motif => motif.trim() !== '');
    if (filteredMotifs.length === 0) {
      Alert.alert('Erreur', 'Veuillez saisir au moins un motif');
      alert('Veuillez saisir au moins un motif');
      return;
    }

    if (!selectedVehicule) {
      Alert.alert('Erreur', 'Veuillez sélectionner un véhicule');
      alert('Veuillez sélectionner un véhicule');
      return;
    }

    if (!kmDepart || isNaN(Number(kmDepart))) {
      Alert.alert('Erreur', 'Veuillez saisir un kilométrage de départ valide');
      alert('Veuillez saisir un kilométrage de départ valide');
      return;
    }

    try {
      setSubmitting(true);
      await trajetService.createTrajet({
        motif: filteredMotifs,
        vehicule: selectedVehicule,
        kmDepart: Number(kmDepart),
      });

      // ✅ Gestion différente selon la plateforme
      if (Platform.OS === 'web') {
        // Sur le web : alerte navigateur + redirection
        alert('Trajet créé avec succès');
        router.replace('/(tabs)/trajet');
      } else {
        // Sur mobile : Alert.alert natif
        Alert.alert(
          'Succès',
          'Trajet créé avec succès',
          [
            {
              text: 'OK',
              onPress: () => router.replace('/(tabs)/trajet')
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

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Text style={styles.title}>Nouveau Trajet</Text>
          <Text style={styles.subtitle}>Créez un nouveau trajet</Text>
        </View>

        <View style={styles.form}>
          {/* Sélection du véhicule */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Véhicule *</Text>
            <View style={styles.pickerContainer}>
              <Picker
                selectedValue={selectedVehicule}
                onValueChange={(value) => {
                  setSelectedVehicule(value);
                  setKmDepart(getCurrentKilometrage());
                }}
                style={styles.picker}
              >
                {vehicules.map((vehicule) => (
                  <Picker.Item
                    key={vehicule._id}
                    label={`${vehicule.marque} ${vehicule.modele} - ${vehicule.immatriculation}`}
                    value={vehicule._id}
                  />
                ))}
              </Picker>
            </View>
          </View>

          {/* Kilométrage de départ */}
          <View style={styles.inputGroup}>
            <View style={styles.kmHeader}>
              <Text style={styles.label}>Kilométrage de départ *</Text>
              <TouchableOpacity
                style={styles.kilometrageButton}
                onPress={() => setKmDepart(getCurrentKilometrage())}
              >
                <Ionicons name="refresh" size={16} color="#007AFF" />
                <Text style={styles.kilometrageButtonText}>Kilométrage actuel</Text>
              </TouchableOpacity>
            </View>
            <TextInput
              style={styles.input}
              value={kmDepart}
              onChangeText={setKmDepart}
              placeholder="Saisir le kilométrage"
              keyboardType="numeric"
            />
            <Text style={styles.helperText}>
              Kilométrage actuel du véhicule: {getCurrentKilometrage()} km
            </Text>
          </View>

          {/* Motifs */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Motif(s) du trajet *</Text>
            {motifs.map((motif, index) => (
              <View key={index} style={styles.motifRow}>
                <TextInput
                  style={[styles.input, styles.motifInput]}
                  value={motif}
                  onChangeText={(value) => updateMotif(index, value)}
                  placeholder={`Motif ${index + 1}`}
                />
                {motifs.length > 1 && (
                  <TouchableOpacity
                    style={styles.removeButton}
                    onPress={() => removeMotif(index)}
                  >
                    <Ionicons name="close-circle" size={24} color="#ff3b30" />
                  </TouchableOpacity>
                )}
              </View>
            ))}
            <TouchableOpacity style={styles.addButton} onPress={addMotif}>
              <Ionicons name="add-circle-outline" size={20} color="#007AFF" />
              <Text style={styles.addButtonText}>Ajouter un motif</Text>
            </TouchableOpacity>
          </View>

          {/* Informations automatiques */}
          <View style={styles.infoBox}>
            <Text style={styles.infoTitle}>Informations automatiques</Text>
            <Text style={styles.infoText}>
              📅 Date: {new Date().toLocaleDateString('fr-FR')}
            </Text>
            <Text style={styles.infoText}>
              ⏰ Heure: {new Date().toLocaleTimeString('fr-FR', { 
                hour: '2-digit', 
                minute: '2-digit' 
              })}
            </Text>
            <Text style={styles.infoText}>
              👤 Conducteur: {user?.prenom} {user?.nom}
            </Text>
          </View>
        </View>

        {/* Boutons d'action */}
        <View style={styles.actions}>
          <TouchableOpacity
            style={styles.cancelButton}
            onPress={() => router.back()}
            disabled={submitting}
          >
            <Text style={styles.cancelButtonText}>Annuler</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[styles.createButton, submitting && styles.createButtonDisabled]}
            onPress={handleCreateTrajet}
            disabled={submitting}
          >
            {submitting ? (
              <ActivityIndicator color="white" />
            ) : (
              <>
                <Ionicons name="play" size={20} color="white" />
                <Text style={styles.createButtonText}>Démarrer le trajet</Text>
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
    marginBottom: 24,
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
  kmHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  kilometrageButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 6,
  },
  kilometrageButtonText: {
    fontSize: 12,
    color: '#007AFF',
    marginLeft: 4,
    fontWeight: '500',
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
  motifRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  motifInput: {
    flex: 1,
    marginRight: 8,
  },
  removeButton: {
    padding: 4,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    alignSelf: 'flex-start',
  },
  addButtonText: {
    color: '#007AFF',
    fontWeight: '500',
    marginLeft: 6,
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