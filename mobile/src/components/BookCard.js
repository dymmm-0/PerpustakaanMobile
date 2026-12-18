import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, text } from '../theme/tokens';
import BookCover from './BookCover';

export default function BookCard({ book, onPress, style, width }) {
  const empty = book.stock < 1;
  const coverWidth = width || 100;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${book.title} oleh ${book.author}`}
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        style,
        pressed && styles.pressed,
      ]}
    >
      <BookCover book={book} shadow="grid" width={coverWidth} height={coverWidth * 1.5} />
      <Text style={[text.caption, styles.title]} numberOfLines={2}>
        {book.title}
      </Text>
      <View style={styles.metaRow}>
        <Text style={[text.meta, styles.author]} numberOfLines={1}>
          {book.author}
        </Text>
        <Text style={[text.meta, styles.stock, empty && styles.emptyStock]}>
          {empty ? 'HABIS' : `STOK ${book.stock}`}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.985 }],
  },
  title: {
    marginTop: 6,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 4,
    marginTop: 4,
  },
  author: {
    flex: 1,
    fontFamily: 'IBMPlexSans_400Regular',
    fontSize: 9,
    lineHeight: 13,
    opacity: 0.55,
  },
  stock: {
    fontFamily: 'IBMPlexSans_400Regular',
    fontSize: 9,
    lineHeight: 13,
    color: colors.ink,
    opacity: 0.55,
  },
  emptyStock: {
    color: colors.accent,
    opacity: 1,
  },
});