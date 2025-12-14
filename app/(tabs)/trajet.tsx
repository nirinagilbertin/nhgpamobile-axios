import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { trajetService } from '../../services/trajetService';
import { Trajet } from '../../types/trajet';
import { useAuth } from '../../context/auth-context';

export default function TrajetScreen() {
  const [trajets, setTrajets] = useState<Trajet[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const router = useRouter();
  const { user } = useAuth();

  const loadTrajets = async () => {
    try {
      const data = await trajetService.getTrajets();
      setTrajets(data);
    } catch (error: any) {
      Alert.alert('Erreur', error.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadTrajets();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    loadTrajets();
  };

  const handleTrajetPress = (trajet: Trajet) => {
    if (trajet.status === 'en cours') {
      router.push({
        pathname: '/trajet/finaliser',
        params: { trajetId: trajet._id }
      });
    } else {
      // Voir les détails d'un trajet terminé
      Alert.alert(
        'Trajet Terminé',
        `Distance parcourue: ${trajet.distanceParcourue} km\nVéhicule: ${trajet.vehicule.immatriculation}`
      );
    }
  };

  const renderTrajetItem = ({ item }: { item: Trajet }) => (
    <TouchableOpacity
      style={[
        styles.trajetCard,
        item.status === 'en cours' && styles.trajetEnCours
      ]}
      onPress={() => router.push(`/trajet/detail?id=${item._id}`)}
    >
      <View style={styles.trajetHeader}>
        <Text style={styles.trajetDate}>
          {new Date(item.date).toLocaleDateString('fr-FR')} à {item.heure}
        </Text>
        <View style={[
          styles.statusBadge,
          item.status === 'terminé' ? styles.statusTermine : styles.statusEnCours
        ]}>
          <Text style={styles.statusText}>
            {item.status.toUpperCase()}
          </Text>
        </View>
      </View>

      <Text style={styles.vehiculeText}>
        {item.vehicule.marque} {item.vehicule.modele} - {item.vehicule.immatriculation}
      </Text>

      <Text style={styles.motifText}>
        {item.motif.join(', ')}
      </Text>

      <View style={styles.trajetFooter}>
        <Text style={styles.kilometrageText}>
          {item.kmDepart} km{item.kmArriver ? ` → ${item.kmArriver} km` : ''}
        </Text>
        {item.distanceParcourue && (
          <Text style={styles.distanceText}>
            {item.distanceParcourue} km
          </Text>
        )}
      </View>
    </TouchableOpacity>
  );


  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Chargement des trajets...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Gestion des Trajets</Text>
        <Text style={styles.subtitle}>
          {trajets.filter(t => t.status === 'en cours').length} trajet(s) en cours
        </Text>
      </View>

      <FlatList
        data={trajets}
        renderItem={renderTrajetItem}
        keyExtractor={(item) => item._id}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="car-outline" size={64} color="#ccc" />
            <Text style={styles.emptyText}>Aucun trajet</Text>
            <Text style={styles.emptySubtext}>
              Créez votre premier trajet en appuyant sur le bouton +
            </Text>
          </View>
        }
      />

      {/* Bouton FAB pour créer un trajet */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => router.push('/trajet/creer')}
      >
        <Ionicons name="add" size={28} color="white" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    padding: 20,
    paddingBottom: 10,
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
  listContent: {
    padding: 16,
    paddingBottom: 100,
  },
  trajetCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  trajetEnCours: {
    borderLeftWidth: 4,
    borderLeftColor: '#007AFF',
  },
  trajetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  trajetDate: {
    fontSize: 14,
    color: '#666',
    flex: 1,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusEnCours: {
    backgroundColor: '#e3f2fd',
  },
  statusTermine: {
    backgroundColor: '#e8f5e8',
  },
  statusText: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  vehiculeText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: 4,
  },
  motifText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  trajetFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  kilometrageText: {
    fontSize: 14,
    color: '#007AFF',
    fontWeight: '500',
  },
  distanceText: {
    fontSize: 14,
    color: '#34c759',
    fontWeight: '500',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#999',
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#ccc',
    textAlign: 'center',
    marginTop: 8,
    paddingHorizontal: 40,
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 20,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#4CAF50',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#4CAF50',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
});