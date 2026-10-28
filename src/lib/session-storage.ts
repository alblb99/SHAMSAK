import 'expo-sqlite/localStorage/install';

/** Where Supabase keeps the signed-in session on iOS and Android (expo-sqlite's localStorage). */
export const sessionStorage = globalThis.localStorage;
