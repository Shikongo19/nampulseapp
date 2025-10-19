import {
  View,
  Text,
  FlatList,
  RefreshControl,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useEffect, useState } from 'react';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import styles from '../../assets/styles/profile.styles'; // Adjust path as needed
import COLORS from '../../constants/colors';
import { useAuthStore } from '../../store/authStore';
import { API_URL } from '../../constants/api';
import Loader from '../../components/Loader';
import LogoutButton from '../../components/LogoutButton';
import ProfileHeader from '../../components/ProfileHeader';

export default function ProfileScreen() {
  const [publishers, setPublishers] = useState([]);
  const [subscriptions, setSubscriptions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [deletePublisherId, setDeletePublisherId] = useState(null);
  const [deleteSubscriptionId, setDeleteSubscriptionId] = useState(null);

  const { token, user } = useAuthStore();
  const router = useRouter();

  // Fetch user’s publishers and subscriptions
  const fetchData = async () => {
    try {
      setIsLoading(true);

      // Fetch publishers
      let publishers = [];
      try {
        const publisherResponse = await fetch(`${API_URL}api/publisher`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const publisherData = await publisherResponse.json();
        if (!publisherResponse.ok) throw new Error(publisherData.message || 'Failed to fetch publishers');
        publishers = publisherData.publisher || publisherData || [];
      } catch (error) {
        console.error('Error fetching publishers:', error);
        Alert.alert('Error', 'Failed to fetch publishers. Some data may be unavailable.');
      }
      setPublishers(publishers);

      // Fetch subscriptions
      let subscriptions = [];
      try {
        const subscriptionResponse = await fetch(`${API_URL}api/subscription`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const subscriptionData = await subscriptionResponse.json();
        if (!subscriptionResponse.ok)
          throw new Error(subscriptionData.message || 'Failed to fetch subscriptions');
        subscriptions = subscriptionData.subscription || subscriptionData || [];
      } catch (error) {
        console.error('Error fetching subscriptions:', error);
        Alert.alert('Error', 'Failed to fetch subscriptions. Some data may be unavailable.');
      }
      setSubscriptions(subscriptions);
    } catch (error) {
      console.error('Error fetching profile data:', error);
      Alert.alert('Error', 'Failed to load profile data. Pull down to refresh.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (token) fetchData();
  }, [token]);

  // Handle publisher deletion
  const handleDeletePublisher = async (publisherId) => {
    try {
      setDeletePublisherId(publisherId);
      const response = await fetch(`${API_URL}api/publisher/${publisherId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Failed to delete publisher');
      setPublishers(publishers.filter((pub) => pub._id !== publisherId));
      Alert.alert('Success', 'Publisher deleted successfully');
    } catch (error) {
      Alert.alert('Error', error.message || 'Failed to delete publisher');
    } finally {
      setDeletePublisherId(null);
    }
  };

  // Handle subscription deletion
  const handleDeleteSubscription = async (subscriptionId) => {
    try {
      setDeleteSubscriptionId(subscriptionId);
      const response = await fetch(`${API_URL}api/subscription/${subscriptionId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Failed to delete subscription');
      setSubscriptions(subscriptions.filter((sub) => sub._id !== subscriptionId));
      Alert.alert('Success', 'Subscription deleted successfully');
    } catch (error) {
      Alert.alert('Error', error.message || 'Failed to delete subscription');
    } finally {
      setDeleteSubscriptionId(null);
    }
  };

  // Confirm deletion for publisher
  const confirmDeletePublisher = (publisherId) => {
    Alert.alert(
      'Delete Publisher',
      'Are you sure you want to delete this publisher profile?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => handleDeletePublisher(publisherId) },
      ]
    );
  };

  // Confirm deletion for subscription
  const confirmDeleteSubscription = (subscriptionId) => {
    Alert.alert(
      'Delete Subscription',
      'Are you sure you want to delete this subscription?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => handleDeleteSubscription(subscriptionId) },
      ]
    );
  };

  // Render publisher item
  const renderPublisherItem = ({ item }) => (
    <View style={styles.profileItem}>
      <View style={styles.profileInfo}>
        <Text style={styles.profileTitle}>{item.university || 'No University'}</Text>
        <Text style={styles.profileDetail}>User Type: {item.userType || 'N/A'}</Text>
        <Text style={styles.profileDetail}>Education Level: {item.educationLevel || 'N/A'}</Text>
        <Text style={styles.profileDetail}>Qualifications: {item.qualifications || 'N/A'}</Text>
        <Text style={styles.profileDetail}>Status: {item.status || 'N/A'}</Text>
        <Text style={styles.profileDate}>
          Created: {new Date(item.createdAt).toLocaleDateString()}
        </Text>
      </View>
      <View style={styles.actionButtons}>
        <TouchableOpacity
          style={styles.editButton}
          onPress={() => router.push(`/publisher?id=${item._id}`)}
          accessibilityLabel="Edit Publisher Profile"
        >
          <Ionicons name="pencil-outline" size={20} color={COLORS.primary} />
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.deleteButton}
          onPress={() => confirmDeletePublisher(item._id)}
          accessibilityLabel="Delete Publisher Profile"
        >
          {deletePublisherId === item._id ? (
            <ActivityIndicator size="small" color={COLORS.primary} />
          ) : (
            <Ionicons name="trash-outline" size={20} color={COLORS.primary} />
          )}
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.paymentButton}
          onPress={() => router.push(`/payment/publisher?id=${item._id}`)}
          accessibilityLabel="Pay for Publisher Status"
        >
          <Ionicons name="cash-outline" size={20} color={COLORS.primary} />
        </TouchableOpacity>
      </View>
    </View>
  );

  // Render subscription item
  const renderSubscriptionItem = ({ item }) => (
    <View style={styles.profileItem}>
      <View style={styles.profileInfo}>
        <Text style={styles.profileTitle}>{item.organisationName || 'No Organisation'}</Text>
        <Text style={styles.profileDetail}>User Type: {item.userType || 'N/A'}</Text>
        <Text style={styles.profileDetail}>Subscription Type: {item.subscriptionType || 'N/A'}</Text>
        <Text style={styles.profileDetail}>Paid Amount: N${(item.paidAmmount || 0).toFixed(2)}</Text>
        <Text style={styles.profileDate}>
          Created: {new Date(item.createdAt).toLocaleDateString()}
        </Text>
      </View>
      <View style={styles.actionButtons}>
        <TouchableOpacity
          style={styles.editButton}
          onPress={() => router.push(`/subscription?id=${item._id}`)}
          accessibilityLabel="Edit Subscription"
        >
          <Ionicons name="pencil-outline" size={20} color={COLORS.primary} />
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.deleteButton}
          onPress={() => confirmDeleteSubscription(item._id)}
          accessibilityLabel="Delete Subscription"
        >
          {deleteSubscriptionId === item._id ? (
            <ActivityIndicator size="small" color={COLORS.primary} />
          ) : (
            <Ionicons name="trash-outline" size={20} color={COLORS.primary} />
          )}
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.paymentButton}
          onPress={() => router.push(`/payment/subscription?id=${item._id}`)}
          accessibilityLabel="Pay for Subscription"
        >
          <Ionicons name="cash-outline" size={20} color={COLORS.primary} />
        </TouchableOpacity>
      </View>
    </View>
  );

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchData();
    setRefreshing(false);
  };

  if (isLoading && !refreshing) return <Loader />;

  return (
    <View style={styles.container}>
      <ProfileHeader />
      <LogoutButton />

      <FlatList
        data={publishers}
        renderItem={renderPublisherItem}
        keyExtractor={(item) => `publisher-${item._id}`}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.profileList}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="person-outline" size={50} color={COLORS.textSecondary} />
            <Text style={styles.emptyText}>No publisher profile yet</Text>
            <TouchableOpacity
              style={styles.addButton}
              onPress={() => router.push('/publisher')}
              accessibilityLabel="Become a Publisher"
            >
              <Text style={styles.addButtonText}>Become a Publisher</Text>
            </TouchableOpacity>
          </View>
        }
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={[COLORS.primary]}
            tintColor={COLORS.primary}
          />
        }
      />

      
    </View>
  );
}