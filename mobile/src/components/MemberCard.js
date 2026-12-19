import { StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { colors, fonts, layout } from '../theme/tokens';
import { formatDateLong } from '../utils/format';

export default function MemberCard({
  name,
  memberId,
  createdAt,
  status = 'Aktif',
  qrValue,
}) {
  const { width } = useWindowDimensions();
  const cardWidth = Math.min(width, layout.maxWidth) - layout.screenX * 2;
  const scale = Math.min(1.42, Math.max(0.9, cardWidth / 360));
  const qrSize = Math.round(88 * scale);

  return (
    <View
      testID="member-card"
      style={[
        styles.card,
        {
          padding: 18 * scale,
          paddingLeft: 22 * scale,
          borderRadius: 14,
          aspectRatio: 1.48,
        },
      ]}
    >
      <View style={[styles.accentBar, { width: 4 * scale }]} />

      <View style={styles.header}>
        <View
          style={[
            styles.logo,
            {
              width: 34 * scale,
              height: 34 * scale,
              borderRadius: 17 * scale,
              borderWidth: 1,
            },
          ]}
        >
          <Text style={[styles.logoText, { fontSize: 19 * scale, lineHeight: 22 * scale }]}>
            A
          </Text>
        </View>
        <View style={[styles.headerCopy, { marginLeft: 10 * scale }]}>
          <Text
            style={[
              styles.brand,
              { fontSize: 8.5 * scale, lineHeight: 11 * scale, letterSpacing: 1.7 * scale },
            ]}
          >
            PERPUSTAKAAN ATEKU
          </Text>
          <Text
            style={[
              styles.cardKind,
              { fontSize: 7.5 * scale, lineHeight: 10 * scale, letterSpacing: 1.5 * scale },
            ]}
          >
            KARTU TANDA ANGGOTA
          </Text>
        </View>
      </View>

      <View style={styles.main}>
        <View style={styles.details}>
          <Text
            numberOfLines={2}
            style={[styles.name, { fontSize: 30 * scale, lineHeight: 31 * scale }]}
          >
            {name || 'Anggota'}
          </Text>

          <View style={{ marginTop: 9 * scale }}>
            <Text
              style={[
                styles.label,
                { fontSize: 7.5 * scale, lineHeight: 10 * scale, letterSpacing: 1.5 * scale },
              ]}
            >
              NOMOR ANGGOTA
            </Text>
            <Text style={[styles.idValue, { fontSize: 20 * scale, lineHeight: 23 * scale }]}>
              {memberId || '—'}
            </Text>
          </View>

          <View style={[styles.metaRow, { marginTop: 9 * scale, gap: 14 * scale }]}>
            <View style={styles.metaCell}>
              <Text
                style={[
                  styles.label,
                  { fontSize: 7.5 * scale, lineHeight: 10 * scale, letterSpacing: 1.5 * scale },
                ]}
              >
                TERDAFTAR
              </Text>
              <Text
                numberOfLines={1}
                style={[styles.metaValue, { fontSize: 11 * scale, lineHeight: 15 * scale }]}
              >
                {formatDateLong(createdAt)}
              </Text>
            </View>
            <View style={styles.metaCell}>
              <Text
                style={[
                  styles.label,
                  { fontSize: 7.5 * scale, lineHeight: 10 * scale, letterSpacing: 1.5 * scale },
                ]}
              >
                STATUS
              </Text>
              <View
                style={[
                  styles.statusPill,
                  {
                    marginTop: 3 * scale,
                    paddingHorizontal: 8 * scale,
                    paddingVertical: 2 * scale,
                  },
                ]}
              >
                <View
                  style={[
                    styles.dot,
                    {
                      width: 5 * scale,
                      height: 5 * scale,
                      borderRadius: 3 * scale,
                      marginRight: 4 * scale,
                    },
                  ]}
                />
                <Text
                  style={[
                    styles.statusText,
                    { fontSize: 7.5 * scale, lineHeight: 10 * scale, letterSpacing: 1.2 * scale },
                  ]}
                >
                  {status}
                </Text>
              </View>
            </View>
          </View>
        </View>

        <View style={[styles.qrColumn, { marginLeft: 10 * scale }]}>
          <View style={[styles.qrFrame, { padding: 4 * scale }]}>
            {memberId && qrValue ? (
              <QRCode
                value={qrValue}
                size={qrSize}
                color={colors.ink}
                backgroundColor="#ffffff"
                ecl="M"
                quietZone={10}
              />
            ) : (
              <View style={{ width: qrSize, height: qrSize }} />
            )}
          </View>
          <Text
            style={[
              styles.qrLabel,
              {
                fontSize: 6.5 * scale,
                lineHeight: 8 * scale,
                letterSpacing: 1 * scale,
                marginTop: 4 * scale,
              },
            ]}
          >
            PINDAI UNTUK VERIFIKASI
          </Text>
        </View>
      </View>

      <View style={[styles.footerRow, { paddingTop: 8 * scale }]}>
        <Text
          style={[
            styles.footerText,
            { fontSize: 6.5 * scale, lineHeight: 8 * scale, letterSpacing: 1.2 * scale },
          ]}
        >
          SISTEM INFORMASI PERPUSTAKAAN · KELOMPOK ATEKU
        </Text>
        <View style={styles.diamonds}>
          {[0, 1, 2].map((item) => (
            <View
              key={item}
              style={[
                styles.diamond,
                {
                  width: 5 * scale,
                  height: 5 * scale,
                  marginLeft: 5 * scale,
                  borderWidth: 1,
                },
              ]}
            />
          ))}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
    alignSelf: 'center',
    overflow: 'hidden',
    backgroundColor: '#fbf6eb',
    borderWidth: 1,
    borderColor: colors.accent,
  },
  accentBar: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    backgroundColor: colors.accent,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logo: {
    alignItems: 'center',
    justifyContent: 'center',
    borderColor: colors.accent,
  },
  logoText: {
    fontFamily: fonts.serif,
    color: colors.accent,
  },
  headerCopy: {
    flex: 1,
  },
  brand: {
    fontFamily: fonts.sansSemiBold,
    color: colors.accent,
    textTransform: 'uppercase',
  },
  cardKind: {
    fontFamily: fonts.sans,
    color: colors.ink,
    opacity: 0.55,
    textTransform: 'uppercase',
    marginTop: 2,
  },
  main: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 6,
  },
  details: {
    flex: 1,
    minWidth: 0,
  },
  name: {
    fontFamily: fonts.serifItalic,
    color: colors.ink,
    letterSpacing: -0.3,
  },
  label: {
    fontFamily: fonts.sans,
    color: colors.accent,
    textTransform: 'uppercase',
  },
  idValue: {
    fontFamily: fonts.sansMedium,
    color: colors.ink,
    letterSpacing: 0.8,
    marginTop: 1,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  metaCell: {
    flexShrink: 1,
  },
  metaValue: {
    fontFamily: fonts.sans,
    color: colors.ink,
    marginTop: 2,
  },
  statusPill: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.accent,
    backgroundColor: colors.paper,
  },
  dot: {
    backgroundColor: colors.accent,
  },
  statusText: {
    fontFamily: fonts.sansMedium,
    color: colors.accent,
    textTransform: 'uppercase',
  },
  qrColumn: {
    alignItems: 'center',
  },
  qrFrame: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: colors.rule,
  },
  qrLabel: {
    fontFamily: fonts.sans,
    color: colors.ink,
    opacity: 0.55,
    textTransform: 'uppercase',
    textAlign: 'center',
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: colors.rule,
  },
  footerText: {
    fontFamily: fonts.sans,
    color: colors.ink,
    opacity: 0.45,
    textTransform: 'uppercase',
    flexShrink: 1,
  },
  diamonds: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  diamond: {
    borderColor: colors.accent,
    transform: [{ rotate: '45deg' }],
    opacity: 0.65,
  },
});