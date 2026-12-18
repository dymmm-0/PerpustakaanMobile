import { StyleSheet, View } from 'react-native';
import { colors } from '../theme/tokens';

export default function ProgressRule({ percent = 0, style }) {
  const width = `${Math.min(100, Math.max(0, percent))}%`;

  return (
    <View style={[styles.track, style]}>
      <View style={[styles.fill, { width }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    height: 2,
    backgroundColor: colors.rule,
    width: '100%',
  },
  fill: {
    height: 2,
    backgroundColor: colors.accent,
  },
});