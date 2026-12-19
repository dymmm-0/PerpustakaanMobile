import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, fonts, layout, text } from '../../theme/tokens';
import GuestHeader, { GUEST_WIDE } from '../../components/GuestHeader';
import {
  Divider,
  Em,
  Overline,
  ScrollTitle,
  SectionTitle,
  Subtitle,
} from '../../components/ui';

// Isi data resmi pengelola di sini agar tampil di halaman Tentang.
const CONTACT = {
  manager: 'Kelompok ATEKU',
  email: '',
  phone: '',
  address: '',
  hours: '',
};

const FUNCTIONS = [
  'Menghimpun dan mengelola koleksi buku perpustakaan.',
  'Memudahkan penelusuran koleksi berdasarkan judul, penulis, dan kategori.',
  'Mencatat pengajuan, persetujuan, dan pengembalian peminjaman buku.',
  'Membuka akses informasi katalog untuk siapa saja tanpa harus masuk.',
];

const SERVICES = [
  'Penelusuran katalog publik dengan filter kategori.',
  'Pengajuan peminjaman bagi anggota yang sudah masuk.',
  'Pemantauan status dan riwayat peminjaman anggota.',
  'Pengelolaan koleksi, kategori, dan sirkulasi oleh admin.',
];

const PROCEDURE = [
  'Daftar akun atau masuk sebagai anggota.',
  'Cari buku di katalog dan buka detail untuk memastikan stok tersedia.',
  'Tekan AJUKAN PEMINJAMAN. Satu eksemplar stok dipotong dan pengajuan berstatus menunggu.',
  'Tunggu persetujuan admin. Jatuh tempo 7 hari sejak pengajuan dibuat.',
  'Kembalikan buku; admin menandai dikembalikan dan stok tersedia lagi di katalog.',
];

const CONTACT_ROWS = [
  { label: 'Pengelola', value: CONTACT.manager },
  { label: 'Email', value: CONTACT.email },
  { label: 'Telepon', value: CONTACT.phone },
  { label: 'Alamat', value: CONTACT.address },
  { label: 'Jam layanan', value: CONTACT.hours },
];

