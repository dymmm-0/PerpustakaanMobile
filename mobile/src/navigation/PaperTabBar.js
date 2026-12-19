import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, fonts } from '../theme/tokens';
import { GUEST_WIDE } from '../components/GuestHeader';

const LABELS = {
  Beranda: 'BERANDA',
  Katalog: 'KATALOG',
  Tentang: 'TENTANG',
  Pinjaman: 'PINJAMAN',
  Profil: 'PROFIL',
};

export default function PaperTabBar({
  state,
  descriptors,
  navigation,
  hideOnWide = false,
  guest = false,
}) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();

  if (hideOnWide && width >= GUEST_WIDE) return null;

  return (
    <View style={[styles.bar, { paddingBottom: Math.max(insets.bottom, 8) }]}>
      {state.routes.map((route, index) => {
        const focused = state.index === index;
        const options = descriptors[route.key]?.options || {};
        const label = LABELS[route.name] || options.tabBarLabel || route.name;

        const onPress = () => {
          const event = navigation.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true,
          });
          if (!focused && !event.defaultPrevented) {
            navigation.navigate(route.name, route.params);
          }
        };

        return (
          <Pressable
            key={route.key}
            accessibilityRole="tab"
            accessibilityState={{ selected: focused }}
            accessibilityLabel={label}
            onPress={onPress}
            style={({ pressed }) => [styles.tab, pressed && styles.pressed]}
          >
            <Text style={[styles.label, focused ? styles.active : styles.inactive]}>{label}</Text>
          </Pressable>
        );
      })}
      {guest ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="MASUK"
          onPress={() => navigation.getParent()?.navigate('Login')}
          style={({ pressed }) => [styles.tab, pressed && styles.pressed]}
        >
          <Text style={[styles.label, styles.inactive]}>MASUK</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    backgroundColor: colors.paper,
    borderTopWidth: 1,
    borderTopColor: colors.rule,
    paddingTop: 8,
    paddingHorizontal: 10,
    minHeight: 49,
  },
  tab: {
    flex: 1,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontFamily: fonts.sans,
    fontSize: 10,
    lineHeight: 14,
    letterSpacing: 1.8,
    textTransform: 'uppercase',
  },
  active: {
    color: colors.accent,
  },
  inactive: {
    color: colors.ink,
    opacity: 0.5,
  },
  pressed: {
    opacity: 0.7,
  },
});