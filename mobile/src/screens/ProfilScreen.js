import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { colors, text } from '../theme/tokens';
import { ROLE_LABEL } from '../utils/format';
import {
  Divider,
  Em,
  Notice,
  Overline,
  PaperButton,
  PaperModal,
  Screen,
  ScrollTitle,
  Subtitle,
  TextAction,
  TextField,
} from '../components/ui';

export default function ProfilScreen({ navigation }) {
  const { user, logout, updateProfile } = useAuth();
  const { showToast } = useToast();
  const isAdmin = user?.role === 'admin';

  const [editOpen, setEditOpen] = useState(false);
  const [logoutOpen, setLogoutOpen] = useState(false);
  const [name, setName] = useState(user?.name || '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [errors, setErrors] = useState({});
  const [modalError, setModalError] = useState('');
  const [busy, setBusy] = useState(false);

  const openEdit = () => {
    setName(user?.name || '');
    setCurrentPassword('');
    setNewPassword('');
    setConfirmation('');
    setErrors({});
    setModalError('');
    setEditOpen(true);
  };

  const submitProfile = async () => {
    const nextErrors = {};
    if (name.trim().length < 2) nextErrors.name = 'Nama minimal 2 karakter.';
    if (newPassword) {
      if (!currentPassword) nextErrors.current_password = 'Password saat ini wajib diisi.';
      if (newPassword.length < 8 || newPassword.length > 72) {
        nextErrors.new_password = 'Password baru harus 8–72 karakter.';
      }
      if (confirmation !== newPassword) nextErrors.confirmation = 'Konfirmasi password tidak sama.';
    }
    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors);
      return;
    }

    setBusy(true);
    setErrors({});
    setModalError('');
    try {
      const payload = { name: name.trim() };
      if (newPassword) {
        payload.current_password = currentPassword;
        payload.new_password = newPassword;
      }
      await updateProfile(payload);
      setEditOpen(false);
      showToast('Profil berhasil diperbarui.');
    } catch (err) {
      setModalError(err.message || 'Profil gagal diperbarui.');
      setErrors(err.errors || {});
    } finally {
      setBusy(false);
    }
  };

  const confirmLogout = async () => {
    setBusy(true);
    setModalError('');
    try {
      await logout();
      setLogoutOpen(false);
    } catch (err) {
      setModalError(err.message || 'Logout gagal.');
      setBusy(false);
    }
  };

  return (
    <Screen>
      <Overline>AKUN</Overline>
      <ScrollTitle style={styles.title}>Profil<Em>.</Em></ScrollTitle>
      <Subtitle style={styles.subtitle}>Data akun dan akses perpustakaan.</Subtitle>

      <Divider solid style={styles.rule} />

      <Text style={styles.name}>{user?.name}</Text>
      <Text style={styles.email}>{user?.email}</Text>
      <Overline accent style={styles.role}>{ROLE_LABEL[user?.role] || 'Anggota'}</Overline>

      <View style={styles.table}>
        <InfoRow label="Nama" value={user?.name || '—'} />
        <InfoRow label="Email" value={user?.email || '—'} />
        <InfoRow label="Peran" value={ROLE_LABEL[user?.role] || 'Anggota'} />
        {!isAdmin ? <InfoRow label="No. anggota" value={user?.member_id || '—'} /> : null}
        <InfoRow label="Status" value="Aktif" />
      </View>

      {isAdmin ? (
        <View style={styles.adminSection}>
          <SectionLine
            label="Kategori"
            description="Tambah, ubah, dan hapus kategori koleksi."
            action="Kelola kategori"
            onPress={() => navigation.navigate('KelolaKategori')}
          />
          <SectionLine
            label="Peminjaman"
            description="Setujui, tolak, atau tandai buku kembali."
            action="Buka peminjaman"
            onPress={() => navigation.navigate('Pinjaman')}
          />
        </View>
      ) : null}

      <View style={styles.actions}>
        {!isAdmin ? (
          <PaperButton
            label="Lihat kartu anggota"
            onPress={() => navigation.navigate('KartuAnggota')}
          />
        ) : null}
        <PaperButton label="Ubah profil" variant="secondary" onPress={openEdit} />
        <PaperButton
          label="Keluar"
          variant="danger"
          onPress={() => {
            setModalError('');
            setLogoutOpen(true);
          }}
        />
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>SISTEM INFORMASI PERPUSTAKAAN</Text>
        <Text style={styles.footerText}>KELOMPOK ATEKU</Text>
      </View>

      <PaperModal
        visible={editOpen}
        onClose={() => !busy && setEditOpen(false)}
        title="Ubah profil."
        actions={
          <View style={styles.modalButtons}>
            <PaperButton
              label="Batal"
              variant="secondary"
              style={styles.modalButton}
              disabled={busy}
              onPress={() => setEditOpen(false)}
            />
            <PaperButton
              label="Simpan"
              style={styles.modalButton}
              loading={busy}
              onPress={submitProfile}
            />
          </View>
        }
      >
        <Notice message={modalError} kind="error" />
        <TextField
          label="Nama"
          value={name}
          onChangeText={(value) => {
            setName(value);
            setErrors((current) => ({ ...current, name: undefined }));
          }}
          placeholder="Nama lengkap"
          error={errors.name}
        />
        <Text style={[text.overline, styles.sectionLabel]}>GANTI PASSWORD (OPSIONAL)</Text>
        <TextField
          label="Password saat ini"
          value={currentPassword}
          onChangeText={setCurrentPassword}
          placeholder="Password saat ini"
          secureTextEntry
          error={errors.current_password}
        />
        <TextField
          label="Password baru"
          value={newPassword}
          onChangeText={setNewPassword}
          placeholder="Minimal 8 karakter"
          secureTextEntry
          error={errors.new_password}
        />
        <TextField
          label="Ulangi password baru"
          value={confirmation}
          onChangeText={setConfirmation}
          placeholder="Ulangi password baru"
          secureTextEntry
          error={errors.confirmation}
        />
      </PaperModal>

      <PaperModal
        visible={logoutOpen}
        onClose={() => !busy && setLogoutOpen(false)}
        title="Keluar dari akun?"
        actions={
          <View style={styles.modalButtons}>
            <PaperButton
              label="Batal"
              variant="secondary"
              style={styles.modalButton}
              disabled={busy}
              onPress={() => setLogoutOpen(false)}
            />
            <PaperButton
              label="Keluar"
              variant="danger"
              style={styles.modalButton}
              loading={busy}
              onPress={confirmLogout}
            />
          </View>
        }
      >
        <Text style={[text.body, styles.modalBody]}>
          Sesi di perangkat ini akan dihapus. Kamu bisa masuk lagi kapan saja.
        </Text>
        <Notice message={modalError} kind="error" />
      </PaperModal>
    </Screen>
  );
}

