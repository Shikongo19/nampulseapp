import {
  View,
  Text,
  Platform,
  KeyboardAvoidingView,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useState, useEffect } from 'react';
import { useRouter, useLocalSearchParams } from 'expo-router';
import styles from '../../assets/styles/create.styles'; // Adjust path as needed
import { Ionicons } from '@expo/vector-icons';
import COLORS from '../../constants/colors';
import { useAuthStore } from '../../store/authStore';
import { API_URL } from '../../constants/api';

export default function SubscriptionScreen() {
  const [userType, setUserType] = useState('');
  const [organisationName, setOrganisationName] = useState('');
  const [subscriptionType, setSubscriptionType] = useState('');
  const [paidAmmount, setPaidAmmount] = useState('0');
  const [loading, setLoading] = useState(false);

  const router = useRouter();
  const { token } = useAuthStore();
  const { id } = useLocalSearchParams(); // Get ID from route params for editing

  // Fetch subscription data if editing
  useEffect(() => {
    if (id) {
      const fetchSubscription = async () => {
        try {
          setLoading(true);
          const response = await fetch(`${API_URL}api/subscription/${id}`, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          });
          const data = await response.json();
          if (response.ok) {
            setUserType(data.subscription.userType || '');
            setOrganisationName(data.subscription.organisationName || '');
            setSubscriptionType(data.subscription.subscriptionType || '');
            setPaidAmmount(data.subscription.paidAmmount.toString() || '');
          } else {
            throw new Error(data.message || 'Failed to fetch subscription');
          }
        } catch (error) {
          console.error('Error fetching subscription:', error);
          Alert.alert('Error', 'Failed to load subscription data');
        } finally {
          setLoading(false);
        }
      };
      fetchSubscription();
    }
  }, [id, token]);

  const handleSubmit = async () => {
    if (!userType || !organisationName || !subscriptionType) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    try {
      setLoading(true);
      const isUpdate = !!id;
      const url = isUpdate ? `${API_URL}api/subscription/${id}` : `${API_URL}api/subscription`;
      const method = isUpdate ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userType,
          organisationName,
          subscriptionType,
          paidAmmount: paidAmmount,
        }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Something went wrong');

      Alert.alert('Success', `Subscription ${isUpdate ? 'updated' : 'created'} successfully!`);
      setUserType('');
      setOrganisationName('');
      setSubscriptionType('');
      setPaidAmmount('');
      router.push('/'); // Redirect to home or subscriptions list
    } catch (error) {
      console.error(`Error ${id ? 'updating' : 'creating'} subscription:`, error);
      Alert.alert('Error', `Failed to ${id ? 'update' : 'create'} subscription`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.container} style={styles.scrollViewStyle}>
        <View style={styles.card}>
          {/* HEADER */}
          <View style={styles.header}>
            <Text style={styles.title}>{id ? 'Edit Subscription' : 'Add Subscription'}</Text>
            <Text style={styles.subtitle}>
              {id ? 'Update your subscription details.' : 'Enter details to create a new subscription.'}
            </Text>
          </View>

          <View style={styles.form}>
            {/* USER TYPE */}
            <View style={styles.formGroup}>
              <Text style={styles.label}>User Type</Text>
              <View style={styles.inputContainer}>
                <Ionicons
                  name="person-outline"
                  size={20}
                  color={COLORS.textSecondary}
                  style={styles.inputIcon}
                />
                <TextInput
                  style={styles.input}
                  placeholder="Enter user type"
                  placeholderTextColor={COLORS.placeholderText}
                  value={userType}
                  onChangeText={setUserType}
                />
              </View>
            </View>

            {/* ORGANISATION NAME */}
            <View style={styles.formGroup}>
              <Text style={styles.label}>Organisation Name</Text>
              <View style={styles.inputContainer}>
                <Ionicons
                  name="business-outline"
                  size={20}
                  color={COLORS.textSecondary}
                  style={styles.inputIcon}
                />
                <TextInput
                  style={styles.input}
                  placeholder="Enter organisation name"
                  placeholderTextColor={COLORS.placeholderText}
                  value={organisationName}
                  onChangeText={setOrganisationName}
                />
              </View>
            </View>

            {/* SUBSCRIPTION TYPE */}
            <View style={styles.formGroup}>
              <Text style={styles.label}>Subscription Type</Text>
              <View style={styles.inputContainer}>
                <Ionicons
                  name="card-outline"
                  size={20}
                  color={COLORS.textSecondary}
                  style={styles.inputIcon}
                />
                <TextInput
                  style={styles.input}
                  placeholder="Enter subscription type"
                  placeholderTextColor={COLORS.placeholderText}
                  value={subscriptionType}
                  onChangeText={setSubscriptionType}
                />
              </View>
            </View>

            {/* SUBMIT BUTTON */}
            <TouchableOpacity style={styles.button} onPress={handleSubmit} disabled={loading}>
              {loading ? (
                <ActivityIndicator color={COLORS.white} />
              ) : (
                <>
                  <Ionicons
                    name="cloud-upload-outline"
                    size={20}
                    color={COLORS.white}
                    style={styles.buttonIcon}
                  />
                  <Text style={styles.buttonText}>
                    {id ? 'Update Subscription' : 'Create Subscription'}
                  </Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}