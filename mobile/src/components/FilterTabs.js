import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import { colors, fonts } from '../theme/tokens';

export default function FilterTabs({ items, value, onChange, style }) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={[styles.scroll, style]}
      contentContainerStyle={styles.content}
    >
      {items.map((item) => {
        const active = item.key === value;
        return (
          <Pressable
            key={String(item.key)}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            onPress={() => onChange(item.key)}
            style={({ pressed }) => [
              styles.tab,
              active && styles.tabActive,
              pressed && styles.pressed,
            ]}
          >
            <Text style={[styles.label, active ? styles.active : styles.inactive]}>{item.label}</Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    marginHorizontal: -22,
    marginBottom: 18,
  },
  content: {
    gap: 16,
    paddingHorizontal: 22,
  },
  tab: {
    minHeight: 44,
    justifyContent: 'center',
    paddingBottom: 4,
  },
  label: {
    fontFamily: fonts.sans,
    fontSize: 13,
    lineHeight: 18,
    letterSpacing: 0.65,
  },
  tabActive: {
    borderBottomWidth: 2,
    borderBottomColor: colors.accent,
  },
  active: {
    color: colors.accent,
  },
  inactive: {
    color: colors.ink,
    opacity: 0.55,
  },
  pressed: {
    opacity: 0.7,
  },
});