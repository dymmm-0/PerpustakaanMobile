import { StyleSheet, View } from 'react-native';
import { colors } from '../../theme/tokens';
import GuestHeader from '../../components/GuestHeader';
import KatalogScreen from '../KatalogScreen';

export default function GuestKatalogScreen({ navigation, route }) {
  return (
    <View style={styles.screen}>
      <GuestHeader navigation={navigation} active="Katalog" />
      <KatalogScreen navigation={navigation} route={route} guest compact />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.paper,
  },
});
