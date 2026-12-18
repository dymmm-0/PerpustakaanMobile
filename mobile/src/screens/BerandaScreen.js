import { Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { useAuth } from '../context/AuthContext';
import useResource from '../hooks/useResource';
import { api } from '../services/api';
import { colors, layout, shadows, text } from '../theme/tokens';
import {
  borrowingProgressLabel,
  greetingNow,
  loanProgress,
} from '../utils/format';
import BookCover from '../components/BookCover';
import BookStrip from '../components/BookStrip';
import BookRow from '../components/BookRow';
import ProgressRule from '../components/ProgressRule';
import {
  Em,
  EmptyState,
  Notice,
  Overline,
  ScrollTitle,
  Screen,
  SectionTitle,
  Skeleton,
  Subtitle,
  TextAction,
} from '../components/ui';

export default function BerandaScreen({ navigation }) {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const { data, loading, refreshing, error, reload } = useResource(() => api.dashboard());

  const summary = data?.summary;
  const highlight = data?.highlight_loan;
  const latest = data?.latest_books || [];
  const stripBooks = latest.slice(0, 3);
  const shelfBooks = latest.slice(3, 6);

  const openBook = (book) => navigation.navigate('DetailBuku', { isbn: book.isbn });

  const openHighlight = () => {
    if (!highlight) return;
    if (isAdmin) {
      navigation.navigate('Pinjaman');
      return;
    }
    navigation.navigate('DetailBuku', { isbn: highlight.isbn });
  };

  return (
    <Screen
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={reload}
          tintColor={colors.accent}
          colors={[colors.accent]}
        />
      }
    >
      <Overline>{greetingNow()}</Overline>
      <ScrollTitle variant="display" style={styles.title}>
        Selamat datang,{'\n'}
        <Em>{user?.name || 'Pembaca'}</Em>
      </ScrollTitle>
      <Subtitle style={styles.subtitle}>
        {isAdmin ? 'Ruang kerja pengelola koleksi.' : 'Rak dan pinjamanmu hari ini.'}
      </Subtitle>

      {error && !data ? (
        <>
          <Notice message={error} kind="error" />
          <TextAction label="Coba lagi" onPress={reload} />
        </>
      ) : null}

      {loading && !data ? (
        <BerandaSkeleton />
      ) : (
        <>
          {highlight ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Peminjaman ${highlight.title}`}
              onPress={openHighlight}
              style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
            >
              <BookCover book={highlight} shadow="card" width={64} height={90} />
              <View style={styles.cardInfo}>
                <View>
                  <Overline accent>
                    {highlight.status === 'menunggu'
                      ? 'MENUNGGU PERSETUJUAN'
                      : 'PEMINJAMAN AKTIF'}
                  </Overline>
                  <Text style={[text.cardTitle, styles.cardTitle]} numberOfLines={2}>
                    {highlight.title}
                  </Text>
                  <Text style={styles.cardAuthor} numberOfLines={1}>{highlight.author}</Text>
                </View>
                <View>
                  <ProgressRule
                    percent={highlight.status === 'disetujui'
                      ? loanProgress(highlight.borrow_date, highlight.due_date)
                      : 0}
                    style={styles.progress}
                  />
                  <Text style={styles.progressLabel} numberOfLines={2}>
                    {borrowingProgressLabel(highlight)}
                  </Text>
                </View>
              </View>
            </Pressable>
          ) : (
            <View style={[styles.card, styles.emptyCard]}>
              <View>
                <Overline accent>{isAdmin ? 'PEMINJAMAN' : 'MULAI MEMBACA'}</Overline>
                <Text style={[text.cardTitle, styles.cardTitle]}>
                  {isAdmin ? 'Belum ada pengajuan menunggu.' : 'Belum ada peminjaman aktif.'}
                </Text>
                <Text style={[text.body, styles.emptyBody]}>
                  {isAdmin
                    ? 'Pengajuan anggota akan muncul di sini.'
                    : 'Pilih buku dari katalog untuk mulai meminjam.'}
                </Text>
              </View>
              <TextAction
                label={isAdmin ? 'Lihat peminjaman' : 'Jelajahi katalog'}
                onPress={() => navigation.navigate(isAdmin ? 'Pinjaman' : 'Katalog')}
                style={styles.emptyAction}
              />
            </View>
          )}

          {summary ? (
            <View style={styles.stats}>
              <View style={[styles.stat, styles.statRule]}>
                <Overline>JUDUL</Overline>
                <Text style={styles.statValue}>{summary.total_titles}</Text>
              </View>
              <View style={[styles.stat, styles.statRule]}>
                <Overline>STOK</Overline>
                <Text style={styles.statValue}>{summary.total_stock}</Text>
              </View>
              <View style={styles.stat}>
                <Overline>{isAdmin ? 'MENUNGGU' : 'AKTIF'}</Overline>
                <Text style={styles.statValue}>
                  {isAdmin
                    ? summary.pending_count
                    : summary.pending_count + summary.approved_count}
                </Text>
              </View>
            </View>
          ) : null}

          <View style={styles.section}>
            <SectionTitle style={styles.sectionTitle}>Buku terbaru</SectionTitle>
            {stripBooks.length ? (
              <BookStrip books={stripBooks} onPressBook={openBook} />
            ) : (
              <EmptyState
                title="Rak masih kosong."
                message={isAdmin ? 'Tambahkan buku dari katalog.' : 'Belum ada koleksi yang bisa dibaca.'}
              />
            )}
          </View>

          {shelfBooks.length ? (
            <View style={styles.section}>
              <SectionTitle style={styles.sectionTitle}>Di rak</SectionTitle>
              {shelfBooks.map((book, index) => (
                <BookRow
                  key={book.isbn}
                  book={book}
                  index={index}
                  first={index === 0}
                  onPress={() => openBook(book)}
                />
              ))}
            </View>
          ) : null}
        </>
      )}
    </Screen>
  );
}

function BerandaSkeleton() {
  return (
    <View>
      <View style={[styles.card, styles.skeletonCard]}>
        <Skeleton width={64} height={90} />
        <View style={styles.skeletonInfo}>
          <Skeleton width="55%" height={10} />
          <Skeleton width="90%" height={18} style={{ marginTop: 10 }} />
          <Skeleton width="45%" height={10} style={{ marginTop: 10 }} />
          <Skeleton width="100%" height={2} style={{ marginTop: 18 }} />
          <Skeleton width="65%" height={10} style={{ marginTop: 8 }} />
        </View>
      </View>
      <View style={styles.stats}>
        {[0, 1, 2].map((item) => (
          <View key={item} style={[styles.stat, item < 2 && styles.statRule]}>
            <Skeleton width={44} height={9} />
            <Skeleton width={32} height={24} style={{ marginTop: 8 }} />
          </View>
        ))}
      </View>
      <Skeleton width={80} height={16} style={{ marginTop: 26 }} />
      <View style={styles.skeletonStrip}>
        {[0, 1, 2].map((item) => (
          <View key={item} style={{ width: 90 }}>
            <Skeleton width={90} height={135} />
            <Skeleton width={72} height={12} style={{ marginTop: 8 }} />
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  title: {
    marginTop: 4,
    marginBottom: 18,
  },
  subtitle: {
    marginTop: -14,
    marginBottom: 18,
  },
  card: {
    backgroundColor: colors.paper2,
    borderRadius: 14,
    padding: layout.cardPad,
    flexDirection: 'row',
    gap: layout.cardGap,
    marginBottom: layout.stack,
  },
  emptyCard: {
    flexDirection: 'column',
    justifyContent: 'space-between',
    minHeight: 132,
  },
  cardPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.985 }],
  },
  cardInfo: {
    flex: 1,
    justifyContent: 'space-between',
  },
  cardTitle: {
    marginTop: 4,
  },
  cardAuthor: {
    fontFamily: 'IBMPlexSans_400Regular',
    fontSize: 10,
    lineHeight: 14,
    color: colors.ink,
    opacity: 0.6,
    marginTop: 4,
  },
  progress: {
    marginTop: 8,
  },
  progressLabel: {
    fontFamily: 'EBGaramond_400Regular_Italic',
    fontSize: 10,
    lineHeight: 14,
    color: colors.ink,
    opacity: 0.55,
    marginTop: 4,
  },
  emptyBody: {
    marginTop: 6,
    opacity: 0.6,
    fontSize: 12,
    lineHeight: 18,
  },
  emptyAction: {
    marginTop: 4,
  },
  stats: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: colors.rule,
    paddingVertical: 14,
    marginBottom: layout.stack,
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
    fontFamily: 'EBGaramond_400Regular',
    fontSize: 24,
    lineHeight: 28,
    color: colors.ink,
    marginTop: 2,
  },
  section: {
    marginBottom: 22,
  },
  sectionTitle: {
    marginBottom: 10,
  },
  skeletonCard: {
    ...shadows.card,
  },
  skeletonInfo: {
    flex: 1,
  },
  skeletonStrip: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 10,
  },
});