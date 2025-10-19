import { Stack, useRouter, useSegments } from 'expo-router';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import SafeScreen from '../components/SafeScreen';
import { useAuthStore } from '@/store/authStore';
import { useEffect, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';

// Prevent the splash screen from auto-hiding
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const router = useRouter();
  const segments = useSegments();
  const { checkAuth, user, token } = useAuthStore();
  const [isReady, setIsReady] = useState(false);
  const userType = user?.userType;

  // Check auth and prepare app
  useEffect(() => {
    async function prepare() {
      try {
        await checkAuth(); // Perform auth check
      } catch (e) {
        console.warn(e);
      } finally {
        setIsReady(true); // Mark app as ready
        await SplashScreen.hideAsync(); // Hide splash screen
      }
    }
    prepare();
  }, []);

  // Handle navigation after auth check
  useEffect(() => {
    if (!isReady) return; // Wait until auth check is complete

    const inAuthScreen = segments[0] === '(auth)';
    const inAdminScreen = segments[0] === '(admin)';
    const inPublisherScreen = segments[0] === '(publisher)';
    const inSubscriberScreen = segments[0] === '(subscriber)';
    const inUserScreen = segments[0] === '(user)';
    const isSignedIn = user && token;

    if (!isSignedIn && !inAuthScreen) {
      // Redirect unauthenticated users to auth screen
      router.replace('/(auth)');
    } else if (isSignedIn) {
      // Redirect authenticated users to the correct route based on userType
      if (userType === 'admin' && !inAdminScreen) {
        router.replace('/(admin)');
      } else if (userType === 'publisher' && !inPublisherScreen) {
        router.replace('/(publisher)');
      } else if (userType === 'subscriber' && !inSubscriberScreen) {
        router.replace('/(subscriber)');
      } else if (userType === 'user' && !inUserScreen) {
        router.replace('/(user)');
      }
    }
  }, [user, token, segments, isReady, userType]);

  if (!isReady) {
    return null; // Render nothing until auth check is complete
  }

  return (
    <SafeAreaProvider>
      <SafeScreen>
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name='(user)' options={{ headerShown: false }} />
          <Stack.Screen name='(auth)' options={{ headerShown: false }} />
          <Stack.Screen name='(admin)' options={{ headerShown: false }} />
          <Stack.Screen name='(subscriber)' options={{ headerShown: false }} />
          <Stack.Screen name='(publisher)' options={{ headerShown: false }} />
        </Stack>
      </SafeScreen>
      <StatusBar style='dark' />
    </SafeAreaProvider>
  );
}