import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import useResource from '../../hooks/useResource';
import { api } from '../../services/api';
import { colors, fonts, layout, text } from '../../theme/tokens';
import GuestHeader, { GUEST_WIDE } from '../../components/GuestHeader';
import BookStrip from '../../components/BookStrip';
import {
  Em,
  EmptyState,
  Notice,
  Overline,
  PaperButton,
  SectionTitle,
  Skeleton,
  Subtitle,
  TextAction,
} from '../../components/ui';

const STEPS = [
  {
    title: 'Cari buku',
    body: 'Telusuri katalog berdasarkan judul, penulis, atau kategori.',
  },
  {
    title: 'Ajukan pinjam',
    body: 'Masuk sebagai anggota, buka detail buku, lalu ajukan peminjaman.',
  },
  {
    title: 'Menunggu persetujuan',
    body: 'Admin menyetujui atau menolak pengajuan. Jatuh tempo 7 hari sejak diajukan.',
  },
  {
    title: 'Kembalikan buku',
    body: 'Admin mencatat pengembalian dan stok tersedia kembali di katalog.',
  },
];

export default function GuestBerandaScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const wide = width >= GUEST_WIDE;

  const { data, loading, refreshing, error, reload } = useResource(async () => {
    const [bookData, categoryData] = await Promise.all([api.getBooks(), api.getCategories()]);
    return {
      books: bookData.books || [],
      categories: categoryData.categories || [],
    };
  });

  const books = data?.books || [];
  const categories = data?.categories || [];
  const latest = books.slice(0, 6);
  const totalStock = books.reduce((sum, book) => sum + (Number(book.stock) || 0), 0);

  const openBook = (book) => navigation.navigate('DetailBuku', { isbn: book.isbn });
  const openCategory = (category) =>
    navigation.navigate('Katalog', { categoryId: category.id, nonce: Date.now() });

  return (
    <View style={styles.screen}>
      <GuestHeader navigation={navigation} active="Beranda" />
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={reload}
            tintColor={colors.accent}
            colors={[colors.accent]}
          />
        }
      >
        <View style={[styles.content, { paddingBottom: layout.screenBottom + insets.bottom }]}>
          <View style={styles.hero}>
            <Overline accent>PERPUSTAKAAN · KELOMPOK ATEKU</Overline>
            <Text style={[text.display, styles.heroTitle]}>
              Temukan buku,{'\n'}
              <Em>perluas bacaan.</Em>
            </Text>
            <Text style={[text.body, styles.heroBody]}>
              Jelajahi koleksi Perpustakaan ATEKU tanpa perlu masuk. Lihat ketersediaan stok
              setiap judul, lalu ajukan peminjaman saat kamu siap menjadi anggota.
            </Text>
            <PaperButton
              label="Jelajahi katalog"
              onPress={() => navigation.navigate('Katalog')}
              style={wide ? styles.heroButtonWide : styles.heroButtonFull}
            />
          </View>

          {error && !data ? (
            <>
              <Notice message={error} kind="error" />
              <TextAction label="Coba lagi" onPress={reload} />
            </>
          ) : null}

          {loading && !data ? <HomeSkeleton /> : null}

          {data ? (
            <>
              <View style={styles.stats}>
                <StatCell label="JUDUL" value={books.length} rule />
                <StatCell label="KATEGORI" value={categories.length} rule />
                <StatCell label="EKSEMPLAR" value={totalStock} />
              </View>

              <View style={styles.section}>
                <View style={styles.sectionHead}>
                  <SectionTitle>Buku terbaru</SectionTitle>
                  <TextAction label="Lihat katalog" onPress={() => navigation.navigate('Katalog')} />
                </View>
                {latest.length ? (
                  <BookStrip books={latest} onPressBook={openBook} />
                ) : (
                  <EmptyState
                    title="Rak masih kosong."
                    message="Koleksi yang ditambahkan admin akan tampil di sini."
                  />
                )}
              </View>

              <View style={styles.section}>
                <SectionTitle>Kategori buku</SectionTitle>
                <Subtitle style={styles.sectionNote}>
                  Pilih kategori untuk langsung menyaring katalog.
                </Subtitle>
                {categories.length ? (
                  <View style={styles.categoryList}>
                    {categories.map((category) => (
                      <Pressable
                        key={category.id}
                        accessibilityRole="button"
                        accessibilityLabel={`Kategori ${category.category_name}, ${category.book_count} buku`}
                        onPress={() => openCategory(category)}
                        style={({ pressed }) => [
                          styles.categoryItem,
                          wide && styles.categoryItemWide,
                          pressed && styles.pressed,
                        ]}
                      >
                        <Text style={styles.categoryName}>{category.category_name}</Text>
                        <Text style={styles.categoryCount}>{category.book_count} BUKU</Text>
                      </Pressable>
                    ))}
                  </View>
                ) : (
                  <EmptyState
                    title="Belum ada kategori."
                    message="Kategori koleksi akan tampil setelah ditambahkan admin."
                  />
                )}
              </View>

              <View style={styles.section}>
                <SectionTitle>Layanan peminjaman</SectionTitle>
                <Text style={[text.note, styles.loanLead]}>
                  Peminjaman dilakukan dari halaman detail buku. Stok dipotong satu eksemplar
                  saat pengajuan dikirim, lalu dikembalikan bila pengajuan ditolak atau buku
                  sudah dikembalikan.
                </Text>
                <View style={[styles.steps, wide && styles.stepsWide]}>
                  {STEPS.map((step, index) => (
                    <View key={step.title} style={styles.step}>
                      <Text style={styles.stepNumber}>{String(index + 1).padStart(2, '0')}</Text>
                      <Text style={styles.stepTitle}>{step.title}</Text>
                      <Text style={styles.stepBody}>{step.body}</Text>
                    </View>
                  ))}
                </View>
                <PaperButton
                  label="Masuk untuk meminjam"
                  variant="secondary"
                  onPress={() => navigation.navigate('Login')}
                />
              </View>

              <View style={styles.footer}>
                <Text style={styles.footerBrand}>PERPUSTAKAAN ATEKU</Text>
                <Text style={styles.footerMeta}>
                  Sistem Informasi Perpustakaan · Kelompok ATEKU
                </Text>
                <TextAction
                  label="Tentang perpustakaan"
                  onPress={() => navigation.navigate('Tentang')}
                  style={styles.footerLink}
                />
              </View>
            </>
          ) : null}
        </View>
      </ScrollView>
    </View>
  );
}

