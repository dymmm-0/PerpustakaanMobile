import Constants from 'expo-constants';

// Ganti fallback ini jika IP LAN komputer berubah.
// Saat dijalankan lewat Expo Go di jaringan lokal, hostUri otomatis dipakai.
const FALLBACK_HOST = '10.110.145.11';

const hostUri = Constants.expoConfig?.hostUri || '';
const detectedHost = hostUri.split(':')[0];
const isIpAddress = /^\d{1,3}(\.\d{1,3}){3}$/.test(detectedHost);

export const API_HOST = isIpAddress ? detectedHost : FALLBACK_HOST;
export const API_URL = `http://${API_HOST}/PerpustakaanMobile/backend/public/api`;