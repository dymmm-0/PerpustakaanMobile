import { useRef, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import * as Sharing from 'expo-sharing';
import { captureRef } from 'react-native-view-shot';
import MemberCard from '../components/MemberCard';
import { MEMBER_VERIFY_URL } from '../config';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { colors, text } from '../theme/tokens';
import {
  Divider,
  Em,
  Notice,
  Overline,
  PaperButton,
  ScrollTitle,
  Screen,
  Subtitle,
} from '../components/ui';

export default function KartuAnggotaScreen({ navigation }) {
  const { user } = useAuth();
  const { showToast } = useToast();
  const cardRef = useRef(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const isAdmin = user?.role === 'admin';
  const memberId = user?.member_id || '';
  const qrValue = memberId ? `${MEMBER_VERIFY_URL}?id=${encodeURIComponent(memberId)}` : '';

  if (isAdmin) {
    return (
      <Screen>
        <Overline>KARTU ANGGOTA</Overline>
        <ScrollTitle style={styles.title}>
          Khusus <Em>anggota.</Em>
        </ScrollTitle>
        <Notice
          message="Kartu anggota hanya tersedia untuk akun anggota."
          kind="error"
          style={styles.adminNotice}
        />
        <PaperButton label="Kembali ke profil" variant="secondary" onPress={() => navigation.goBack()} />
      </Screen>
    );
  }

  const downloadCard = async () => {
    if (!memberId) {
      setError('Nomor anggota belum tersedia. Muat ulang profil lalu coba lagi.');
      return;
    }

    setBusy(true);
    setError('');
    try {
      if (Platform.OS === 'web') {
        const dataUri = await captureRef(cardRef, {
          format: 'png',
          quality: 1,
          result: 'data-uri',
        });
        const link = document.createElement('a');
        link.href = dataUri;
        link.download = `kartu-anggota-${memberId}.png`;
        document.body.appendChild(link);
        link.click();
        link.remove();
        showToast('Kartu anggota diunduh.');
      } else {
        const uri = await captureRef(cardRef, {
          format: 'png',
          quality: 1,
          result: 'tmpfile',
          fileName: `kartu-anggota-${memberId}`,
        });
        if (!(await Sharing.isAvailableAsync())) {
          throw new Error('Fitur berbagi tidak tersedia di perangkat ini.');
        }
        await Sharing.shareAsync(uri, {
          mimeType: 'image/png',
          UTI: 'public.png',
          dialogTitle: 'Simpan kartu anggota',
        });
      }
    } catch (err) {
      setError(err.message || 'Kartu gagal diunduh.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen>
      <View style={styles.toolbar}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Kembali ke profil"
          hitSlop={8}
          onPress={() => navigation.goBack()}
          style={({ pressed }) => [styles.toolSide, pressed && styles.pressed]}
        >
          <Text style={styles.backGlyph}>←</Text>
        </Pressable>
        <Text style={styles.toolbarMeta}>KARTU ANGGOTA</Text>
        <View style={styles.toolSide} />
      </View>

      <Overline>KEANGGOTAAN</Overline>
      <ScrollTitle style={styles.title}>
        Kartu tanda<Em> anggota.</Em>
      </ScrollTitle>
      <Subtitle style={styles.subtitle}>
        Identitas digital untuk verifikasi keanggotaan Perpustakaan ATEKU.
      </Subtitle>

      <Divider solid style={styles.rule} />

      {!memberId ? (
        <Notice
          message="Nomor anggota belum tersedia. Muat ulang profil lalu coba lagi."
          kind="error"
        />
      ) : null}

      <View ref={cardRef} collapsable={false} style={styles.cardCapture}>
        <MemberCard
          name={user?.name}
          memberId={memberId}
          createdAt={user?.created_at}
          status="Aktif"
          qrValue={qrValue}
        />
      </View>

      <Notice message={error} kind="error" style={styles.errorNotice} />

      <View style={styles.actions}>
        <PaperButton
          label="Unduh kartu"
          onPress={downloadCard}
          loading={busy}
          disabled={!memberId}
        />
        <PaperButton
          label="Kembali ke profil"
          variant="secondary"
          onPress={() => navigation.goBack()}
        />
      </View>

      <Text style={styles.note}>
        Kartu aktif selama akun terdaftar sebagai anggota. Pindai QR di sisi kanan untuk membuka
        halaman verifikasi keanggotaan.
      </Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  toolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 18,
  },
  toolSide: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  toolbarMeta: {
    ...text.overline,
    opacity: 0.55,
  },
  backGlyph: {
    fontFamily: 'IBMPlexSans_400Regular',
    fontSize: 20,
    lineHeight: 24,
    color: colors.ink,
  },
  pressed: {
    opacity: 0.72,
  },
  title: {
    marginTop: 4,
  },
  subtitle: {
    marginTop: 4,
  },
  rule: {
    marginVertical: 22,
  },
  adminNotice: {
    marginTop: 20,
  },
  cardCapture: {
    alignSelf: 'stretch',
    backgroundColor: '#fbf6eb',
  },
  errorNotice: {
    marginTop: 16,
    marginBottom: 0,
  },
  actions: {
    gap: 10,
    marginTop: 22,
  },
  note: {
    ...text.note,
    opacity: 0.65,
    marginTop: 18,
  },
});