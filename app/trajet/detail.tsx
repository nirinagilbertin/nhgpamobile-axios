import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { trajetService } from '../../services/trajetService';
import { Trajet } from '../../types/trajet';

export default function DetailsTrajetScreen() {
    const [trajet, setTrajet] = useState<Trajet | null>(null);
    const [loading, setLoading] = useState(true);
    const router = useRouter();
    const { id } = useLocalSearchParams();

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            const trajets = await trajetService.getTrajets();
            const currentTrajet = trajets.find(t => t._id === id);

            if (currentTrajet) {
                setTrajet(currentTrajet);
            } else {
                throw new Error('Trajet non trouvé');
            }
        } catch (error: any) {
            Alert.alert('Erreur', error.message);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#FF6B6B" />
                <Text style={styles.loadingText}>Chargement des détails...</Text>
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

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('fr-FR', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
        });
    };

    const formatTime = (timeString: string) => {
        // Si l'heure est au format HH:mm
        return timeString;
    };

    const getStatusColor = (status: 'en cours' | 'terminé') => {
        return status === 'en cours' ? '#FFA726' : '#4CAF50';
    };

    const getStatusIcon = (status: 'en cours' | 'terminé') => {
        return status === 'en cours' ? 'time-outline' : 'checkmark-circle-outline';
    };

    return (
        <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
            {/* En-tête avec titre et statut */}
            <View style={styles.header}>
                <View style={styles.headerTop}>
                    <TouchableOpacity
                        style={styles.backButtonHeader}
                        onPress={() => router.back()}
                    >
                        <Ionicons name="arrow-back" size={24} color="#FF6B6B" />
                    </TouchableOpacity>
                    <Text style={styles.title}>Détails du Trajet</Text>
                </View>

                {/* Badge de statut */}
                <View style={[
                    styles.statusBadge,
                    { backgroundColor: getStatusColor(trajet.status) }
                ]}>
                    <Ionicons name={getStatusIcon(trajet.status)} size={16} color="white" />
                    <Text style={styles.statusText}>
                        {trajet.status.charAt(0).toUpperCase() + trajet.status.slice(1)}
                    </Text>
                </View>

                <Text style={styles.date}>{formatDate(trajet.date)}</Text>
                <Text style={styles.time}>
                    <Ionicons name="time-outline" size={16} color="#666" /> {formatTime(trajet.heure)}
                </Text>
            </View>

            {/* Informations principales */}
            <View style={styles.mainInfoCard}>
                {/* Kilométrage - Horizontal */}
                <View style={styles.kilometersHorizontalSection}>
                    {/* Départ */}
                    <View style={styles.kilometerHorizontalBox}>
                        <View style={styles.kilometerIconContainer}>
                            <Ionicons name="location-outline" size={24} color="#FF6B6B" />
                        </View>
                        <View style={styles.kilometerHorizontalInfo}>
                            <Text style={styles.kilometerLabel}>Départ</Text>
                            <Text style={styles.kilometerValue}>{trajet.kmDepart} km</Text>
                        </View>
                    </View>

                    {/* Flèche */}
                    <View style={styles.horizontalArrowContainer}>
                        <Ionicons name="arrow-forward" size={24} color="#FF6B6B" />
                    </View>

                    {/* Arrivée */}
                    <View style={styles.kilometerHorizontalBox}>
                        <View style={styles.kilometerIconContainer}>
                            <Ionicons name="location" size={24} color="#FF6B6B" />
                        </View>
                        <View style={styles.kilometerHorizontalInfo}>
                            <Text style={styles.kilometerLabel}>Arrivée</Text>
                            <Text style={styles.kilometerValue}>
                                {trajet.kmArriver ? `${trajet.kmArriver} km` : 'Non renseigné'}
                            </Text>
                        </View>
                    </View>
                </View>
                <View style={styles.separator} />

                {/* Distance parcourue */}
                <View style={styles.distanceSection}>
                    <Ionicons name="speedometer-outline" size={24} color="#FF6B6B" />
                    <View style={styles.distanceInfo}>
                        <Text style={styles.distanceLabel}>Distance parcourue</Text>
                        <Text style={styles.distanceValue}>
                            {trajet.distanceParcourue ? `${trajet.distanceParcourue} km` : 'Non calculée'}
                        </Text>
                    </View>
                </View>
            </View>

            {/* Motif du trajet */}
            {trajet.motif.length > 0 && (
                <View style={styles.detailsCard}>
                    <View style={styles.sectionHeader}>
                        <Ionicons name="document-text-outline" size={24} color="#FF6B6B" />
                        <Text style={styles.sectionTitle}>Motif du trajet</Text>
                    </View>

                    <View style={styles.motifContainer}>
                        {trajet.motif.map((motifItem, index) => (
                            <View key={index} style={styles.motifBadge}>
                                <Ionicons name="checkmark" size={14} color="#FF6B6B" />
                                <Text style={styles.motifText}>{motifItem}</Text>
                            </View>
                        ))}
                    </View>
                </View>
            )}

            {/* Détails du véhicule */}
            <View style={styles.detailsCard}>
                <View style={styles.sectionHeader}>
                    <Ionicons name="car-outline" size={24} color="#FF6B6B" />
                    <Text style={styles.sectionTitle}>Véhicule</Text>
                </View>

                <View style={styles.detailRow}>
                    <Ionicons name="car-sport-outline" size={20} color="#666" />
                    <View style={styles.detailInfo}>
                        <Text style={styles.detailLabel}>Modèle</Text>
                        <Text style={styles.detailValue}>
                            {trajet.vehicule.marque} {trajet.vehicule.modele}
                        </Text>
                    </View>
                </View>

                <View style={styles.detailRow}>
                    <Ionicons name="id-card-outline" size={20} color="#666" />
                    <View style={styles.detailInfo}>
                        <Text style={styles.detailLabel}>Immatriculation</Text>
                        <Text style={styles.detailValue}>{trajet.vehicule.immatriculation}</Text>
                    </View>
                </View>

                <View style={styles.detailRow}>
                    <Ionicons name="flame-outline" size={20} color="#666" />
                    <View style={styles.detailInfo}>
                        <Text style={styles.detailLabel}>Type de carburant</Text>
                        <Text style={styles.detailValue}>{trajet.vehicule.typeCarburant}</Text>
                    </View>
                </View>
            </View>

            {/* Informations du conducteur */}
            <View style={styles.detailsCard}>
                <View style={styles.sectionHeader}>
                    <Ionicons name="person-circle-outline" size={24} color="#FF6B6B" />
                    <Text style={styles.sectionTitle}>Conducteur</Text>
                </View>

                <View style={styles.detailRow}>
                    <Ionicons name="person-outline" size={20} color="#666" />
                    <View style={styles.detailInfo}>
                        <Text style={styles.detailLabel}>Nom complet</Text>
                        <Text style={styles.detailValue}>
                            {trajet.conducteur.nom} {trajet.conducteur.prenom}
                        </Text>
                    </View>
                </View>

                <View style={styles.detailRow}>
                    <Ionicons name="id-card-outline" size={20} color="#666" />
                    <View style={styles.detailInfo}>
                        <Text style={styles.detailLabel}>Matricule</Text>
                        <Text style={styles.detailValue}>{trajet.conducteur.matricule}</Text>
                    </View>
                </View>
            </View>

            {/* Informations de suivi */}
            <View style={styles.detailsCard}>
                <View style={styles.sectionHeader}>
                    <Ionicons name="information-circle-outline" size={24} color="#FF6B6B" />
                    <Text style={styles.sectionTitle}>Informations de suivi</Text>
                </View>

                <View style={styles.detailRow}>
                    <Ionicons name="calendar-outline" size={20} color="#666" />
                    <View style={styles.detailInfo}>
                        <Text style={styles.detailLabel}>Date de création</Text>
                        <Text style={styles.detailValue}>
                            {new Date(trajet.createdAt).toLocaleDateString('fr-FR', {
                                year: 'numeric',
                                month: 'long',
                                day: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit'
                            })}
                        </Text>
                    </View>
                </View>

                <View style={styles.detailRow}>
                    <Ionicons name="refresh-outline" size={20} color="#666" />
                    <View style={styles.detailInfo}>
                        <Text style={styles.detailLabel}>Dernière mise à jour</Text>
                        <Text style={styles.detailValue}>
                            {new Date(trajet.updatedAt).toLocaleDateString('fr-FR', {
                                year: 'numeric',
                                month: 'long',
                                day: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit'
                            })}
                        </Text>
                    </View>
                </View>
            </View>

            {/* Note d'information */}
            <View style={styles.infoNote}>
                <Ionicons name="lock-closed-outline" size={18} color="#666" />
                <Text style={styles.infoNoteText}>
                    Ces informations sont en lecture seule
                </Text>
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
        backgroundColor: 'white',
        padding: 20,
        borderBottomWidth: 1,
        borderBottomColor: '#eee',
    },
    headerTop: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 16,
    },
    backButtonHeader: {
        marginRight: 16,
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#1a1a1a',
        flex: 1,
    },
    statusBadge: {
        flexDirection: 'row',
        alignSelf: 'flex-start',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 20,
        alignItems: 'center',
        gap: 6,
        marginBottom: 12,
    },
    statusText: {
        color: 'white',
        fontSize: 14,
        fontWeight: '600',
    },
    date: {
        fontSize: 16,
        color: '#666',
        marginBottom: 4,
    },
    time: {
        fontSize: 14,
        color: '#666',
    },
    mainInfoCard: {
        backgroundColor: 'white',
        margin: 20,
        borderRadius: 16,
        padding: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 4,
    },
    kilometersSection: {
        marginBottom: 20,
    },
    kilometerRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        marginVertical: 8,
    },
    kilometerInfo: {
        flex: 1,
    },
    //   kilometerLabel: {
    //     fontSize: 14,
    //     color: '#666',
    //     marginBottom: 2,
    //   },
    //   kilometerValue: {
    //     fontSize: 18,
    //     fontWeight: '600',
    //     color: '#333',
    //   },
    arrowSeparator: {
        alignItems: 'center',
        marginVertical: 4,
    },
    separator: {
        height: 1,
        backgroundColor: '#eee',
        marginVertical: 16,
    },
    distanceSection: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    distanceInfo: {
        flex: 1,
    },
    distanceLabel: {
        fontSize: 14,
        color: '#666',
        marginBottom: 2,
    },
    distanceValue: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#FF6B6B',
    },
    detailsCard: {
        backgroundColor: 'white',
        marginHorizontal: 20,
        marginBottom: 16,
        borderRadius: 16,
        padding: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2,
    },
    sectionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 20,
        gap: 12,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: '#333',
    },
    motifContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
    },
    motifBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFF0F0',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 16,
        gap: 6,
    },
    motifText: {
        fontSize: 14,
        color: '#FF6B6B',
        fontWeight: '500',
    },
    detailRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 16,
        gap: 12,
    },
    detailInfo: {
        flex: 1,
    },
    detailLabel: {
        fontSize: 14,
        color: '#666',
        marginBottom: 2,
    },
    detailValue: {
        fontSize: 16,
        color: '#333',
        fontWeight: '500',
    },
    infoNote: {
        flexDirection: 'row',
        alignItems: 'center',
        marginHorizontal: 20,
        marginTop: 10,
        padding: 12,
        backgroundColor: '#FFF0F0',
        borderRadius: 8,
        gap: 8,
    },
    infoNoteText: {
        fontSize: 12,
        color: '#FF6B6B',
        flex: 1,
        fontStyle: 'italic',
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
        backgroundColor: '#FF6B6B',
        borderRadius: 8,
    },
    backButtonText: {
        color: 'white',
        fontWeight: '600',
    },
    //
    kilometersHorizontalSection: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: 'white',
        borderRadius: 16,
        padding: 20,
        marginBottom: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 4,
    },
    kilometerHorizontalBox: {
        flex: 1,
        alignItems: 'center',
    },
    kilometerIconContainer: {
        width: 50,
        height: 50,
        borderRadius: 25,
        backgroundColor: '#FFF0F0',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 8,
    },
    kilometerHorizontalInfo: {
        alignItems: 'center',
    },
    kilometerLabel: {
        fontSize: 14,
        color: '#666',
        marginBottom: 4,
        textAlign: 'center',
    },
    kilometerValue: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#333',
        textAlign: 'center',
    },
    horizontalArrowContainer: {
        paddingHorizontal: 16,
    },

    // Styles optionnels pour la distance parcourue en dessous
    distanceHorizontalSection: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#FFF0F0',
        borderRadius: 16,
        padding: 16,
        marginTop: 8,
    },
    distanceHorizontalLabel: {
        fontSize: 16,
        color: '#666',
        marginRight: 8,
    },
    distanceHorizontalValue: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#FF6B6B',
    },
});