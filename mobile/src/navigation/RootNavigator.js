import { DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAuth } from '../context/AuthContext';
import { colors } from '../theme/tokens';
import BerandaScreen from '../screens/BerandaScreen';
import DetailBukuScreen from '../screens/DetailBukuScreen';
import FormBukuScreen from '../screens/FormBukuScreen';
import KatalogScreen from '../screens/KatalogScreen';
import KartuAnggotaScreen from '../screens/KartuAnggotaScreen';
import KelolaKategoriScreen from '../screens/KelolaKategoriScreen';
import LoginScreen from '../screens/auth/LoginScreen';
import PeminjamanScreen from '../screens/PeminjamanScreen';
import ProfilScreen from '../screens/ProfilScreen';
import RegisterScreen from '../screens/auth/RegisterScreen';
import SplashScreen from '../screens/SplashScreen';
import GuestBerandaScreen from '../screens/guest/GuestBerandaScreen';
import GuestKatalogScreen from '../screens/guest/GuestKatalogScreen';
import TentangScreen from '../screens/guest/TentangScreen';
import PaperTabBar from './PaperTabBar';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const navigationTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: colors.accent,
    background: colors.paper,
    card: colors.paper,
    text: colors.ink,
    border: colors.rule,
    notification: colors.accent,
  },
};

function MainTabs() {
  return (
    <Tab.Navigator
      initialRouteName="Beranda"
      tabBar={(props) => <PaperTabBar {...props} />}
      screenOptions={{ headerShown: false }}
    >
      <Tab.Screen name="Beranda" component={BerandaScreen} />
      <Tab.Screen name="Katalog" component={KatalogScreen} />
      <Tab.Screen name="Pinjaman" component={PeminjamanScreen} />
      <Tab.Screen name="Profil" component={ProfilScreen} />
    </Tab.Navigator>
  );
}

function GuestTabs() {
  return (
    <Tab.Navigator
      initialRouteName="Beranda"
      tabBar={(props) => <PaperTabBar {...props} hideOnWide guest />}
      screenOptions={{ headerShown: false }}
    >
      <Tab.Screen name="Beranda" component={GuestBerandaScreen} />
      <Tab.Screen name="Katalog" component={GuestKatalogScreen} />
      <Tab.Screen name="Tentang" component={TentangScreen} />
    </Tab.Navigator>
  );
}

export default function RootNavigator() {
  const { user, loading } = useAuth();

  if (loading) return <SplashScreen />;

  return (
    <NavigationContainer theme={navigationTheme}>
      <Stack.Navigator
        key={user ? 'app' : 'guest'}
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.paper },
          animation: 'slide_from_right',
        }}
      >
        {user ? (
          <>
            <Stack.Screen name="MainTabs" component={MainTabs} options={{ animation: 'fade' }} />
            <Stack.Screen name="DetailBuku" component={DetailBukuScreen} />
            <Stack.Screen name="FormBuku" component={FormBukuScreen} />
            <Stack.Screen name="KelolaKategori" component={KelolaKategoriScreen} />
            {user.role !== 'admin' ? (
              <Stack.Screen name="KartuAnggota" component={KartuAnggotaScreen} />
            ) : null}
          </>
        ) : (
          <>
            <Stack.Screen name="GuestTabs" component={GuestTabs} options={{ animation: 'fade' }} />
            <Stack.Screen name="DetailBuku" component={DetailBukuScreen} />
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Register" component={RegisterScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}