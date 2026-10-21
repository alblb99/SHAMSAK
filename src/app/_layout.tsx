// Per-weight imports so only the four weights the app uses are bundled.
import { Tajawal_400Regular } from '@expo-google-fonts/tajawal/400Regular';
import { Tajawal_500Medium } from '@expo-google-fonts/tajawal/500Medium';
import { Tajawal_700Bold } from '@expo-google-fonts/tajawal/700Bold';
import { Tajawal_800ExtraBold } from '@expo-google-fonts/tajawal/800ExtraBold';
import { useFonts } from '@expo-google-fonts/tajawal/useFonts';
import { DefaultTheme, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import AppTabs from '@/components/app-tabs';
import { BrandColors } from '@/constants/brand';

SplashScreen.preventAutoHideAsync();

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

export default function TabLayout() {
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
      <StatusBar style="dark" />
      <AnimatedSplashOverlay />
      <AppTabs />
    </ThemeProvider>
  );
}
