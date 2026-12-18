import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { colors, text } from '../theme/tokens';
import { authorInitials } from '../utils/format';
import BookCover from './BookCover';

export default function BookStrip({ books, onPressBook }) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.scroll}
      contentContainerStyle={styles.content}
    >
      {books.map((book) => (
        <Pressable
          key={book.isbn}
          accessibilityRole="button"
          accessibilityLabel={`${book.title} oleh ${book.author}`}
          onPress={() => onPressBook(book)}
          style={({ pressed }) => [styles.card, pressed && styles.pressed]}
        >
          <BookCover book={book} shadow="strip" width={90} height={135} />
          <Text style={[text.caption, styles.title]} numberOfLines={2}>{book.title}</Text>
          <Text style={styles.author} numberOfLines={1}>{authorInitials(book.author)}</Text>
        </Pressable>
      ))}
      <View style={styles.tail} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    marginHorizontal: -22,
  },
  content: {
    gap: 10,
    paddingHorizontal: 22,
  },
  card: {
    width: 90,
    flexShrink: 0,
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.985 }],
  },
  title: {
    marginTop: 8,
  },
  author: {
    fontFamily: 'IBMPlexSans_400Regular',
    fontSize: 9,
    lineHeight: 13,
    letterSpacing: 0.45,
    color: colors.ink,
    opacity: 0.55,
    marginTop: 2,
  },
  tail: {
    width: 1,
  },
});