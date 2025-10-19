import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useState, useEffect } from 'react';
import { Ionicons } from '@expo/vector-icons';
import styles from '../../assets/styles/create.styles'; // Adjust path as needed
import COLORS from '../../constants/colors';
import { useAuthStore } from '../../store/authStore';
import { API_URL } from '../../constants/api';

export default function DashboardScreen() {
  const router = useRouter();
  const { token, user } = useAuthStore();
  const [isLoading, setIsLoading] = useState(false);

  // Optional: Check user status (e.g., if already a publisher or subscriber)
  useEffect(() => {
    const checkUserStatus = async () => {
      try {
        setIsLoading(true);
        // Example: Check if user is a publisher
        const publisherResponse = await fetch(`${API_URL}api/publisher`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const publisherData = await publisherResponse.json();

        // Example: Check if user is a subscriber
        const subscriptionResponse = await fetch(`${API_URL}api/subscription`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const subscriptionData = await subscriptionResponse.json();
      } catch (error) {
        console.error('Error checking user status:', error);
      } finally {
        setIsLoading(false);
      }
    };

    if (token) {
      checkUserStatus();
    }
  }, [token, router]);

  const handleBecomePublisher = () => {
    router.push('/publisher');
  };

  const handleSubscribe = () => {
    router.push('/subscribe');
  };

  if (isLoading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.card}>
        {/* HEADER */}
        <View style={styles.header}>
          <Text style={styles.title}>Welcome to Our News App</Text>
          <Text style={styles.subtitle}>
            Stay informed and share stories that matter. Choose your role: publish news as a
            journalist or access exclusive content as a subscriber.
          </Text>
        </View>

        {/* PROMOTIONAL CONTENT */}
        <View style={styles.promoContainer}>
          <Ionicons name="newspaper-outline" size={80} color={COLORS.primary} style={styles.promoIcon} />
          <Text style={styles.promoTitle}>Your Gateway to News</Text>
          <Text style={styles.promoText}>
            Join our vibrant community to either create compelling news stories or stay updated with
            the latest headlines from trusted publishers.
          </Text>
        </View>

        {/* ACTION BUTTONS */}
        <View style={styles.buttonContainer}>
          <TouchableOpacity style={[styles.button, styles.publisherButton]} onPress={handleBecomePublisher}>
            <Ionicons name="create-outline" size={24} color={COLORS.white} style={styles.buttonIcon} />
            <Text style={styles.buttonText}>Publisher</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.button, styles.subscribeButton]} onPress={handleSubscribe}>
            <Ionicons name="bookmark-outline" size={24} color={COLORS.white} style={styles.buttonIcon} />
            <Text style={styles.buttonText}>Subscriber</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
}