function InfoRow({ label, value }) {
  return (
    <View style={styles.infoRow}>
      <Text style={[text.label, styles.infoLabel]}>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  );
}

function SectionLine({ label, description, action, onPress }) {
  return (
    <View style={styles.adminRow}>
      <View style={styles.adminCopy}>
        <Text style={styles.adminLabel}>{label}</Text>
        <Text style={styles.adminDescription}>{description}</Text>
      </View>
      <TextAction label={action} onPress={onPress} />
    </View>
  );
}

const styles = StyleSheet.create({
  title: {
    marginTop: 4,
  },
  subtitle: {
    marginTop: 4,
  },
  rule: {
    marginVertical: 22,
  },
  name: {
    fontFamily: 'EBGaramond_400Regular_Italic',
    fontSize: 26,
    lineHeight: 30,
    color: colors.ink,
  },
  email: {
    fontFamily: 'IBMPlexSans_400Regular',
    fontSize: 11,
    lineHeight: 16,
    color: colors.ink,
    opacity: 0.6,
    marginTop: 4,
  },
  role: {
    marginTop: 8,
  },
  table: {
    marginTop: 20,
    marginBottom: 22,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.rule,
  },
  infoLabel: {
    opacity: 0.55,
  },
  infoValue: {
    fontFamily: 'EBGaramond_400Regular',
    fontSize: 15,
    lineHeight: 19,
    color: colors.ink,
    textAlign: 'right',
    flex: 1,
  },
  adminSection: {
    borderTopWidth: 1,
    borderTopColor: colors.rule,
    marginBottom: 22,
  },
  adminRow: {
    borderBottomWidth: 1,
    borderBottomColor: colors.rule,
    paddingVertical: 12,
    gap: 4,
  },
  adminCopy: {
    gap: 2,
  },
  adminLabel: {
    fontFamily: 'EBGaramond_400Regular_Italic',
    fontSize: 16,
    lineHeight: 20,
    color: colors.ink,
  },
  adminDescription: {
    ...text.subtitle,
    fontSize: 10,
    lineHeight: 15,
    opacity: 0.55,
  },
  actions: {
    gap: 10,
  },
  footer: {
    marginTop: 'auto',
    paddingTop: 48,
    gap: 2,
  },
  footerText: {
    fontFamily: 'IBMPlexSans_400Regular',
    fontSize: 9,
    lineHeight: 13,
    letterSpacing: 1.8,
    color: colors.ink,
    opacity: 0.4,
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
  sectionLabel: {
    marginTop: 4,
    marginBottom: 12,
    color: colors.accent,
    opacity: 1,
  },
});