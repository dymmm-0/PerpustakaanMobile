import Constants from 'expo-constants';

// Ganti fallback ini jika IP LAN komputer berubah.
// Saat dijalankan lewat Expo Go di jaringan lokal, hostUri otomatis dipakai.
const FALLBACK_HOST = '10.110.145.11';

const hostUri = Constants.expoConfig?.hostUri || '';
const detectedHost = hostUri.split(':')[0];
const isIpAddress = /^\d{1,3}(\.\d{1,3}){3}$/.test(detectedHost);

export const API_HOST = isIpAddress ? detectedHost : FALLBACK_HOST;
const API_ROOT = `http://${API_HOST}/PerpustakaanMobile/backend/public`;
export const API_URL = `${API_ROOT}/api`;
export const MEMBER_VERIFY_URL = `${API_ROOT}/verify.php`;