function StatCell({ label, value, rule = false }) {
  return (
    <View style={[styles.stat, rule && styles.statRule]}>
      <Overline>{label}</Overline>
      <Text style={styles.statValue}>{value}</Text>
    </View>
  );
}

function HomeSkeleton() {
  return (
    <View>
      <Skeleton width="100%" height={72} style={styles.skeletonBlock} />
      <Skeleton width="70%" height={14} style={styles.skeletonBlock} />
      <View style={styles.stats}>
        {[0, 1, 2].map((item) => (
          <View key={item} style={[styles.stat, item < 2 && styles.statRule]}>
            <Skeleton width={54} height={9} />
            <Skeleton width={36} height={24} style={{ marginTop: 8 }} />
          </View>
        ))}
      </View>
      <Skeleton width={96} height={16} />
      <View style={styles.skeletonStrip}>
        {[0, 1, 2, 3].map((item) => (
          <View key={item} style={{ width: 90 }}>
            <Skeleton width={90} height={135} />
            <Skeleton width={70} height={11} style={{ marginTop: 8 }} />
          </View>
        ))}
      </View>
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
  hero: {
    paddingBottom: 28,
  },
  heroTitle: {
    marginTop: 8,
    marginBottom: 14,
  },
  heroBody: {
    maxWidth: 560,
    opacity: 0.75,
    fontSize: 15,
    lineHeight: 24,
    marginBottom: 20,
  },
  heroButtonFull: {
    width: '100%',
  },
  heroButtonWide: {
    alignSelf: 'flex-start',
    paddingHorizontal: 28,
  },
  stats: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: colors.ruleSolid,
    paddingVertical: 16,
    marginBottom: 30,
  },
  stat: {
    flex: 1,
    paddingHorizontal: 4,
  },
  statRule: {
    borderRightWidth: 1,
    borderRightColor: colors.rule,
    paddingRight: 12,
    marginRight: 12,
  },
  statValue: {
    fontFamily: fonts.serif,
    fontSize: 28,
    lineHeight: 32,
    color: colors.ink,
    marginTop: 4,
  },
  section: {
    marginBottom: 34,
  },
  sectionHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: 10,
  },
  sectionNote: {
    marginTop: 4,
    marginBottom: 12,
    opacity: 0.55,
  },
  categoryList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    borderTopWidth: 1,
    borderTopColor: colors.rule,
  },
  categoryItem: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: 12,
    minHeight: 48,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.rule,
  },
  categoryItemWide: {
    flexBasis: '46%',
    flexGrow: 1,
    paddingRight: 18,
  },
  categoryName: {
    fontFamily: fonts.serifItalic,
    fontSize: 17,
    lineHeight: 21,
    color: colors.ink,
  },
  categoryCount: {
    fontFamily: fonts.sans,
    fontSize: 9,
    lineHeight: 13,
    letterSpacing: 1.6,
    color: colors.ink,
    opacity: 0.5,
  },
  pressed: {
    opacity: 0.65,
  },
  loanLead: {
    marginTop: 6,
    marginBottom: 16,
    opacity: 0.7,
  },
  steps: {
    gap: 14,
    marginBottom: 20,
  },
  stepsWide: {
    flexDirection: 'row',
    gap: 20,
  },
  step: {
    flex: 1,
    borderTopWidth: 1,
    borderTopColor: colors.ruleSolid,
    paddingTop: 10,
  },
  stepNumber: {
    fontFamily: fonts.serifItalic,
    fontSize: 13,
    lineHeight: 17,
    color: colors.accent,
  },
  stepTitle: {
    fontFamily: fonts.serif,
    fontSize: 15,
    lineHeight: 19,
    color: colors.ink,
    marginTop: 2,
  },
  stepBody: {
    fontFamily: fonts.sans,
    fontSize: 10,
    lineHeight: 16,
    color: colors.ink,
    opacity: 0.6,
    marginTop: 4,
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
  footerLink: {
    alignSelf: 'flex-start',
    marginTop: 6,
  },
  skeletonBlock: {
    marginBottom: 14,
  },
  skeletonStrip: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 12,
  },
});
