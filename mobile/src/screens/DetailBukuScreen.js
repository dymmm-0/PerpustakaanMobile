import { useState } from 'react';
import { Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import useResource from '../hooks/useResource';
import { api } from '../services/api';
import { colors, layout, text } from '../theme/tokens';
import { addDaysIso, formatDate, todayIso } from '../utils/format';
import BookCover from '../components/BookCover';
import {
  Divider,
  Em,
  Notice,
  Overline,
  PaperButton,
  PaperModal,
  Screen,
  ScrollTitle,
  Skeleton,
  TextAction,
} from '../components/ui';

export default function DetailBukuScreen({ navigation, route }) {
  const { isbn } = route.params;
  const { user } = useAuth();
  const { showToast } = useToast();
  const isAdmin = user?.role === 'admin';
  const isGuest = !user;
  const { data: book, loading, refreshing, error, reload } = useResource(() => api.getBook(isbn));

  const [borrowOpen, setBorrowOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [modalError, setModalError] = useState('');
  const [busy, setBusy] = useState(false);

  const submitBorrow = async () => {
    setBusy(true);
    setModalError('');
    try {
      await api.createBorrowing(book.isbn);
      setBorrowOpen(false);
      showToast('Pengajuan peminjaman berhasil dikirim. Menunggu persetujuan admin.');
      navigation.navigate('MainTabs', { screen: 'Pinjaman' });
    } catch (err) {
      setModalError(err.message || 'Pengajuan peminjaman gagal.');
    } finally {
      setBusy(false);
    }
  };

  const confirmDelete = async () => {
    setBusy(true);
    setModalError('');
    try {
      await api.deleteBook(book.isbn);
      setDeleteOpen(false);
      showToast('Buku berhasil dihapus.');
      navigation.goBack();
    } catch (err) {
      setModalError(err.message || 'Buku gagal dihapus.');
    } finally {
      setBusy(false);
    }
  };

  const toolbar = (
    <View style={styles.toolbar}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Kembali"
        hitSlop={8}
        onPress={() => navigation.goBack()}
        style={({ pressed }) => [styles.toolSide, pressed && styles.pressed]}
      >
        <Text style={styles.backGlyph}>←</Text>
      </Pressable>
      <Text style={styles.toolbarMeta}>DETAIL BUKU</Text>
      {isAdmin && book ? (
        <TextAction
          label="Edit"
          onPress={() => navigation.navigate('FormBuku', { isbn: book.isbn })}
          style={styles.toolAction}
        />
      ) : (
        <View style={styles.toolSide} />
      )}
    </View>
  );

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
      {toolbar}

      {error && !book ? (
        <>
          <Notice message={error} kind="error" />
          <TextAction label="Coba lagi" onPress={reload} />
        </>
      ) : null}

      {loading && !book ? <DetailSkeleton /> : null}

      {book ? (
        <>
          <View style={styles.hero}>
            <BookCover book={book} shadow="card" width={104} height={156} />
            <View style={styles.heroInfo}>
              <Overline accent>{book.category_name}</Overline>
              <ScrollTitle style={styles.bookTitle}>{book.title}</ScrollTitle>
              <Text style={styles.author}>{book.author}</Text>
              <Text style={styles.byline}>{book.publisher} · {book.year}</Text>
              <Text style={[text.price, styles.stock]}>
                {book.stock > 0 ? `Stok ${book.stock}` : 'Stok habis'}
              </Text>
            </View>
          </View>

          <Divider solid style={styles.rule} />

          <View style={styles.metaTable}>
            <MetaRow label="ISBN" value={book.isbn} />
            <MetaRow label="Penulis" value={book.author} />
            <MetaRow label="Penerbit" value={book.publisher} />
            <MetaRow label="Tahun terbit" value={String(book.year)} />
            <MetaRow label="Kategori" value={book.category_name} />
            <MetaRow
              label="Stok tersedia"
              value={book.stock > 0 ? `${book.stock} eksemplar` : 'Habis'}
              accent={book.stock < 1}
            />
          </View>

          {isAdmin ? (
            <View style={styles.actions}>
              <PaperButton
                label="Edit buku"
                onPress={() => navigation.navigate('FormBuku', { isbn: book.isbn })}
              />
              <PaperButton
                label="Hapus buku"
                variant="danger"
                onPress={() => {
                  setModalError('');
                  setDeleteOpen(true);
                }}
              />
            </View>
          ) : (
            <View style={styles.actions}>
              <PaperButton
                label={book.stock > 0 ? 'Ajukan peminjaman' : 'Stok habis'}
                disabled={book.stock < 1}
                onPress={() => {
                  if (isGuest) {
                    navigation.navigate('Login', { reason: 'borrow' });
                    return;
                  }
                  setModalError('');
                  setBorrowOpen(true);
                }}
              />
              <Text style={styles.hint}>
                {isGuest
                  ? 'Masuk sebagai anggota untuk mengajukan peminjaman. Jatuh tempo 7 hari sejak pengajuan.'
                  : 'Jatuh tempo 7 hari sejak pengajuan. Stok dipotong saat pengajuan disimpan.'}
              </Text>
            </View>
          )}
        </>
      ) : null}

      <PaperModal
        visible={borrowOpen}
        onClose={() => !busy && setBorrowOpen(false)}
        title="Ajukan peminjaman."
        actions={
          <View style={styles.modalButtons}>
            <PaperButton
              label="Batal"
              variant="secondary"
              style={styles.modalButton}
              disabled={busy}
              onPress={() => setBorrowOpen(false)}
            />
            <PaperButton
              label="Ajukan"
              style={styles.modalButton}
              loading={busy}
              onPress={submitBorrow}
            />
          </View>
        }
      >
        <Text style={[text.quote, styles.modalBook]}>{book?.title}</Text>
        <Text style={[text.body, styles.modalBody]}>
          Stok akan dipotong satu eksemplar saat pengajuan dikirim. Admin akan menyetujui atau menolak pengajuan.
        </Text>
        <View style={styles.dateRow}>
          <View style={styles.dateCell}>
            <Overline>Tanggal pinjam</Overline>
            <Text style={styles.dateValue}>{formatDate(todayIso())}</Text>
          </View>
          <View style={styles.dateCell}>
            <Overline>Jatuh tempo</Overline>
            <Text style={styles.dateValue}>{formatDate(addDaysIso(7))}</Text>
          </View>
        </View>
        <Notice message={modalError} kind="error" />
      </PaperModal>

      <PaperModal
        visible={deleteOpen}
        onClose={() => !busy && setDeleteOpen(false)}
        title="Hapus buku?"
        actions={
          <View style={styles.modalButtons}>
            <PaperButton
              label="Batal"
              variant="secondary"
              style={styles.modalButton}
              disabled={busy}
              onPress={() => setDeleteOpen(false)}
            />
            <PaperButton
              label="Hapus"
              variant="danger"
              style={styles.modalButton}
              loading={busy}
              onPress={confirmDelete}
            />
          </View>
        }
      >
        <Text style={[text.body, styles.modalBody]}>
          <Em>{book?.title}</Em> akan dihapus dari katalog. Buku yang sudah memiliki riwayat peminjaman tidak dapat dihapus.
        </Text>
        <Notice message={modalError} kind="error" />
      </PaperModal>
    </Screen>
  );
}

function MetaRow({ label, value, accent = false }) {
  return (
    <View style={styles.metaRow}>
      <Text style={[text.label, styles.metaLabel]}>{label}</Text>
      <Text style={[styles.metaValue, accent && styles.accentValue]}>{value}</Text>
    </View>
  );
}

function DetailSkeleton() {
  return (
    <View>
      <View style={styles.hero}>
        <Skeleton width={104} height={156} />
        <View style={styles.heroInfo}>
          <Skeleton width={70} height={10} />
          <Skeleton width="92%" height={24} style={{ marginTop: 10 }} />
          <Skeleton width="70%" height={24} style={{ marginTop: 6 }} />
          <Skeleton width="50%" height={10} style={{ marginTop: 12 }} />
          <Skeleton width="65%" height={10} style={{ marginTop: 8 }} />
        </View>
      </View>
      <Skeleton width="100%" height={1} style={{ marginVertical: 22 }} />
      {[0, 1, 2, 3, 4].map((item) => (
        <Skeleton key={item} width="100%" height={14} style={{ marginBottom: 16 }} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  toolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 18,
    minHeight: 44,
  },
  toolSide: {
    width: 64,
    minHeight: 44,
    alignItems: 'flex-start',
    justifyContent: 'center',
  },
  toolAction: {
    width: 64,
    alignItems: 'flex-end',
  },
  backGlyph: {
    fontFamily: 'IBMPlexSans_400Regular',
    fontSize: 18,
    lineHeight: 22,
    color: colors.ink,
    opacity: 0.65,
  },
  pressed: {
    opacity: 0.5,
  },
  toolbarMeta: {
    ...text.meta,
    fontSize: 10,
    letterSpacing: 2,
    textTransform: 'uppercase',
    opacity: 0.55,
    flex: 1,
    textAlign: 'center',
  },
  hero: {
    flexDirection: 'row',
    gap: 18,
    alignItems: 'flex-start',
  },
  heroInfo: {
    flex: 1,
    paddingTop: 2,
  },
  bookTitle: {
    fontSize: 24,
    lineHeight: 26,
    marginTop: 6,
  },
  author: {
    ...text.subtitle,
    fontFamily: 'IBMPlexSans_400Regular',
    fontSize: 11,
    opacity: 0.65,
    marginTop: 8,
  },
  byline: {
    ...text.meta,
    opacity: 0.55,
    marginTop: 4,
  },
  stock: {
    marginTop: 10,
  },
  rule: {
    marginVertical: 22,
  },
  metaTable: {
    marginBottom: 8,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.rule,
  },
  metaLabel: {
    opacity: 0.55,
    flexShrink: 0,
  },
  metaValue: {
    fontFamily: 'EBGaramond_400Regular',
    fontSize: 15,
    lineHeight: 19,
    color: colors.ink,
    textAlign: 'right',
    flex: 1,
  },
  accentValue: {
    color: colors.accent,
  },
  actions: {
    marginTop: 18,
    gap: 10,
  },
  hint: {
    ...text.subtitle,
    fontSize: 10,
    lineHeight: 15,
    opacity: 0.55,
    marginTop: 2,
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 10,
  },
  modalButton: {
    flex: 1,
  },
  modalBook: {
    marginBottom: 8,
  },
  modalBody: {
    marginBottom: 16,
    opacity: 0.75,
  },
  dateRow: {
    flexDirection: 'row',
    gap: 16,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: colors.rule,
    paddingVertical: 12,
    marginBottom: 16,
  },
  dateCell: {
    flex: 1,
  },
  dateValue: {
    fontFamily: 'EBGaramond_400Regular',
    fontSize: 16,
    lineHeight: 20,
    color: colors.ink,
    marginTop: 4,
  },
});