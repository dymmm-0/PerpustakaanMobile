import { StyleSheet, Text, View } from 'react-native';
import { colors, text } from '../theme/tokens';
import { Em, Overline } from '../components/ui';

export default function SplashScreen() {
  return (
    <View style={styles.root}>
      <Overline>PERPUSTAKAAN · KELOMPOK ATEKU</Overline>
      <Text style={[text.display, styles.title]}>Perpustakaan<Em>.</Em></Text>
      <Text style={[text.subtitle, styles.subtitle]}>Menyiapkan rak dan catatan.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.paper,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 22,
  },
  title: {
    marginTop: 8,
  },
  subtitle: {
    marginTop: 8,
    opacity: 0.55,
  },
});