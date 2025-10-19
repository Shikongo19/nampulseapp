import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  RefreshControl,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { sleep } from '.';
import styles from '../../assets/styles/profile.styles'; // Adjust path as needed
import Loader from '../../components/Loader';
import LogoutButton from '../../components/LogoutButton';
import ProfileHeader from '../../components/ProfileHeader';
import { API_URL } from '../../constants/api';
import COLORS from '../../constants/colors';
import { useAuthStore } from '../../store/authStore';

export default function Profile() {
  const [subscriptions, setSubscriptions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [deleteSubscriptionId, setDeleteSubscriptionId] = useState(null);

  const { token } = useAuthStore();
  const router = useRouter();

  const fetchData = async () => {
    try {
      setIsLoading(true);

      // Fetch user's subscriptions
      const response = await fetch(`${API_URL}api/subscription`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Failed to fetch subscriptions');

      setSubscriptions(data.subscription); // Adjust based on API response structure
    } catch (error) {
      console.error('Error fetching subscriptions:', error);
      Alert.alert('Error', 'Failed to load subscriptions. Pull down to refresh.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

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

  const confirmDelete = (subscriptionId) => {
    Alert.alert(
      'Delete Subscription',
      'Are you sure you want to delete this subscription?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => handleDeleteSubscription(subscriptionId),
        },
      ]
    );
  };

  const renderSubscriptionItem = ({ item }) => (
    <View style={styles.bookItem}>
      <View style={styles.bookInfo}>
        <Text style={styles.bookTitle}>{item.organisationName}</Text>
        <Text style={styles.bookCaption}>User Type: {item.userType}</Text>
        <Text style={styles.bookCaption}>Subscription Type: {item.subscriptionType}</Text>
        <Text style={styles.bookCaption}>Paid Amount: N${item.paidAmmount.toFixed(2)}</Text>
        <Text style={styles.bookDate}>
          Created: {new Date(item.createdAt).toLocaleDateString()}
        </Text>
      </View>

      <View style={styles.actionButtons}>
        <TouchableOpacity
          style={styles.editButton}
          onPress={() => router.push(`/create?id=${item._id}`)}
        >
          <Ionicons name="pencil-outline" size={20} color={COLORS.primary} />
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.deleteButton}
          onPress={() => confirmDelete(item._id)}
        >
          {deleteSubscriptionId === item._id ? (
            <ActivityIndicator size="small" color={COLORS.primary} />
          ) : (
            <Ionicons name="trash-outline" size={20} color={COLORS.primary} />
          )}
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.paymentButton}
          onPress={() => router.push(`/payment?id=${item._id}`)}
        >
          <Ionicons name="cash-outline" size={20} color={COLORS.primary} />
        </TouchableOpacity>
      </View>
    </View>
  );

  const handleRefresh = async () => {
    setRefreshing(true);
    await sleep(500);
    await fetchData();
    setRefreshing(false);
  };

  if (isLoading && !refreshing) return <Loader />;

  return (
    <View style={styles.container}>
      <ProfileHeader />
      <LogoutButton />

      {/* YOUR SUBSCRIPTIONS */}
      <View style={styles.booksHeader}>
        <Text style={styles.booksTitle}>Your Subscriptions 📋</Text>
        <Text style={styles.booksCount}>{subscriptions.length} subscriptions</Text>
      </View>

      <FlatList
        data={subscriptions}
        renderItem={renderSubscriptionItem}
        keyExtractor={(item) => item._id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.booksList}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={[COLORS.primary]}
            tintColor={COLORS.primary}
          />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons
              name="card-outline"
              size={50}
              color={COLORS.textSecondary}
            />
            <Text style={styles.emptyText}>No subscriptions yet</Text>
            <TouchableOpacity
              style={styles.addButton}
              onPress={() => router.push('/create')}
            >
              <Text style={styles.addButtonText}>Add Your First Subscription</Text>
            </TouchableOpacity>
          </View>
        }
      />
    </View>
  );
}