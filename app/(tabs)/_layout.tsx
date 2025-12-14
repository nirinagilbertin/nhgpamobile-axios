import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

export default function TabLayout() {
  return (
    <Tabs 
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#FF6B6B',   // Couleur de l'icône et texte actif
        tabBarInactiveTintColor: 'gray', // Couleur des icônes inactives
        tabBarStyle: {
          backgroundColor: 'white', // Couleur de fond de la barre
        },
      }}>
      <Tabs.Screen
        name="accueil"
        options={{
          title: 'Accueil',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="home" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="trajet"
        options={{
          title: 'Trajet',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="map" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="plein"
        options={{
          title: 'Plein',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="water" size={size} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}