export default function TentangScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const wide = width >= GUEST_WIDE;

  return (
    <View style={styles.screen}>
      <GuestHeader navigation={navigation} active="Tentang" />
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={[styles.content, { paddingBottom: layout.screenBottom + insets.bottom }]}>
          <Overline>TENTANG</Overline>
          <ScrollTitle style={styles.title}>
            Tentang <Em>perpustakaan</Em>.
          </ScrollTitle>
          <Subtitle style={styles.subtitle}>
            Profil singkat, layanan, dan prosedur peminjaman.
          </Subtitle>

          <Divider solid style={styles.rule} />

          <View style={styles.section}>
            <SectionTitle>Profil singkat</SectionTitle>
            <Text style={[text.body, styles.paragraph]}>
              Perpustakaan ATEKU dikelola oleh Kelompok ATEKU sebagai layanan koleksi buku
              dan sirkulasi peminjaman. Sistem informasi ini menyatukan katalog publik,
              keanggotaan, dan pengelolaan perpustakaan dalam satu tempat.
            </Text>
          </View>

          <View style={[styles.columns, wide && styles.columnsWide]}>
            <View style={styles.column}>
              <SectionTitle>Tujuan dan fungsi</SectionTitle>
              <View style={styles.list}>
                {FUNCTIONS.map((item, index) => (
                  <ListRow key={item} index={index} text={item} />
                ))}
              </View>
            </View>
            <View style={styles.column}>
              <SectionTitle>Layanan</SectionTitle>
              <View style={styles.list}>
                {SERVICES.map((item, index) => (
                  <ListRow key={item} index={index} text={item} />
                ))}
              </View>
            </View>
          </View>

          <View style={styles.section}>
            <SectionTitle>Prosedur peminjaman</SectionTitle>
            <View style={styles.procedure}>
              {PROCEDURE.map((item, index) => (
                <View key={item} style={styles.procedureRow}>
                  <Text style={styles.procedureNumber}>
                    {String(index + 1).padStart(2, '0')}
                  </Text>
                  <Text style={[text.note, styles.procedureText]}>{item}</Text>
                </View>
              ))}
            </View>
          </View>

          <View style={styles.section}>
            <SectionTitle>Kontak dan pengelola</SectionTitle>
            <Subtitle style={styles.contactNote}>
              Data kontak resmi dapat dilengkapi pengelola perpustakaan.
            </Subtitle>
            <View style={styles.contactTable}>
              {CONTACT_ROWS.map((row) => (
                <View key={row.label} style={styles.contactRow}>
                  <Text style={[text.label, styles.contactLabel]}>{row.label}</Text>
                  <Text style={[styles.contactValue, !row.value && styles.contactEmpty]}>
                    {row.value || 'Belum diisi'}
                  </Text>
                </View>
              ))}
            </View>
          </View>

          <View style={styles.footer}>
            <Text style={styles.footerBrand}>PERPUSTAKAAN ATEKU</Text>
            <Text style={styles.footerMeta}>
              Sistem Informasi Perpustakaan · Kelompok ATEKU
            </Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

function ListRow({ index, text: copy }) {
  return (
    <View style={styles.listRow}>
      <Text style={styles.listNumber}>{String(index + 1).padStart(2, '0')}</Text>
      <Text style={[text.note, styles.listText]}>{copy}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.paper,
  },
  content: {
    width: '100%',
    maxWidth: 900,
    alignSelf: 'center',
    paddingHorizontal: layout.screenX,
    paddingTop: 28,
  },
  title: {
    marginTop: 6,
  },
  subtitle: {
    marginTop: 4,
    opacity: 0.55,
  },
  rule: {
    marginVertical: 22,
  },
  section: {
    marginBottom: 26,
  },
  paragraph: {
    marginTop: 8,
    opacity: 0.78,
  },
  columns: {
    gap: 24,
    marginBottom: 6,
  },
  columnsWide: {
    flexDirection: 'row',
    gap: 36,
  },
  column: {
    flex: 1,
  },
  list: {
    marginTop: 8,
    borderTopWidth: 1,
    borderTopColor: colors.rule,
  },
  listRow: {
    flexDirection: 'row',
    gap: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.rule,
  },
  listNumber: {
    fontFamily: fonts.serifItalic,
    fontSize: 12,
    lineHeight: 18,
    color: colors.accent,
    width: 20,
  },
  listText: {
    flex: 1,
    opacity: 0.78,
  },
  procedure: {
    marginTop: 8,
    borderTopWidth: 1,
    borderTopColor: colors.ruleSolid,
  },
  procedureRow: {
    flexDirection: 'row',
    gap: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderStyle: 'dashed',
    borderBottomColor: colors.ruleDashed,
  },
  procedureNumber: {
    fontFamily: fonts.serifItalic,
    fontSize: 13,
    lineHeight: 20,
    color: colors.accent,
    width: 22,
  },
  procedureText: {
    flex: 1,
    opacity: 0.78,
  },
  contactNote: {
    marginTop: 4,
    marginBottom: 12,
    opacity: 0.55,
  },
  contactTable: {
    borderTopWidth: 1,
    borderTopColor: colors.rule,
  },
  contactRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.rule,
  },
  contactLabel: {
    opacity: 0.55,
  },
  contactValue: {
    fontFamily: fonts.serif,
    fontSize: 15,
    lineHeight: 19,
    color: colors.ink,
    textAlign: 'right',
    flex: 1,
  },
  contactEmpty: {
    fontFamily: fonts.serifItalic,
    opacity: 0.45,
  },
  footer: {
    borderTopWidth: 1,
    borderTopColor: colors.ruleSolid,
    paddingTop: 18,
    paddingBottom: 8,
    gap: 3,
  },
  footerBrand: {
    fontFamily: fonts.sansMedium,
    fontSize: 10,
    lineHeight: 14,
    letterSpacing: 2,
    color: colors.ink,
  },
  footerMeta: {
    fontFamily: fonts.sans,
    fontSize: 10,
    lineHeight: 15,
    color: colors.ink,
    opacity: 0.5,
  },
});
