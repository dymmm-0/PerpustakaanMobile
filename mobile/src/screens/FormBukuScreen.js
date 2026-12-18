import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { api } from '../services/api';
import { colors, text } from '../theme/tokens';
import {
  Em,
  Notice,
  Overline,
  PaperButton,
  PickerField,
  Screen,
  ScrollTitle,
  Skeleton,
  Subtitle,
  TextAction,
  TextField,
} from '../components/ui';

const EMPTY = {
  isbn: '',
  title: '',
  author: '',
  publisher: '',
  year: '',
  stock: '',
  cover_url: '',
};

export default function FormBukuScreen({ navigation, route }) {
  const editIsbn = route.params?.isbn;
  const isEdit = Boolean(editIsbn);
  const { user } = useAuth();
  const { showToast } = useToast();
  const isAdmin = user?.role === 'admin';

  const [fields, setFields] = useState({ ...EMPTY, isbn: editIsbn || '' });
  const [categoryId, setCategoryId] = useState(null);
  const [categories, setCategories] = useState([]);
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let active = true;

    (async () => {
      setLoading(true);
      setError('');
      try {
        const categoryData = await api.getCategories();
        if (!active) return;
        setCategories(categoryData.categories || []);

        if (editIsbn) {
          const book = await api.getBook(editIsbn);
          if (!active) return;
          setFields({
            isbn: book.isbn,
            title: book.title,
            author: book.author,
            publisher: book.publisher,
            year: String(book.year),
            stock: String(book.stock),
            cover_url: book.cover_url || '',
          });
          setCategoryId(book.category_id);
        }
      } catch (err) {
        if (active) setError(err.message || 'Gagal memuat data formulir.');
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [editIsbn, retry]);

  const setField = (key, value) => {
    setFields((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
  };

  const submit = async () => {
    const nextErrors = {};
    const cleanIsbn = fields.isbn.replace(/\s+/g, '');

    if (!isEdit && !/^[0-9A-Za-z-]{5,20}$/.test(cleanIsbn)) {
      nextErrors.isbn = 'ISBN harus 5–20 karakter (huruf, angka, atau tanda hubung).';
    }
    if (!fields.title.trim()) nextErrors.title = 'Judul wajib diisi.';
    if (!fields.author.trim()) nextErrors.author = 'Penulis wajib diisi.';
    if (!fields.publisher.trim()) nextErrors.publisher = 'Penerbit wajib diisi.';

    const year = Number(fields.year);
    if (!/^\d+$/.test(fields.year.trim()) || year < 1500 || year > new Date().getFullYear() + 1) {
      nextErrors.year = 'Tahun terbit tidak valid.';
    }

    const stock = Number(fields.stock);
    if (!/^\d+$/.test(fields.stock.trim()) || stock < 0 || stock > 100000) {
      nextErrors.stock = 'Stok harus berupa angka 0–100000.';
    }
    if (!categoryId) nextErrors.category_id = 'Kategori wajib dipilih.';

    const cover = fields.cover_url.trim();
    if (cover && (!/^https?:\/\//i.test(cover) || cover.length > 500)) {
      nextErrors.cover_url = 'URL cover harus diawali http:// atau https://.';
    }

    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors);
      return;
    }

    const payload = {
      title: fields.title.trim(),
      author: fields.author.trim(),
      publisher: fields.publisher.trim(),
      year,
      stock,
      category_id: categoryId,
      cover_url: cover || null,
    };
    if (!isEdit) payload.isbn = cleanIsbn;

    setErrors({});
    setError('');
    setSaving(true);
    try {
      if (isEdit) {
        await api.updateBook(editIsbn, payload);
        showToast('Buku berhasil diperbarui.');
      } else {
        await api.createBook(payload);
        showToast('Buku berhasil ditambahkan.');
      }
      navigation.goBack();
    } catch (err) {
      setError(err.message || 'Buku gagal disimpan.');
      setErrors(err.errors || {});
    } finally {
      setSaving(false);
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
        <Text style={styles.toolbarMeta}>{isEdit ? 'UBAH BUKU' : 'TAMBAH BUKU'}</Text>
        <View style={styles.toolSide} />
      </View>

      <Overline>KATALOG</Overline>
      <ScrollTitle style={styles.title}>
        {isEdit ? 'Ubah' : 'Tambah'} <Em>buku</Em>.
      </ScrollTitle>
      <Subtitle style={styles.subtitle}>
        {isEdit
          ? 'Perbarui data koleksi. ISBN tidak dapat diubah.'
          : 'Catat koleksi baru agar tersedia di katalog.'}
      </Subtitle>

      {loading ? <FormSkeleton /> : null}
      {!loading && error && categories.length === 0 ? (
        <>
          <Notice message={error} kind="error" />
          <PaperButton label="Coba lagi" onPress={() => setRetry((value) => value + 1)} />
        </>
      ) : null}

      {!loading && (categories.length > 0 || isEdit) ? (
        <>
          <Notice message={error} kind="error" />

          <TextField
            label="ISBN"
            value={fields.isbn}
            onChangeText={(value) => setField('isbn', value)}
            placeholder="Contoh: 9786020000015"
            autoCapitalize="characters"
            autoCorrect={false}
            editable={!isEdit}
            error={errors.isbn}
          />
          <TextField
            label="Judul"
            value={fields.title}
            onChangeText={(value) => setField('title', value)}
            placeholder="Judul buku"
            error={errors.title}
          />
          <TextField
            label="Penulis"
            value={fields.author}
            onChangeText={(value) => setField('author', value)}
            placeholder="Nama penulis"
            error={errors.author}
          />
          <TextField
            label="Penerbit"
            value={fields.publisher}
            onChangeText={(value) => setField('publisher', value)}
            placeholder="Nama penerbit"
            error={errors.publisher}
          />

          <View style={styles.row}>
            <View style={styles.half}>
              <TextField
                label="Tahun terbit"
                value={fields.year}
                onChangeText={(value) => setField('year', value)}
                placeholder="2024"
                keyboardType="number-pad"
                error={errors.year}
              />
            </View>
            <View style={styles.half}>
              <TextField
                label="Stok"
                value={fields.stock}
                onChangeText={(value) => setField('stock', value)}
                placeholder="0"
                keyboardType="number-pad"
                error={errors.stock}
              />
            </View>
          </View>

          <PickerField
            label="Kategori"
            value={categoryId}
            options={categories.map((category) => ({
              value: category.id,
              label: category.category_name,
            }))}
            onChange={(value) => {
              setCategoryId(value);
              setErrors((current) => ({ ...current, category_id: undefined }));
            }}
            placeholder="Pilih kategori"
            error={errors.category_id}
          />

          <TextField
            label="URL cover (opsional)"
            value={fields.cover_url}
            onChangeText={(value) => setField('cover_url', value)}
            placeholder="https://..."
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="url"
            error={errors.cover_url}
          />
          <Text style={styles.hint}>
            Kosongkan untuk memakai cover bawaan perpustakaan.
          </Text>

          <View style={styles.actions}>
            <PaperButton
              label={isEdit ? 'Simpan perubahan' : 'Simpan buku'}
              loading={saving}
              onPress={submit}
            />
            <PaperButton
              label="Batal"
              variant="secondary"
              disabled={saving}
              onPress={() => navigation.goBack()}
            />
          </View>
        </>
      ) : null}
    </Screen>
  );
}

function FormSkeleton() {
  return (
    <View>
      {[0, 1, 2, 3].map((item) => (
        <View key={item} style={{ marginBottom: 22 }}>
          <Skeleton width={70} height={9} />
          <Skeleton width="100%" height={16} style={{ marginTop: 10 }} />
        </View>
      ))}
      <View style={styles.row}>
        <View style={styles.half}>
          <Skeleton width={70} height={9} />
          <Skeleton width="100%" height={16} style={{ marginTop: 10 }} />
        </View>
        <View style={styles.half}>
          <Skeleton width={70} height={9} />
          <Skeleton width="100%" height={16} style={{ marginTop: 10 }} />
        </View>
      </View>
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
    marginBottom: 20,
  },
  row: {
    flexDirection: 'row',
    gap: 14,
  },
  half: {
    flex: 1,
  },
  hint: {
    ...text.subtitle,
    fontSize: 10,
    lineHeight: 15,
    opacity: 0.55,
    marginTop: -10,
    marginBottom: 20,
  },
  actions: {
    gap: 10,
    marginTop: 4,
  },
});