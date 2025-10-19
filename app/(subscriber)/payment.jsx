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
import { useState } from 'react';
import { useRouter, useLocalSearchParams } from 'expo-router';
import styles from '../../assets/styles/create.styles'; // Adjust path as needed
import { Ionicons } from '@expo/vector-icons';
import COLORS from '../../constants/colors';
import { useAuthStore } from '../../store/authStore';
import { API_URL } from '../../constants/api';

export default function PaymentScreen() {
  const [cardNumber, setCardNumber] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [cvv, setCvv] = useState('');
  const [cardholderName, setCardholderName] = useState('');
  const [loading, setLoading] = useState(false);

  const router = useRouter();
  const { token } = useAuthStore();
  const { id } = useLocalSearchParams(); // Get subscription ID from route params

  const handlePayment = async () => {
    // Basic validation for card details
    if (!cardNumber || !expiryDate || !cvv || !cardholderName) {
      Alert.alert('Error', 'Please fill in all card details');
      return;
    }

    // Validate card number (basic check for 16 digits)
    if (!/^\d{16}$/.test(cardNumber.replace(/\s/g, ''))) {
      Alert.alert('Error', 'Please enter a valid 16-digit card number');
      return;
    }

    // Validate expiry date (MM/YY format)
    if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(expiryDate)) {
      Alert.alert('Error', 'Please enter a valid expiry date (MM/YY)');
      return;
    }

    // Validate CVV (3 or 4 digits)
    if (!/^\d{3,4}$/.test(cvv)) {
      Alert.alert('Error', 'Please enter a valid CVV (3 or 4 digits)');
      return;
    }

    try {
      setLoading(true);

      // Update subscription with paidAmmount of 100 N$
      const response = await fetch(`${API_URL}api/subscription/${id}`, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          paidAmmount: 100, // Set paidAmmount to 100 N$
        }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Failed to process payment');

      Alert.alert('Success', 'Payment of 100 N$ processed successfully! Subscription updated.');
      setCardNumber('');
      setExpiryDate('');
      setCvv('');
      setCardholderName('');
      router.push('/'); // Redirect to home or subscriptions list
    } catch (error) {
      console.error('Error processing payment:', error);
      Alert.alert('Error', 'Failed to process payment');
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
            <Text style={styles.title}>Payment Details</Text>
            <Text style={styles.subtitle}>Enter your card details to pay N$100.00 for your subscription.</Text>
          </View>

          <View style={styles.form}>
            {/* CARD NUMBER */}
            <View style={styles.formGroup}>
              <Text style={styles.label}>Card Number</Text>
              <View style={styles.inputContainer}>
                <Ionicons
                  name="card-outline"
                  size={20}
                  color={COLORS.textSecondary}
                  style={styles.inputIcon}
                />
                <TextInput
                  style={styles.input}
                  placeholder="1234 5678 9012 3456"
                  placeholderTextColor={COLORS.placeholderText}
                  value={cardNumber}
                  onChangeText={(text) => {
                    // Format card number with spaces every 4 digits
                    const cleaned = text.replace(/\D/g, '');
                    const formatted = cleaned.replace(/(\d{4})(?=\d)/g, '$1 ');
                    setCardNumber(formatted);
                  }}
                  keyboardType="numeric"
                  maxLength={19} // 16 digits + 3 spaces
                />
              </View>
            </View>

            {/* EXPIRY DATE */}
            <View style={styles.formGroup}>
              <Text style={styles.label}>Expiry Date (MM/YY)</Text>
              <View style={styles.inputContainer}>
                <Ionicons
                  name="calendar-outline"
                  size={20}
                  color={COLORS.textSecondary}
                  style={styles.inputIcon}
                />
                <TextInput
                  style={styles.input}
                  placeholder="MM/YY"
                  placeholderTextColor={COLORS.placeholderText}
                  value={expiryDate}
                  onChangeText={(text) => {
                    // Format expiry date as MM/YY
                    const cleaned = text.replace(/\D/g, '');
                    if (cleaned.length >= 3) {
                      setExpiryDate(`${cleaned.slice(0, 2)}/${cleaned.slice(2, 4)}`);
                    } else {
                      setExpiryDate(cleaned);
                    }
                  }}
                  keyboardType="numeric"
                  maxLength={5} // MM/YY
                />
              </View>
            </View>

            {/* CVV */}
            <View style={styles.formGroup}>
              <Text style={styles.label}>CVV</Text>
              <View style={styles.inputContainer}>
                <Ionicons
                  name="lock-closed-outline"
                  size={20}
                  color={COLORS.textSecondary}
                  style={styles.inputIcon}
                />
                <TextInput
                  style={styles.input}
                  placeholder="123"
                  placeholderTextColor={COLORS.placeholderText}
                  value={cvv}
                  onChangeText={setCvv}
                  keyboardType="numeric"
                  maxLength={4}
                  secureTextEntry
                />
              </View>
            </View>

            {/* CARDHOLDER NAME */}
            <View style={styles.formGroup}>
              <Text style={styles.label}>Cardholder Name</Text>
              <View style={styles.inputContainer}>
                <Ionicons
                  name="person-outline"
                  size={20}
                  color={COLORS.textSecondary}
                  style={styles.inputIcon}
                />
                <TextInput
                  style={styles.input}
                  placeholder="John Doe"
                  placeholderTextColor={COLORS.placeholderText}
                  value={cardholderName}
                  onChangeText={setCardholderName}
                />
              </View>
            </View>

            {/* SUBMIT BUTTON */}
            <TouchableOpacity style={styles.button} onPress={handlePayment} disabled={loading}>
              {loading ? (
                <ActivityIndicator color={COLORS.white} />
              ) : (
                <>
                  <Ionicons
                    name="cash-outline"
                    size={20}
                    color={COLORS.white}
                    style={styles.buttonIcon}
                  />
                  <Text style={styles.buttonText}>Pay N$100</Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}