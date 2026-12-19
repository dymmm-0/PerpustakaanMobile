import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { colors, text } from '../../theme/tokens';
import {
  Divider,
  Em,
  Notice,
  Overline,
  PaperButton,
  ScrollTitle,
  Screen,
  Subtitle,
  TextAction,
  TextField,
} from '../../components/ui';

export default function LoginScreen({ navigation, route }) {
  const { login } = useAuth();
  const [email, setEmail] = useState(route.params?.email || '');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    const nextErrors = {};
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = 'Masukkan email yang valid.';
    }
    if (!password) {
      nextErrors.password = 'Password wajib diisi.';
    }
    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setError('');
    setLoading(true);
    try {
      await login(email.trim(), password);
    } catch (err) {
      setError(err.message || 'Login gagal.');
      setErrors(err.errors || {});
    } finally {
      setLoading(false);
    }
  };

  const goBack = () => {
    if (navigation.canGoBack()) navigation.goBack();
    else navigation.navigate('GuestTabs');
  };

  return (
    <Screen>
      <TextAction label="← Kembali" onPress={goBack} style={styles.backAction} />
      <Overline>AKSES ANGGOTA</Overline>
      <ScrollTitle style={styles.title}>Masuk<Em>.</Em></ScrollTitle>
      <Subtitle style={styles.subtitle}>
        Katalog, peminjaman, dan riwayat dalam satu tempat.
      </Subtitle>

      <Divider style={styles.topRule} />

      {route.params?.registered ? (
        <Notice message="Akun berhasil dibuat. Silakan masuk." />
      ) : null}
      {route.params?.reason === 'borrow' ? (
        <Notice message="Masuk sebagai anggota untuk mengajukan peminjaman." />
      ) : null}
      <Notice message={error} kind="error" />

      <TextField
        label="Email"
        value={email}
        onChangeText={setEmail}
        placeholder="nama@email.com"
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        textContentType="emailAddress"
        error={errors.email}
      />
      <TextField
        label="Password"
        value={password}
        onChangeText={setPassword}
        placeholder="Password"
        secureTextEntry
        textContentType="password"
        error={errors.password}
      />

      <PaperButton
        label="Masuk"
        onPress={submit}
        loading={loading}
        style={styles.submit}
      />

      <View style={styles.switchRow}>
        <Text style={[text.subtitle, styles.switchText]}>Belum punya akun?</Text>
        <TextAction label="Daftar" onPress={() => navigation.navigate('Register')} />
      </View>

      <View style={styles.footer}>
        <Text style={[text.meta, styles.footerText]}>SISTEM INFORMASI PERPUSTAKAAN</Text>
        <Text style={[text.meta, styles.footerText]}>KELOMPOK ATEKU</Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  backAction: {
    alignSelf: 'flex-start',
    marginBottom: 14,
  },
  title: {
    marginTop: 6,
  },
  subtitle: {
    marginTop: 4,
    marginBottom: 18,
  },
  topRule: {
    marginBottom: 18,
  },
  submit: {
    marginTop: 4,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 18,
  },
  switchText: {
    opacity: 0.55,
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
});