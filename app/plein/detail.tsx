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
import { carburantService } from '../../services/carburantService';
import { trajetService } from '../../services/trajetService';
import { Carburant } from '../../types/carburant';
import { Vehicule } from '../../types/trajet';

export default function DetailsPleinScreen() {
    const [carburant, setCarburant] = useState<Carburant | null>(null);
    const [vehicule, setVehicule] = useState<Vehicule | null>(null);
    const [loading, setLoading] = useState(true);
    const router = useRouter();
    const { id } = useLocalSearchParams();

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            // Charger le plein
            const carburants = await carburantService.getCarburants();
            const currentCarburant = carburants.find(c => c._id === id);

            if (currentCarburant) {
                setCarburant(currentCarburant);

                // Charger les détails du véhicule
                const vehiculesData = await trajetService.getVehicules();
                const currentVehicule = vehiculesData.find(v => v._id === currentCarburant.vehicule._id);
                setVehicule(currentVehicule || null);
            } else {
                throw new Error('Plein non trouvé');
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
                <ActivityIndicator size="large" color="#007AFF" />
                <Text style={styles.loadingText}>Chargement des détails...</Text>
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

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('fr-FR', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
        });
    };

    return (
        <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
            {/* En-tête avec titre et date */}
            <View style={styles.header}>
                <View style={styles.headerTop}>
                    <TouchableOpacity
                        style={styles.backButtonHeader}
                        onPress={() => router.back()}
                    >
                        <Ionicons name="arrow-back" size={24} color="#007AFF" />
                    </TouchableOpacity>
                    <Text style={styles.title}>Détails du Plein</Text>
                </View>

                <Text style={styles.date}>{formatDate(carburant.date)}</Text>
                {/* Informations du conducteur */}
                <View style={styles.driverInfo}>
                    <View style={styles.driverHeader}>
                        <Ionicons name="person-circle-outline" size={20} color="#007AFF" />
                        <Text style={styles.driverTitle}>Conducteur</Text>
                    </View>
                    <View style={styles.driverDetails}>
                        <Text style={styles.driverName}>
                            {carburant.conducteur?.nom} {carburant.conducteur?.prenom}
                        </Text>
                        <Text style={styles.driverMatricule}>
                            Matricule: {carburant.conducteur?.matricule}
                        </Text>
                    </View>
                </View>

                <View style={styles.stationBadge}>
                    <Ionicons name="business-outline" size={16} color="white" />
                    <Text style={styles.stationText}>{carburant.station}</Text>
                </View>
            </View>

            {/* Informations principales */}
            <View style={styles.mainInfoCard}>
                <View style={styles.quantitySection}>
                    <Ionicons name="water-outline" size={40} color="#007AFF" />
                    <View style={styles.quantityInfo}>
                        <Text style={styles.quantity}>{carburant.litre.toFixed(2)}</Text>
                        <Text style={styles.unit}>Litres</Text>
                    </View>
                </View>

                <View style={styles.separator} />

                <View style={styles.priceSection}>
                    <View style={styles.priceRow}>
                        <Text style={styles.priceLabel}>Prix total</Text>
                        <Text style={styles.totalPrice}>{carburant.coutTotal.toFixed(2)}Ar</Text>
                    </View>
                    <View style={styles.priceRow}>
                        <Text style={styles.priceLabel}>Prix au litre</Text>
                        <Text style={styles.literPrice}>{carburant.prixLitre.toFixed(3)}Ar/L</Text>
                    </View>
                </View>
            </View>

            {/* Détails du véhicule */}
            {vehicule && (
                <View style={styles.detailsCard}>
                    <View style={styles.sectionHeader}>
                        <Ionicons name="car-outline" size={24} color="#007AFF" />
                        <Text style={styles.sectionTitle}>Véhicule</Text>
                    </View>

                    <View style={styles.detailRow}>
                        <Ionicons name="car-sport-outline" size={20} color="#666" />
                        <View style={styles.detailInfo}>
                            <Text style={styles.detailLabel}>Modèle</Text>
                            <Text style={styles.detailValue}>{vehicule.marque} {vehicule.modele}</Text>
                        </View>
                    </View>

                    <View style={styles.detailRow}>
                        <Ionicons name="id-card-outline" size={20} color="#666" />
                        <View style={styles.detailInfo}>
                            <Text style={styles.detailLabel}>Immatriculation</Text>
                            <Text style={styles.detailValue}>{vehicule.immatriculation}</Text>
                        </View>
                    </View>

                    <View style={styles.detailRow}>
                        <Ionicons name="flame-outline" size={20} color="#666" />
                        <View style={styles.detailInfo}>
                            <Text style={styles.detailLabel}>Type de carburant</Text>
                            <Text style={styles.detailValue}>{vehicule.typeCarburant}</Text>
                        </View>
                    </View>
                </View>
            )}

            {/* Informations complémentaires */}
            <View style={styles.detailsCard}>
                <View style={styles.sectionHeader}>
                    <Ionicons name="information-circle-outline" size={24} color="#007AFF" />
                    <Text style={styles.sectionTitle}>Informations supplémentaires</Text>
                </View>

                <View style={styles.detailRow}>
                    <Ionicons name="calendar-outline" size={20} color="#666" />
                    <View style={styles.detailInfo}>
                        <Text style={styles.detailLabel}>Date de création</Text>
                        <Text style={styles.detailValue}>
                            {new Date(carburant.createdAt || carburant.date).toLocaleDateString('fr-FR', {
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
                    <Ionicons name="calculator-outline" size={20} color="#666" />
                    <View style={styles.detailInfo}>
                        <Text style={styles.detailLabel}>Calcul détaillé</Text>
                        <Text style={styles.detailValue}>
                            {carburant.litre}L × {carburant.prixLitre.toFixed(3)}Ar/L = {carburant.coutTotal.toFixed(2)}Ar
                        </Text>
                    </View>
                </View>

                {carburant.updatedAt && carburant.updatedAt !== carburant.createdAt && (
                    <View style={styles.detailRow}>
                        <Ionicons name="time-outline" size={20} color="#666" />
                        <View style={styles.detailInfo}>
                            <Text style={styles.detailLabel}>Dernière mise à jour</Text>
                            <Text style={styles.detailValue}>
                                {new Date(carburant.updatedAt).toLocaleDateString('fr-FR', {
                                    year: 'numeric',
                                    month: 'long',
                                    day: 'numeric',
                                    hour: '2-digit',
                                    minute: '2-digit'
                                })}
                            </Text>
                        </View>
                    </View>
                )}
            </View>

            {/* Note d'information */}
            <View style={styles.infoNote}>
                <Ionicons name="lock-closed-outline" size={18} color="#666" />
                <Text style={styles.infoNoteText}>
                    Ces informations sont en lecture seule et ne peuvent pas être modifiées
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
        marginBottom: 12,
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
    date: {
        fontSize: 16,
        color: '#666',
        marginBottom: 16,
    },
    driverInfo: {
        backgroundColor: '#f0f9ff',
        borderRadius: 12,
        padding: 16,
        marginTop: 12,
        marginBottom: 16,
        borderLeftWidth: 4,
        borderLeftColor: '#007AFF',
    },
    driverHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 8,
        gap: 8,
    },
    driverTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: '#007AFF',
    },
    driverDetails: {
        paddingLeft: 28, // Pour aligner avec l'icône
    },
    driverName: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 4,
    },
    driverMatricule: {
        fontSize: 14,
        color: '#666',
    },
    stationBadge: {
        flexDirection: 'row',
        backgroundColor: '#007AFF',
        alignSelf: 'flex-start',
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 20,
        alignItems: 'center',
        gap: 6,
    },
    stationText: {
        color: 'white',
        fontSize: 14,
        fontWeight: '600',
    },
    mainInfoCard: {
        backgroundColor: 'white',
        margin: 20,
        borderRadius: 16,
        padding: 24,
        flexDirection: 'row',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 4,
    },
    quantitySection: {
        flex: 1,
        alignItems: 'center',
    },
    quantityInfo: {
        alignItems: 'center',
        marginTop: 8,
    },
    quantity: {
        fontSize: 32,
        fontWeight: 'bold',
        color: '#007AFF',
    },
    unit: {
        fontSize: 14,
        color: '#666',
        marginTop: 2,
    },
    separator: {
        width: 1,
        height: '80%',
        backgroundColor: '#eee',
        marginHorizontal: 24,
    },
    priceSection: {
        flex: 1,
    },
    priceRow: {
        marginBottom: 12,
    },
    priceLabel: {
        fontSize: 14,
        color: '#666',
        marginBottom: 4,
    },
    totalPrice: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#333',
    },
    literPrice: {
        fontSize: 20,
        fontWeight: '600',
        color: '#007AFF',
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
        backgroundColor: '#f0f9ff',
        borderRadius: 8,
        gap: 8,
    },
    infoNoteText: {
        fontSize: 12,
        color: '#007AFF',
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
        backgroundColor: '#007AFF',
        borderRadius: 8,
    },
    backButtonText: {
        color: 'white',
        fontWeight: '600',
    },
});