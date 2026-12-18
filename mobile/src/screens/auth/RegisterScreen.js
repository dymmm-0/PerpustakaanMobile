import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { text } from '../../theme/tokens';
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

export default function RegisterScreen({ navigation }) {
  const { register } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    const nextErrors = {};
    if (name.trim().length < 2) nextErrors.name = 'Nama minimal 2 karakter.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = 'Masukkan email yang valid.';
    }
    if (password.length < 8 || password.length > 72) {
      nextErrors.password = 'Password harus 8–72 karakter.';
    }
    if (confirmation !== password) {
      nextErrors.confirmation = 'Konfirmasi password tidak sama.';
    }
    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setError('');
    setLoading(true);
    try {
      await register({ name: name.trim(), email: email.trim(), password });
      navigation.navigate('Login', { registered: true, email: email.trim() });
    } catch (err) {
      setError(err.message || 'Registrasi gagal.');
      setErrors(err.errors || {});
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen>
      <Overline>AKUN BARU</Overline>
      <ScrollTitle style={styles.title}>Daftar<Em>.</Em></ScrollTitle>
      <Subtitle style={styles.subtitle}>
        Buat akun untuk meminjam dan memantau koleksi.
      </Subtitle>

      <Divider style={styles.topRule} />

      <Notice message={error} kind="error" />

      <TextField
        label="Nama lengkap"
        value={name}
        onChangeText={setName}
        placeholder="Nama kamu"
        autoCapitalize="words"
        textContentType="name"
        error={errors.name}
      />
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
        placeholder="Minimal 8 karakter"
        secureTextEntry
        textContentType="newPassword"
        error={errors.password}
      />
      <TextField
        label="Ulangi password"
        value={confirmation}
        onChangeText={setConfirmation}
        placeholder="Ulangi password"
        secureTextEntry
        textContentType="newPassword"
        error={errors.confirmation}
      />

      <PaperButton label="Buat akun" onPress={submit} loading={loading} />

      <View style={styles.switchRow}>
        <Text style={[text.subtitle, styles.switchText]}>Sudah punya akun?</Text>
        <TextAction label="Masuk" onPress={() => navigation.goBack()} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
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
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 18,
  },
  switchText: {
    opacity: 0.55,
  },
});