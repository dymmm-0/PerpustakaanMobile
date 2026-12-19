import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, fonts, layout } from '../theme/tokens';

const LINKS = [
  { route: 'Beranda', label: 'BERANDA' },
  { route: 'Katalog', label: 'KATALOG' },
  { route: 'Tentang', label: 'TENTANG' },
];

export const GUEST_WIDE = 820;

export default function GuestHeader({ navigation, active }) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const wide = width >= GUEST_WIDE;

  const go = (route) => navigation.navigate(route);

  return (
    <View style={[styles.wrap, { paddingTop: insets.top + (wide ? 18 : 12) }]}>
      <View style={[styles.bar, wide && styles.barWide]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Beranda Perpustakaan ATEKU"
          onPress={() => go('Beranda')}
          style={({ pressed }) => [styles.identity, pressed && styles.pressed]}
        >
          <Text style={styles.brand}>Perpustakaan</Text>
          <Text style={styles.brandEm}> ATEKU</Text>
        </Pressable>

        {wide ? (
          <View style={styles.links}>
            {LINKS.map((link) => {
              const isActive = active === link.route;
              return (
                <Pressable
                  key={link.route}
                  accessibilityRole="link"
                  accessibilityState={{ selected: isActive }}
                  onPress={() => go(link.route)}
                  style={({ pressed }) => [
                    styles.link,
                    isActive && styles.linkActive,
                    pressed && styles.pressed,
                  ]}
                >
                  <Text style={[styles.linkText, isActive && styles.linkTextActive]}>
                    {link.label}
                  </Text>
                </Pressable>
              );
            })}
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Masuk"
              onPress={() => go('Login')}
              style={({ pressed }) => [styles.masuk, pressed && styles.pressed]}
            >
              <Text style={styles.masukText}>MASUK</Text>
            </Pressable>
          </View>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    backgroundColor: colors.paper,
    borderBottomWidth: 1,
    borderBottomColor: colors.rule,
    paddingHorizontal: layout.screenX,
  },
  bar: {
    width: '100%',
    maxWidth: 960,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 12,
  },
  barWide: {
    paddingBottom: 18,
  },
  identity: {
    flexDirection: 'row',
    alignItems: 'baseline',
    minHeight: 44,
    justifyContent: 'center',
  },
  brand: {
    fontFamily: fonts.serif,
    fontSize: 19,
    lineHeight: 24,
    letterSpacing: -0.19,
    color: colors.ink,
  },
  brandEm: {
    fontFamily: fonts.serifItalic,
    fontSize: 19,
    lineHeight: 24,
    color: colors.accent,
  },
  links: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 26,
  },
  link: {
    minHeight: 44,
    justifyContent: 'center',
    borderBottomWidth: 1,
    borderBottomColor: 'transparent',
  },
  linkActive: {
    borderBottomColor: colors.accent,
  },
  linkText: {
    fontFamily: fonts.sans,
    fontSize: 10,
    lineHeight: 14,
    letterSpacing: 1.8,
    color: colors.ink,
    opacity: 0.55,
  },
  linkTextActive: {
    color: colors.accent,
    opacity: 1,
  },
  masuk: {
    minHeight: 44,
    paddingHorizontal: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.accent,
    borderRadius: 0,
  },
  masukText: {
    fontFamily: fonts.sansMedium,
    fontSize: 10,
    lineHeight: 14,
    letterSpacing: 1.8,
    color: colors.paper,
  },
  pressed: {
    opacity: 0.7,
  },
});
