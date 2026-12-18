import { useState } from 'react';
import {
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import useResource from '../hooks/useResource';
import { api } from '../services/api';
import { colors, layout, text } from '../theme/tokens';
import BorrowingItem from '../components/BorrowingItem';
import {
  Em,
  EmptyState,
  Notice,
  Overline,
  PaperButton,
  PaperModal,
  ScrollTitle,
  Skeleton,
  Subtitle,
  TextAction,
} from '../components/ui';

const ACTION_COPY = {
  disetujui: {
    title: 'Setujui peminjaman?',
    body: 'Peminjaman akan disetujui. Stok sudah dipotong saat pengajuan dibuat.',
    toast: 'Peminjaman disetujui.',
    button: 'Setujui',
  },
  ditolak: {
    title: 'Tolak pengajuan?',
    body: 'Pengajuan ditolak dan satu eksemplar stok dikembalikan ke katalog.',
    toast: 'Pengajuan ditolak. Stok dikembalikan.',
    button: 'Tolak',
  },
  dikembalikan: {
    title: 'Tandai dikembalikan?',
    body: 'Buku dicatat sudah kembali dan satu eksemplar stok dikembalikan ke katalog.',
    toast: 'Buku ditandai sudah dikembalikan.',
    button: 'Tandai kembali',
  },
};

export default function PeminjamanScreen({ navigation }) {
  const { user } = useAuth();
  const { showToast } = useToast();
  const isAdmin = user?.role === 'admin';
  const insets = useSafeAreaInsets();
  const { data, loading, refreshing, error, reload, refetch } = useResource(() => api.getBorrowings());

  const [confirm, setConfirm] = useState(null);
  const [modalError, setModalError] = useState('');
  const [busy, setBusy] = useState(false);

  const borrowings = data?.borrowings || [];
  const pending = borrowings.filter((item) => item.status === 'menunggu').length;
  const approved = borrowings.filter((item) => item.status === 'disetujui').length;

  const askAction = (status, item) => {
    setModalError('');
    setConfirm({ status, item });
  };

  const submitAction = async () => {
    if (!confirm) return;
    setBusy(true);
    setModalError('');
    try {
      await api.updateBorrowing(confirm.item.id, confirm.status);
      const copy = ACTION_COPY[confirm.status];
      setConfirm(null);
      showToast(copy.toast);
      refetch();
    } catch (err) {
      setModalError(err.message || 'Status peminjaman gagal diperbarui.');
    } finally {
      setBusy(false);
    }
  };

  const copy = confirm ? ACTION_COPY[confirm.status] : null;

  const header = (
    <View>
      <Overline>{isAdmin ? 'SIRKULASI' : 'RIWAYAT'}</Overline>
      <ScrollTitle style={styles.title}>Peminjaman<Em>.</Em></ScrollTitle>
      <Subtitle style={styles.subtitle}>
        {borrowings.length
          ? `${pending} menunggu · ${approved} disetujui · ${borrowings.length} total`
          : isAdmin
            ? 'Belum ada pengajuan dari anggota.'
            : 'Belum ada pengajuan peminjaman.'}
      </Subtitle>
      <Notice message={error} kind="error" />
      {loading && data ? <Skeleton width={110} height={10} style={styles.loading} /> : null}
    </View>
  );

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <FlatList
        data={borrowings}
        keyExtractor={(item) => String(item.id)}
        style={styles.list}
        contentContainerStyle={[
          styles.content,
          { paddingBottom: layout.screenBottom + insets.bottom },
        ]}
        ListHeaderComponent={header}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={reload}
            tintColor={colors.accent}
            colors={[colors.accent]}
          />
        }
        renderItem={({ item }) => (
          <BorrowingItem
            item={item}
            isAdmin={isAdmin}
            busy={busy && confirm?.item?.id === item.id}
            onPress={() => navigation.navigate('DetailBuku', { isbn: item.isbn })}
            onAction={askAction}
          />
        )}
        ListEmptyComponent={
          loading && !data ? (
            <ListSkeleton />
          ) : error && !data ? (
            <TextAction label="Coba lagi" onPress={reload} style={styles.retry} />
          ) : (
            <EmptyState
              title={isAdmin ? 'Belum ada peminjaman.' : 'Belum ada riwayat peminjaman.'}
              message={
                isAdmin
                  ? 'Pengajuan anggota akan muncul di sini untuk disetujui atau ditolak.'
                  : 'Ajukan peminjaman dari halaman detail buku.'
              }
            />
          )
        }
      />

      <PaperModal
        visible={Boolean(confirm)}
        onClose={() => !busy && setConfirm(null)}
        title={copy?.title || 'Ubah status'}
        actions={
          <View style={styles.modalButtons}>
            <PaperButton
              label="Batal"
              variant="secondary"
              style={styles.modalButton}
              disabled={busy}
              onPress={() => setConfirm(null)}
            />
            <PaperButton
              label={copy?.button || 'Simpan'}
              style={styles.modalButton}
              loading={busy}
              onPress={submitAction}
            />
          </View>
        }
      >
        <Text style={[text.quote, styles.modalBook]}>
          {confirm?.item?.title}
        </Text>
        {isAdmin && confirm?.item ? (
          <Text style={styles.modalMember}>
            {confirm.item.user_name} · {confirm.item.user_email}
          </Text>
        ) : null}
        <Text style={[text.body, styles.modalBody]}>{copy?.body}</Text>
        <Notice message={modalError} kind="error" />
      </PaperModal>
    </SafeAreaView>
  );
}

function ListSkeleton() {
  return (
    <View>
      {[0, 1, 2].map((item) => (
        <View key={item} style={styles.skeletonItem}>
          <Skeleton width="45%" height={9} />
          <Skeleton width="88%" height={18} style={{ marginTop: 10 }} />
          <Skeleton width="42%" height={10} style={{ marginTop: 8 }} />
          <Skeleton width="65%" height={9} style={{ marginTop: 10 }} />
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.paper,
  },
  list: {
    width: '100%',
    maxWidth: layout.maxWidth,
    alignSelf: 'center',
  },
  content: {
    paddingHorizontal: layout.screenX,
    paddingTop: layout.screenTop,
  },
  title: {
    marginTop: 4,
  },
  subtitle: {
    marginTop: 4,
    marginBottom: 18,
  },
  loading: {
    marginTop: -8,
    marginBottom: 12,
  },
  retry: {
    alignSelf: 'flex-start',
  },
  skeletonItem: {
    borderLeftWidth: 3,
    borderLeftColor: colors.paper2,
    backgroundColor: colors.accentTint,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 12,
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 10,
  },
  modalButton: {
    flex: 1,
  },
  modalBook: {
    marginBottom: 4,
  },
  modalMember: {
    ...text.meta,
    fontSize: 10,
    opacity: 0.55,
    marginBottom: 8,
  },
  modalBody: {
    marginBottom: 16,
    opacity: 0.75,
  },
});