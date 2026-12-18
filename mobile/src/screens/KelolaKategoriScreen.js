import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import useResource from '../hooks/useResource';
import { api } from '../services/api';
import { colors, text } from '../theme/tokens';
import {
  Em,
  EmptyState,
  Notice,
  Overline,
  PaperButton,
  PaperModal,
  Screen,
  ScrollTitle,
  Skeleton,
  Subtitle,
  TextAction,
  TextField,
} from '../components/ui';

export default function KelolaKategoriScreen({ navigation }) {
  const { user } = useAuth();
  const { showToast } = useToast();
  const isAdmin = user?.role === 'admin';
  const { data, loading, error, reload, refetch } = useResource(() => api.getCategories());

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [name, setName] = useState('');
  const [fieldError, setFieldError] = useState('');
  const [modalError, setModalError] = useState('');
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const [deleteError, setDeleteError] = useState('');
  const [deletingBusy, setDeletingBusy] = useState(false);

  const categories = data?.categories || [];

  const openCreate = () => {
    setEditing(null);
    setName('');
    setFieldError('');
    setModalError('');
    setFormOpen(true);
  };

  const openEdit = (category) => {
    setEditing(category);
    setName(category.category_name);
    setFieldError('');
    setModalError('');
    setFormOpen(true);
  };

  const save = async () => {
    if (name.trim().length < 2 || name.trim().length > 100) {
      setFieldError('Nama kategori harus 2–100 karakter.');
      return;
    }

    setSaving(true);
    setFieldError('');
    setModalError('');
    try {
      if (editing) {
        await api.updateCategory(editing.id, { category_name: name.trim() });
        showToast('Kategori berhasil diperbarui.');
      } else {
        await api.createCategory({ category_name: name.trim() });
        showToast('Kategori berhasil ditambahkan.');
      }
      setFormOpen(false);
      refetch();
    } catch (err) {
      setModalError(err.message || 'Kategori gagal disimpan.');
      setFieldError(err.errors?.category_name || '');
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    setDeletingBusy(true);
    setDeleteError('');
    try {
      await api.deleteCategory(deleting.id);
      showToast('Kategori berhasil dihapus.');
      setDeleting(null);
      refetch();
    } catch (err) {
      setDeleteError(err.message || 'Kategori gagal dihapus.');
    } finally {
      setDeletingBusy(false);
    }
  };

  if (!isAdmin) {
    return (
      <Screen>
        <Notice message="Halaman ini khusus admin." kind="error" />
        <TextAction label="Kembali" onPress={() => navigation.goBack()} />
      </Screen>
    );
  }

  return (
    <Screen>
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
        <Text style={styles.toolbarMeta}>KATEGORI</Text>
        <TextAction label="Tambah" onPress={openCreate} style={styles.toolAction} />
      </View>

      <Overline>PENGELOLAAN</Overline>
      <ScrollTitle style={styles.title}>Kategori<Em>.</Em></ScrollTitle>
      <Subtitle style={styles.subtitle}>
        {categories.length} kategori · dipakai untuk mengelompokkan koleksi.
      </Subtitle>

      <Notice message={error} kind="error" />

      {loading && !data ? (
        <View>
          {[0, 1, 2, 3].map((item) => (
            <View key={item} style={styles.skeletonRow}>
              <Skeleton width="55%" height={18} />
              <Skeleton width="25%" height={10} style={{ marginTop: 8 }} />
            </View>
          ))}
        </View>
      ) : categories.length === 0 ? (
        <EmptyState
          title="Belum ada kategori."
          message="Tambahkan kategori pertama untuk mengelompokkan buku."
        />
      ) : (
        <View style={styles.list}>
          {categories.map((category) => (
            <View key={category.id} style={styles.row}>
              <View style={styles.rowInfo}>
                <Text style={styles.rowName}>{category.category_name}</Text>
                <Text style={styles.rowCount}>{category.book_count} BUKU</Text>
              </View>
              <View style={styles.rowActions}>
                <TextAction label="Ubah" onPress={() => openEdit(category)} />
                <Text style={styles.dot}>·</Text>
                <TextAction
                  label="Hapus"
                  onPress={() => {
                    setDeleteError('');
                    setDeleting(category);
                  }}
                />
              </View>
            </View>
          ))}
        </View>
      )}

      <View style={styles.reloadRow}>
        <TextAction label="Muat ulang" onPress={reload} />
      </View>

      <PaperModal
        visible={formOpen}
        onClose={() => !saving && setFormOpen(false)}
        title={editing ? 'Ubah kategori.' : 'Kategori baru.'}
        actions={
          <View style={styles.modalButtons}>
            <PaperButton
              label="Batal"
              variant="secondary"
              style={styles.modalButton}
              disabled={saving}
              onPress={() => setFormOpen(false)}
            />
            <PaperButton
              label="Simpan"
              style={styles.modalButton}
              loading={saving}
              onPress={save}
            />
          </View>
        }
      >
        <Notice message={modalError} kind="error" />
        <TextField
          label="Nama kategori"
          value={name}
          onChangeText={(value) => {
            setName(value);
            setFieldError('');
          }}
          placeholder="Contoh: Sastra"
          error={fieldError}
          autoFocus
        />
      </PaperModal>

      <PaperModal
        visible={Boolean(deleting)}
        onClose={() => !deletingBusy && setDeleting(null)}
        title="Hapus kategori?"
        actions={
          <View style={styles.modalButtons}>
            <PaperButton
              label="Batal"
              variant="secondary"
              style={styles.modalButton}
              disabled={deletingBusy}
              onPress={() => setDeleting(null)}
            />
            <PaperButton
              label="Hapus"
              variant="danger"
              style={styles.modalButton}
              loading={deletingBusy}
              onPress={confirmDelete}
            />
          </View>
        }
      >
        <Text style={[text.body, styles.modalBody]}>
          <Em>{deleting?.category_name}</Em> akan dihapus. Kategori yang masih dipakai buku tidak dapat dihapus.
        </Text>
        <Notice message={deleteError} kind="error" />
      </PaperModal>
    </Screen>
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
    letterSpacing: 2,
    textTransform: 'uppercase',
    opacity: 0.55,
    flex: 1,
    textAlign: 'center',
  },
  title: {
    marginTop: 4,
  },
  subtitle: {
    marginTop: 4,
    marginBottom: 18,
  },
  list: {
    borderTopWidth: 1,
    borderTopColor: colors.ruleSolid,
  },
  row: {
    borderBottomWidth: 1,
    borderBottomColor: colors.rule,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  rowInfo: {
    flex: 1,
  },
  rowName: {
    fontFamily: 'EBGaramond_400Regular',
    fontSize: 16,
    lineHeight: 20,
    color: colors.ink,
  },
  rowCount: {
    ...text.overline,
    fontSize: 9,
    opacity: 0.55,
    marginTop: 2,
  },
  rowActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dot: {
    fontFamily: 'IBMPlexSans_400Regular',
    color: colors.ink,
    opacity: 0.35,
  },
  reloadRow: {
    marginTop: 14,
    alignItems: 'flex-start',
  },
  skeletonRow: {
    borderBottomWidth: 1,
    borderBottomColor: colors.rule,
    paddingVertical: 14,
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 10,
  },
  modalButton: {
    flex: 1,
  },
  modalBody: {
    marginBottom: 14,
    opacity: 0.75,
  },
});