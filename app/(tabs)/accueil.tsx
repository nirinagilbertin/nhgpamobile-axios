import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Platform,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useAuth } from '../../context/auth-context';
import { carburantService } from '../../services/carburantService';
import { trajetService } from '../../services/trajetService';
import { Trajet } from '../../types/trajet';

interface ConducteurStats {
  mesTrajetsEnCours: number;
  mesTrajetsTotal: number;
  mesTrajetsMois: number;
  mesPleinsMois: number;
  mesCoutCarburantMois: number;
  maDistanceMois: number;
  maDistanceTotale: number;
  monVehiculeFavori?: string;
  efficaciteCarburant?: number;
}

export default function AccueilScreen() {
  const [stats, setStats] = useState<ConducteurStats>({
    mesTrajetsEnCours: 0,
    mesTrajetsTotal: 0,
    mesTrajetsMois: 0,
    mesPleinsMois: 0,
    mesCoutCarburantMois: 0,
    maDistanceMois: 0,
    maDistanceTotale: 0,
  });
  const [mesTrajetsRecents, setMesTrajetsRecents] = useState<Trajet[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const router = useRouter();
  const { user, logout } = useAuth();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const loadData = async () => {
    try {
      const [trajets, carburants] = await Promise.all([
        trajetService.getTrajets(),
        carburantService.getCarburants(),
      ]);

      const mesTrajets = trajets.filter(t => t.conducteur._id === user?._id);
      const mesCarburants = carburants.filter(c => c.conducteur._id === user?._id);

      const maintenant = new Date();
      const debutMois = new Date(maintenant.getFullYear(), maintenant.getMonth(), 1);
      
      const mesTrajetsEnCours = mesTrajets.filter(t => t.status === 'en cours').length;
      const mesTrajetsMois = mesTrajets.filter(t => 
        new Date(t.date) >= debutMois
      ).length;
      
      const mesPleinsMois = mesCarburants.filter(c => 
        new Date(c.date) >= debutMois
      ).length;
      
      const mesCoutCarburantMois = mesCarburants
        .filter(c => new Date(c.date) >= debutMois)
        .reduce((sum, c) => sum + c.coutTotal, 0);

      const maDistanceMois = mesTrajets
        .filter(t => t.distanceParcourue && new Date(t.date) >= debutMois)
        .reduce((sum, t) => sum + (t.distanceParcourue || 0), 0);

      const maDistanceTotale = mesTrajets
        .filter(t => t.distanceParcourue)
        .reduce((sum, t) => sum + (t.distanceParcourue || 0), 0);

      const vehiculeCount: { [key: string]: number } = {};
      mesTrajets.forEach(t => {
        const vehiculeId = t.vehicule._id;
        vehiculeCount[vehiculeId] = (vehiculeCount[vehiculeId] || 0) + 1;
      });

      const vehiculeFavoriId = Object.keys(vehiculeCount).reduce((a, b) => 
        vehiculeCount[a] > vehiculeCount[b] ? a : b, ''
      );
      
      const monVehiculeFavori = mesTrajets.find(t => 
        t.vehicule._id === vehiculeFavoriId
      )?.vehicule;

      let efficaciteCarburant = 0;
      if (mesCarburants.length > 0 && maDistanceTotale > 0) {
        const totalLitres = mesCarburants.reduce((sum, c) => sum + c.litre, 0);
        efficaciteCarburant = totalLitres > 0 ? maDistanceTotale / totalLitres : 0;
      }

      setStats({
        mesTrajetsEnCours,
        mesTrajetsTotal: mesTrajets.length,
        mesTrajetsMois,
        mesPleinsMois,
        mesCoutCarburantMois,
        maDistanceMois,
        maDistanceTotale,
        monVehiculeFavori: monVehiculeFavori 
          ? `${monVehiculeFavori.marque} ${monVehiculeFavori.modele}`
          : undefined,
        efficaciteCarburant,
      });

      setMesTrajetsRecents(mesTrajets.slice(0, 3));

    } catch (error: any) {
      console.error('Erreur chargement données:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    if (user) {
      loadData();
    }
  }, [user]);

  const onRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Bonjour';
    if (hour < 18) return 'Bon après-midi';
    return 'Bonsoir';
  };

  const getPerformanceMessage = () => {
    if (!stats.efficaciteCarburant) return null;
    
    if (stats.efficaciteCarburant > 15) {
      return { message: 'Excellente efficacité', color: '#4CAF50' };
    } else if (stats.efficaciteCarburant > 10) {
      return { message: 'Bonne performance', color: '#FFA726' };
    } else {
      return { message: 'Peut être améliorée', color: '#FF6B6B' };
    }
  };

  const handleLogout = async () => {
    if (isLoggingOut) return;

    if(Platform.OS === 'web') {
      if (window.confirm('Êtes-vous sûr de vouloir vous déconnecter ?')) {
        setIsLoggingOut(true);
        try {
          await logout();
        } finally {
          setIsLoggingOut(false);
        }
      }
    } else {
      Alert.alert(
        'Déconnexion',
        'Êtes-vous sûr de vouloir vous déconnecter ?',
        [
          {
            text: 'Annuler',
            style: 'cancel',
          },
          {
            text: 'Déconnexion',
            onPress: async () => {
              setIsLoggingOut(true);
              try {
                await logout();
              } finally {
                setIsLoggingOut(false);
              }
            },
          },
        ]
      );
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#FF6B6B" />
        <Text style={styles.loadingText}>Chargement de vos données...</Text>
      </View>
    );
  }

  const performance = getPerformanceMessage();

  return (
    <ScrollView 
      style={styles.container}
      refreshControl={
        <RefreshControl 
          refreshing={refreshing} 
          onRefresh={onRefresh}
          tintColor="#FF6B6B"
        />
      }
      showsVerticalScrollIndicator={false}
    >
      {/* En-tête */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <Text style={styles.greeting}>
            {getGreeting()}, {user?.prenom}
          </Text>
          <Text style={styles.date}>
            {new Date().toLocaleDateString('fr-FR', { 
              weekday: 'long', 
              year: 'numeric', 
              month: 'long', 
              day: 'numeric' 
            })}
          </Text>
        </View>
        
        <TouchableOpacity 
          style={styles.profileButton}
          // onPress={() => router.push('/profil')}
        >
          <Ionicons name="person-circle" size={40} color="#FF6B6B" />
        </TouchableOpacity>
      </View>

      {/* Carte de bienvenue */}
      <View style={styles.welcomeCard}>
        <Ionicons name="car-sport" size={40} color="#FF6B6B" />
        <View style={styles.welcomeTextContainer}>
          <Text style={styles.welcomeTitle}>Bon retour, {user?.nom}!</Text>
          <Text style={styles.welcomeSubtitle}>
            Vous avez {stats.mesTrajetsEnCours} trajet{stats.mesTrajetsEnCours > 1 ? 's' : ''} en cours
          </Text>
        </View>
      </View>

      {/* Statistiques principales */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Mon activité ce mois</Text>
        <View style={styles.statsGrid}>
          <View style={styles.statCard}>
            <View style={[styles.statIconContainer, { backgroundColor: '#FFF0F0' }]}>
              <Ionicons name="car-outline" size={24} color="#FF6B6B" />
            </View>
            <Text style={styles.statNumber}>{stats.mesTrajetsMois}</Text>
            <Text style={styles.statLabel}>Trajets</Text>
          </View>

          <View style={styles.statCard}>
            <View style={[styles.statIconContainer, { backgroundColor: '#FFF0F0' }]}>
              <Ionicons name="speedometer-outline" size={24} color="#FF6B6B" />
            </View>
            <Text style={styles.statNumber}>{stats.maDistanceMois}</Text>
            <Text style={styles.statLabel}>Kilomètres</Text>
          </View>

          <View style={styles.statCard}>
            <View style={[styles.statIconContainer, { backgroundColor: '#FFF0F0' }]}>
              <Ionicons name="water-outline" size={24} color="#FF6B6B" />
            </View>
            <Text style={styles.statNumber}>{stats.mesPleinsMois}</Text>
            <Text style={styles.statLabel}>Pleins</Text>
          </View>

          <View style={styles.statCard}>
            <View style={[styles.statIconContainer, { backgroundColor: '#FFF0F0' }]}>
              <Ionicons name="cash-outline" size={24} color="#FF6B6B" />
            </View>
            <Text style={styles.statNumber}>
              {stats.mesCoutCarburantMois.toFixed(0)}Ar
            </Text>
            <Text style={styles.statLabel}>Dépenses</Text>
          </View>
        </View>
      </View>

      {/* Actions rapides */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Actions rapides</Text>
        <View style={styles.actionsGrid}>
          <TouchableOpacity 
            style={styles.actionButton}
            onPress={() => router.push('/trajet/creer')}
          >
            <View style={[styles.actionIconContainer, { backgroundColor: '#FF6B6B' }]}>
              <Ionicons name="play-circle-outline" size={28} color="white" />
            </View>
            <Text style={styles.actionText}>Démarrer un trajet</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.actionButton}
            onPress={() => router.push('/plein/ajouter')}
          >
            <View style={[styles.actionIconContainer, { backgroundColor: '#FF6B6B' }]}>
              <Ionicons name="water-outline" size={28} color="white" />
            </View>
            <Text style={styles.actionText}>Enregistrer un plein</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Trajets en cours */}
      {stats.mesTrajetsEnCours > 0 && (
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Trajets en cours</Text>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{stats.mesTrajetsEnCours}</Text>
            </View>
          </View>
          
          {mesTrajetsRecents
            .filter(t => t.status === 'en cours')
            .map((trajet) => (
              <TouchableOpacity 
                key={trajet._id}
                style={styles.listItem}
                // onPress={() => router.push({
                //   pathname: '/trajet/[id]',
                //   params: { id: trajet._id }
                // })}
              >
                <View style={styles.listItemHeader}>
                  <View style={styles.listItemTitleContainer}>
                    <Ionicons name="car-sport-outline" size={20} color="#FF6B6B" />
                    <Text style={styles.listItemTitle}>
                      {trajet.vehicule.marque} {trajet.vehicule.modele}
                    </Text>
                  </View>
                  <View style={styles.statusBadge}>
                    <Text style={styles.statusText}>EN COURS</Text>
                  </View>
                </View>
                <Text style={styles.listItemDetail}>
                  {trajet.motif.join(', ')}
                </Text>
                <Text style={styles.listItemTime}>
                  <Ionicons name="time-outline" size={14} color="#666" /> Départ: {trajet.heure}
                </Text>
              </TouchableOpacity>
            ))}
        </View>
      )}

      {/* Performance carburant */}
      {performance && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Efficacité carburant</Text>
          <View style={styles.performanceCard}>
            <View style={styles.performanceHeader}>
              <Ionicons name="analytics-outline" size={24} color="#FF6B6B" />
              <Text style={styles.performanceTitle}>Consommation moyenne</Text>
            </View>
            <Text style={styles.performanceValue}>
              {stats.efficaciteCarburant?.toFixed(1)} km/L
            </Text>
            <View style={[styles.performanceMessage, { backgroundColor: performance.color + '20' }]}>
              <Text style={[styles.performanceMessageText, { color: performance.color }]}>
                {performance.message}
              </Text>
            </View>
          </View>
        </View>
      )}

      {/* Informations personnelles */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Mon profil</Text>
        <View style={styles.profileCard}>
          <View style={styles.profileRow}>
            <Ionicons name="person-outline" size={20} color="#666" />
            <Text style={styles.profileLabel}>Nom complet</Text>
            <Text style={styles.profileValue}>
              {user?.nom} {user?.prenom}
            </Text>
          </View>
          
          <View style={styles.profileRow}>
            <Ionicons name="id-card-outline" size={20} color="#666" />
            <Text style={styles.profileLabel}>Matricule</Text>
            <Text style={styles.profileValue}>{user?.matricule}</Text>
          </View>
          
          <View style={styles.profileRow}>
            <Ionicons name="stats-chart-outline" size={20} color="#666" />
            <Text style={styles.profileLabel}>Total trajets</Text>
            <Text style={styles.profileValue}>{stats.mesTrajetsTotal}</Text>
          </View>
          
          <View style={styles.profileRow}>
            <Ionicons name="map-outline" size={20} color="#666" />
            <Text style={styles.profileLabel}>Distance totale</Text>
            <Text style={styles.profileValue}>{stats.maDistanceTotale} km</Text>
          </View>
          
          {stats.monVehiculeFavori && (
            <View style={styles.profileRow}>
              <Ionicons name="star-outline" size={20} color="#666" />
              <Text style={styles.profileLabel}>Véhicule favori</Text>
              <Text style={styles.profileValue}>{stats.monVehiculeFavori}</Text>
            </View>
          )}
        </View>
      </View>

      {/* Bouton de déconnexion */}
      <TouchableOpacity
        style={styles.logoutButton}
        onPress={handleLogout}
        disabled={isLoggingOut}
      >
        <Ionicons name="log-out-outline" size={20} color="#FF6B6B" />
        <Text style={styles.logoutButtonText}>
          {isLoggingOut ? "Déconnexion..." : "Déconnexion"}
        </Text>
        {isLoggingOut && <ActivityIndicator size="small" color="#FF6B6B" />}
      </TouchableOpacity>

      <View style={styles.footer}>
        <Text style={styles.footerText}>Version 1.0.0</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  headerContent: {
    flex: 1,
  },
  greeting: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1a1a1a',
    marginBottom: 4,
  },
  date: {
    fontSize: 14,
    color: '#666',
  },
  profileButton: {
    marginLeft: 16,
  },
  welcomeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    margin: 20,
    marginBottom: 10,
    borderRadius: 16,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  welcomeTextContainer: {
    flex: 1,
    marginLeft: 16,
  },
  welcomeTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1a1a1a',
    marginBottom: 4,
  },
  welcomeSubtitle: {
    fontSize: 14,
    color: '#666',
  },
  section: {
    marginHorizontal: 20,
    marginBottom: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  seeAllText: {
    fontSize: 14,
    color: '#FF6B6B',
    fontWeight: '600',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  statCard: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  statIconContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  statNumber: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FF6B6B',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
  },
  actionsGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  actionButton: {
    flex: 1,
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  actionIconContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  actionText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    textAlign: 'center',
  },
  badge: {
    backgroundColor: '#FF6B6B',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  badgeText: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
  },
  listItem: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  listItemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  listItemTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  listItemTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    flex: 1,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusEnCours: {
    backgroundColor: '#FFF0F0',
  },
  statusTermine: {
    backgroundColor: '#F0FFF0',
  },
  statusText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#FF6B6B',
  },
  listItemDetail: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  listItemTime: {
    fontSize: 12,
    color: '#999',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  performanceCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  performanceHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
  },
  performanceTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  performanceValue: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FF6B6B',
    textAlign: 'center',
    marginBottom: 16,
  },
  performanceMessage: {
    padding: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  performanceMessageText: {
    fontSize: 14,
    fontWeight: '600',
  },
  profileCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    gap: 12,
  },
  profileLabel: {
    fontSize: 14,
    color: '#666',
    flex: 1,
  },
  profileValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    flex: 1,
    textAlign: 'right',
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'white',
    marginHorizontal: 20,
    marginBottom: 20,
    padding: 16,
    borderRadius: 12,
    gap: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  logoutButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FF6B6B',
  },
  footer: {
    alignItems: 'center',
    padding: 20,
  },
  footerText: {
    fontSize: 12,
    color: '#999',
  },
});