import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { AppState, Platform } from 'react-native';

import { sessionStorage } from '@/lib/session-storage';

/**
 * Supabase client for the app. It only ever uses the public Project URL and the
 * publishable key; the data is protected by Row Level Security in the database.
 * Secret keys and the database password must never be added to the app.
 *
 * Until .env.local is filled in, `supabase` is null and the app keeps running on
 * its local demo data.
 */
const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const publishableKey = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

if (publishableKey && /service_role|^sb_secret_/.test(publishableKey)) {
  throw new Error('A Supabase secret key was configured in the app. Use the publishable key instead.');
}

export const isSupabaseConfigured = !!url && !!publishableKey;

export const supabase: SupabaseClient | null =
  url && publishableKey
    ? createClient(url, publishableKey, {
        auth: {
          // Keeps the user signed in across app launches.
          storage: sessionStorage,
          autoRefreshToken: true,
          persistSession: true,
          detectSessionInUrl: false,
        },
      })
    : null;

// Refresh the session only while the app is in the foreground.
if (supabase && Platform.OS !== 'web') {
  AppState.addEventListener('change', (state) => {
    if (state === 'active') {
      supabase.auth.startAutoRefresh();
    } else {
      supabase.auth.stopAutoRefresh();
    }
  });
}
