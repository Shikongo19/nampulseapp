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
import { Picker } from '@react-native-picker/picker';
import styles from '../../assets/styles/create.styles'; // Adjust path as needed
import { Ionicons } from '@expo/vector-icons';
import COLORS from '../../constants/colors';
import { useAuthStore } from '../../store/authStore';
import { API_URL } from '../../constants/api';

export default function PublisherScreen() {
  const [userType, setUserType] = useState('jounalist'); // Default from schema
  const [educationLevel, setEducationLevel] = useState('tertiary'); // Default from schema
  const [university, setUniversity] = useState('');
  const [qualifications, setQualifications] = useState('');
  const [status, setStatus] = useState('pending'); // Default from schema
  const [loading, setLoading] = useState(false);

  const router = useRouter();
  const { token } = useAuthStore();
  const { id } = useLocalSearchParams(); // Get ID from route params for editing

  // Fetch publisher data if editing
  useEffect(() => {
    if (id) {
      const fetchPublisher = async () => {
        try {
          setLoading(true);
          const response = await fetch(`${API_URL}api/publisher/${id}`, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          });
          const data = await response.json();
          if (response.ok) {
            setUserType(data.publisher?.userType || 'jounalist');
            setEducationLevel(data.publisher?.educationLevel || 'tertiary');
            setUniversity(data.publisher?.university || '');
            setQualifications(data.publisher?.qualifications || '');
            setStatus(data.publisher?.status || 'pending');
          } else {
            throw new Error(data.message || 'Failed to fetch publisher');
          }
        } catch (error) {
          console.error('Error fetching publisher:', error);
          Alert.alert('Error', 'Failed to load publisher data');
        } finally {
          setLoading(false);
        }
      };
      fetchPublisher();
    }
  }, [id, token]);

  const handleSubmit = async () => {
    if (!userType || !educationLevel || !university || !qualifications || !status) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    try {
      setLoading(true);
      const isUpdate = !!id;
      const url = isUpdate ? `${API_URL}api/publisher/${id}` : `${API_URL}api/publisher`;
      const method = isUpdate ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userType,
          educationLevel,
          university,
          qualifications,
          status,
        }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Something went wrong');

      Alert.alert('Success', `Publisher ${isUpdate ? 'updated' : 'created'} successfully!`);
      setUserType('jounalist');
      setEducationLevel('tertiary');
      setUniversity('');
      setQualifications('');
      setStatus('pending');
      router.push('/'); // Redirect to profile page
    } catch (error) {
      console.error(`Error ${id ? 'updating' : 'creating'} publisher:`, error);
      Alert.alert('Error', `Failed to ${id ? 'update' : 'create'} publisher`);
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
            <Text style={styles.title}>{id ? 'Edit Publisher' : 'Become a Publisher'}</Text>
            <Text style={styles.subtitle}>
              {id ? 'Update your publisher details.' : 'Enter details to create a new publisher.'}
            </Text>
          </View>

          <View style={styles.form}>
            {/* USER TYPE */}
            <View style={styles.formGroup}>
              <Text style={styles.label}>User Type</Text>
              <View style={[styles.inputContainer, styles.pickerContainer]}>
                <Ionicons
                  name="person-outline"
                  size={20}
                  color={COLORS.textSecondary}
                  style={styles.inputIcon}
                />
                <Picker
                  selectedValue={userType}
                  onValueChange={(itemValue) => setUserType(itemValue)}
                  style={[styles.picker, { height: Platform.OS === 'ios' ? 150 : 50 }]} // Adjust height for iOS
                  dropdownIconColor={COLORS.textSecondary}
                >
                  <Picker.Item label="Select User Type" value="" enabled={false} />
                  <Picker.Item label="Journalist" value="jounalist" />
                  <Picker.Item label="Others" value="others" />
                </Picker>
              </View>
            </View>

            {/* EDUCATION LEVEL */}
            <View style={styles.formGroup}>
              <Text style={styles.label}>Education Level</Text>
              <View style={[styles.inputContainer, styles.pickerContainer]}>
                <Ionicons
                  name="school-outline"
                  size={20}
                  color={COLORS.textSecondary}
                  style={styles.inputIcon}
                />
                <Picker
                  selectedValue={educationLevel}
                  onValueChange={(itemValue) => setEducationLevel(itemValue)}
                  style={[styles.picker, { height: Platform.OS === 'ios' ? 150 : 50 }]}
                  dropdownIconColor={COLORS.textSecondary}
                >
                  <Picker.Item label="Select Education Level" value="" enabled={false} />
                  <Picker.Item label="Tertiary" value="tertiary" />
                  <Picker.Item label="Grade 12" value="grade12" />
                  <Picker.Item label="Others" value="others" />
                </Picker>
              </View>
            </View>

            {/* UNIVERSITY */}
            <View style={styles.formGroup}>
              <Text style={styles.label}>University</Text>
              <View style={styles.inputContainer}>
                <Ionicons
                  name="business-outline"
                  size={20}
                  color={COLORS.textSecondary}
                  style={styles.inputIcon}
                />
                <TextInput
                  style={styles.input}
                  placeholder="Enter university name"
                  placeholderTextColor={COLORS.placeholderText}
                  value={university}
                  onChangeText={setUniversity}
                />
              </View>
            </View>

            {/* QUALIFICATIONS */}
            <View style={styles.formGroup}>
              <Text style={styles.label}>Qualifications</Text>
              <View style={styles.inputContainer}>
                <Ionicons
                  name="document-text-outline"
                  size={20}
                  color={COLORS.textSecondary}
                  style={styles.inputIcon}
                />
                <TextInput
                  style={[styles.input, styles.textArea]} // Use textArea style for multiline
                  placeholder="Enter qualifications"
                  placeholderTextColor={COLORS.placeholderText}
                  value={qualifications}
                  onChangeText={setQualifications}
                  multiline
                  numberOfLines={3}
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
                    {id ? 'Update Publisher' : 'Create Publisher'}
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