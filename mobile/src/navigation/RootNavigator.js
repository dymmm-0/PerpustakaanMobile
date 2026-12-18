import { DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAuth } from '../context/AuthContext';
import { colors } from '../theme/tokens';
import BerandaScreen from '../screens/BerandaScreen';
import DetailBukuScreen from '../screens/DetailBukuScreen';
import FormBukuScreen from '../screens/FormBukuScreen';
import KatalogScreen from '../screens/KatalogScreen';
import KelolaKategoriScreen from '../screens/KelolaKategoriScreen';
import LoginScreen from '../screens/auth/LoginScreen';
import PeminjamanScreen from '../screens/PeminjamanScreen';
import ProfilScreen from '../screens/ProfilScreen';
import RegisterScreen from '../screens/auth/RegisterScreen';
import SplashScreen from '../screens/SplashScreen';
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

export default function RootNavigator() {
  const { user, loading } = useAuth();

  if (loading) return <SplashScreen />;

  return (
    <NavigationContainer theme={navigationTheme}>
      <Stack.Navigator
        key={user ? 'app' : 'auth'}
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
          </>
        ) : (
          <>
            <Stack.Screen name="Login" component={LoginScreen} options={{ animation: 'fade' }} />
            <Stack.Screen name="Register" component={RegisterScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}