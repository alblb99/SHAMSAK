/** On web the browser's own localStorage keeps the session; expo-sqlite is not loaded. */
export const sessionStorage = typeof window === 'undefined' ? undefined : window.localStorage;
