// Per-weight imports so only the four weights the app uses are bundled.
import { Tajawal_400Regular } from '@expo-google-fonts/tajawal/400Regular';
import { Tajawal_500Medium } from '@expo-google-fonts/tajawal/500Medium';
import { Tajawal_700Bold } from '@expo-google-fonts/tajawal/700Bold';
import { Tajawal_800ExtraBold } from '@expo-google-fonts/tajawal/800ExtraBold';
import { useFonts } from '@expo-google-fonts/tajawal/useFonts';
import { DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import { BrandColors } from '@/constants/brand';
import { AuthProvider, useAuth } from '@/providers/auth';

SplashScreen.preventAutoHideAsync();

// Opening a product link directly still puts the tabs underneath, so "back" has somewhere to go.
export const unstable_settings = {
  initialRouteName: '(tabs)',
};

const ShamsakTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: BrandColors.navy,
    background: BrandColors.gray,
    card: BrandColors.white,
    text: BrandColors.navy,
    border: BrandColors.border,
  },
};

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Tajawal_400Regular,
    Tajawal_500Medium,
    Tajawal_700Bold,
    Tajawal_800ExtraBold,
  });

  // Keep the native splash up until Tajawal is ready (or failed, in which case the system font is used).
  if (!fontsLoaded && !fontError) {
    return null;
  }

  return (
    <ThemeProvider value={ShamsakTheme}>
      <AuthProvider>
        <StatusBar style="dark" />
        <AnimatedSplashOverlay />
        <RootStack />
      </AuthProvider>
    </ThemeProvider>
  );
}

/**
 * The tabs are one screen of this stack; detail screens push on top of them.
 * Sign-in and sign-up are only for signed-out users, and the account screen only
 * for signed-in ones. These guards are for navigation only; the database's Row
 * Level Security is what protects the data.
 */
function RootStack() {
  const { session, profile } = useAuth();
  const isSignedIn = !!session;
  const isAdmin = isSignedIn && profile?.role === 'admin';

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Protected guard={!isSignedIn} redirectTo="/more">
        <Stack.Screen name="auth/sign-in" />
        <Stack.Screen name="auth/sign-up" />
      </Stack.Protected>
      <Stack.Protected guard={isSignedIn} redirectTo="/auth/sign-in">
        <Stack.Screen name="account" />
        <Stack.Screen name="change-password" />
        <Stack.Protected guard={isAdmin} redirectTo="/more">
          <Stack.Screen name="admin" />
          <Stack.Screen name="admin/users" />
          <Stack.Screen name="admin/new-rep" />
        </Stack.Protected>
      </Stack.Protected>
    </Stack>
  );
}
