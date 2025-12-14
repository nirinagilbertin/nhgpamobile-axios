import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { carburantService } from '../../services/carburantService';
import { Carburant } from '../../types/carburant';

export default function PleinScreen() {
  const [carburants, setCarburants] = useState<Carburant[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const router = useRouter();

  const loadCarburants = async () => {
    try {
      const data = await carburantService.getCarburants();
      setCarburants(data);
    } catch (error: any) {
      Alert.alert('Erreur', error.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadCarburants();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    loadCarburants();
  };

  const handleDeleteCarburant = (carburant: Carburant) => {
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
              loadCarburants(); // Recharger la liste
            } catch (error: any) {
              Alert.alert('Erreur', error.message);
            }
          },
        },
      ]
    );
  };

  const renderCarburantItem = ({ item }: { item: Carburant }) => (
    <TouchableOpacity
      style={styles.carburantCard}
      onPress={() => router.push(`/plein/detail?id=${item._id}`)}
    >
      <View style={styles.carburantHeader}>
        <Text style={styles.carburantDate}>
          {new Date(item.date).toLocaleDateString('fr-FR')}
        </Text>
      </View>

      <Text style={styles.vehiculeText}>
        {item.vehicule.marque} {item.vehicule.modele} - {item.vehicule.immatriculation}
      </Text>

      <View style={styles.detailsRow}>
        <Text style={styles.detailText}>{item.litre} L</Text>
        <Text style={styles.detailText}>{item.coutTotal.toFixed(2)} Ar</Text>
        {/* <Text style={styles.detailText}>{(item.prixLitre || 0).toFixed(2)} Ar/L</Text> */}
      </View>

      <Text style={styles.stationText}>
        {item.station}
      </Text>

      <View style={styles.carburantFooter}>
        <Text style={styles.conducteurText}>
          {item.conducteur.prenom} {item.conducteur.nom}
        </Text>
      </View>
    </TouchableOpacity>
  );


  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Chargement des pleins...</Text>
      </View>
    );
  }

  // Calcul des statistiques
  const totalCout = carburants.reduce((sum, item) => sum + item.coutTotal, 0);
  const totalLitres = carburants.reduce((sum, item) => sum + item.litre, 0);
  const prixMoyen = totalLitres > 0 ? totalCout / totalLitres : 0;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Gestion des Pleins</Text>
        <Text style={styles.subtitle}>
          {carburants.length} plein(s) enregistré(s)
        </Text>
      </View>

      <FlatList
        data={carburants}
        renderItem={renderCarburantItem}
        keyExtractor={(item) => item._id}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="water-outline" size={64} color="#ccc" />
            <Text style={styles.emptyText}>Aucun plein enregistré</Text>
            <Text style={styles.emptySubtext}>
              Ajoutez votre premier plein en appuyant sur le bouton +
            </Text>
          </View>
        }
      />

      {/* Bouton FAB pour ajouter un plein */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => router.push('/plein/ajouter')}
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
    // marginBottom: 16,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#007AFF',
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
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
  carburantCard: {
    backgroundColor: 'white',
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  carburantHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  carburantDate: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  vehiculeText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111',
    marginBottom: 6,
  },
  detailsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  detailText: {
    fontSize: 14,
    color: '#007AFF',
    fontWeight: '500',
  },
  stationText: {
    fontSize: 14,
    color: '#555',
    marginBottom: 8,
  },
  carburantFooter: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
    alignItems: 'center',
  },
  conducteurText: {
    fontSize: 12,
    color: '#888',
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
    color: '#bbb',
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