import { useCallback, useEffect, useRef, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import {
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { colors, layout, text } from '../theme/tokens';
import BookCard from '../components/BookCard';
import FilterTabs from '../components/FilterTabs';
import SearchBar from '../components/SearchBar';
import {
  Em,
  EmptyState,
  Notice,
  Overline,
  ScrollTitle,
  Skeleton,
  Subtitle,
  TextAction,
} from '../components/ui';

export default function KatalogScreen({ navigation, route, compact = false, guest = false }) {
  const { user } = useAuth();
  const isAdmin = !guest && user?.role === 'admin';
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const contentWidth = Math.min(width, layout.maxWidth) - layout.screenX * 2;
  const itemWidth = (contentWidth - 20) / 3;

  const [search, setSearch] = useState('');
  const [categoryId, setCategoryId] = useState(route?.params?.categoryId ?? null);
  const [categories, setCategories] = useState([]);
  const [books, setBooks] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const queryRef = useRef({ search: '', categoryId: null });
  const requestRef = useRef(0);
  const hasLoaded = useRef(false);
  const firstFocus = useRef(true);
  queryRef.current = { search, categoryId };

  useEffect(() => {
    if (route?.params?.nonce) {
      setCategoryId(route.params.categoryId ?? null);
    }
  }, [route?.params?.nonce, route?.params?.categoryId]);

  const loadCategories = useCallback(async () => {
    try {
      const data = await api.getCategories();
      setCategories(data.categories || []);
    } catch {
      setCategories([]);
    }
  }, []);

  const load = useCallback(async (mode = 'initial') => {
    const id = requestRef.current + 1;
    requestRef.current = id;
    if (mode === 'refresh') setRefreshing(true);
    else setLoading(true);
    setError('');

    try {
      const data = await api.getBooks(queryRef.current);
      if (requestRef.current !== id) return;
      setBooks(data.books || []);
      setTotal(data.total || 0);
      hasLoaded.current = true;
    } catch (err) {
      if (requestRef.current === id) {
        setError(err.message || 'Gagal memuat katalog.');
      }
    } finally {
      if (requestRef.current === id) {
        setLoading(false);
        setRefreshing(false);
      }
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      load(hasLoaded.current ? 'silent' : 'initial');
    }, search ? 350 : 0);
    return () => clearTimeout(timer);
  }, [search, categoryId, load]);

  useFocusEffect(
    useCallback(() => {
      loadCategories();
      if (firstFocus.current) {
        firstFocus.current = false;
        return;
      }
      load('silent');
    }, [load, loadCategories])
  );

  const totalStock = books.reduce((sum, book) => sum + book.stock, 0);
  const filters = [
    { key: 'all', label: 'Semua' },
    ...categories.map((category) => ({ key: category.id, label: category.category_name })),
  ];

  const openBook = (book) => navigation.navigate('DetailBuku', { isbn: book.isbn });

  const header = (
    <View>
      <Overline>KOLEKSI</Overline>
      <View style={styles.titleRow}>
        <View style={styles.titleBlock}>
          <ScrollTitle>Katalog <Em>buku</Em>.</ScrollTitle>
          <Subtitle style={styles.subtitle}>
            {total} judul · stok tersedia {totalStock}
          </Subtitle>
        </View>
        {isAdmin ? (
          <TextAction
            label="Tambah buku"
            onPress={() => navigation.navigate('FormBuku')}
            style={styles.addAction}
          />
        ) : null}
      </View>

      <SearchBar value={search} onChangeText={setSearch} />
      <FilterTabs
        items={filters}
        value={categoryId ?? 'all'}
        onChange={(key) => setCategoryId(key === 'all' ? null : key)}
      />

      <Notice message={error} kind="error" />
      {loading && hasLoaded.current ? (
        <Text style={styles.loadingLine}>MEMUAT KATALOG…</Text>
      ) : null}
    </View>
  );

  return (
    <SafeAreaView style={styles.screen} edges={compact ? [] : ['top']}>
      <FlatList
        data={books}
        keyExtractor={(item) => item.isbn}
        numColumns={3}
        columnWrapperStyle={styles.column}
        style={styles.list}
        contentContainerStyle={[
          styles.content,
          compact && styles.contentCompact,
          { paddingBottom: layout.screenBottom + insets.bottom },
        ]}
        ListHeaderComponent={header}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => load('refresh')}
            tintColor={colors.accent}
            colors={[colors.accent]}
          />
        }
        renderItem={({ item }) => (
          <View style={{ width: itemWidth, marginBottom: 18 }}>
            <BookCard book={item} width={itemWidth} onPress={() => openBook(item)} />
          </View>
        )}
        ListEmptyComponent={
          loading && !hasLoaded.current ? (
            <GridSkeleton itemWidth={itemWidth} />
          ) : (
            <EmptyState
              title={
                search || categoryId
                  ? 'Buku tidak ditemukan.'
                  : isAdmin
                    ? 'Katalog masih kosong.'
                    : 'Belum ada koleksi.'
              }
              message={
                search || categoryId
                  ? 'Coba kata kunci atau kategori lain.'
                  : isAdmin
                    ? 'Tambahkan buku pertama lewat tombol Tambah buku.'
                    : guest
                      ? 'Koleksi akan tampil setelah ditambahkan pengelola.'
                      : 'Koleksi akan muncul setelah admin menambahkan buku.'
              }
            />
          )
        }
      />
    </SafeAreaView>
  );
}

function GridSkeleton({ itemWidth }) {
  return (
    <View style={styles.skeletonGrid}>
      {Array.from({ length: 6 }).map((_, index) => (
        <View key={index} style={{ width: itemWidth, marginBottom: 18 }}>
          <Skeleton width={itemWidth} height={itemWidth * 1.5} />
          <Skeleton width={itemWidth * 0.85} height={12} style={{ marginTop: 8 }} />
          <Skeleton width={itemWidth * 0.55} height={9} style={{ marginTop: 6 }} />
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
  contentCompact: {
    paddingTop: 24,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
    marginTop: 4,
  },
  titleBlock: {
    flex: 1,
  },
  subtitle: {
    marginTop: 4,
    marginBottom: 16,
  },
  addAction: {
    marginTop: 4,
  },
  column: {
    gap: 10,
  },
  loadingLine: {
    ...text.overline,
    color: colors.accent,
    marginTop: -6,
    marginBottom: 12,
  },
  skeletonGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
});