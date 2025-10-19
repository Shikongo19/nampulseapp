import FontAwesome from '@expo/vector-icons/FontAwesome';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { Tabs } from 'expo-router';
import COLORS from '@/constants/colors';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function TabLayout() {
  const insets = useSafeAreaInsets();
  return (
    <Tabs screenOptions={{ 
        headerShown: false,
        tabBarActiveTintColor: COLORS.primary,
        headerShadowVisible: false,
        headerTitleStyle: {
          color: COLORS.textPrimary,
          fontWeight: "600"
        },

        tabBarStyle: {
          backgroundColor: COLORS.cardBackground,
          borderTopWidth: 1,
          borderTopColor: COLORS.border,
          paddingTop: 5,
          height: 60 + insets.bottom
        }
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color }) => <FontAwesome size={28} name="home" color={color} />,
        }}
      />
      <Tabs.Screen
        name="subscribe"
        options={{
          title: 'Subscriber',
          tabBarIcon: ({ color }) => <MaterialIcons name="bookmark-outline" size={28} color={color} />,
        }}
      />
      <Tabs.Screen
        name="publisher"
        options={{
          title: 'Publisher',
          tabBarIcon: ({ color }) => <MaterialIcons name="create" size={28} color={color} />,
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: 'Settings',
          tabBarIcon: ({ color }) => <FontAwesome size={28} name="cog" color={color} />,
        }}
      />
    </Tabs>
  );
}