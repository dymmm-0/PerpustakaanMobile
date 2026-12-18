import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, layout, text } from '../theme/tokens';
import { titleParts } from '../utils/format';
import BookCover from './BookCover';

export default function BookRow({ book, index = 0, first = false, onPress }) {
  const { first: firstWord, rest } = titleParts(book.title);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${book.title} oleh ${book.author}`}
      onPress={onPress}
      style={({ pressed }) => [
        styles.row,
        first ? styles.firstRow : styles.rowBorder,
        pressed && styles.pressed,
      ]}
    >
      <Text style={styles.number}>{String(index + 1).padStart(2, '0')}</Text>
      <BookCover book={book} shadow="thumb" width={38} height={54} />
      <View style={styles.info}>
        <Text style={text.rowTitle} numberOfLines={2}>
          <Text style={styles.italic}>{firstWord}</Text>
          {rest ? ` ${rest}` : ''}
        </Text>
        <Text style={styles.author} numberOfLines={1}>{book.author}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: layout.rowV,
    marginHorizontal: -layout.screenX,
    paddingHorizontal: layout.screenX,
  },
  rowBorder: {
    borderTopWidth: 1,
    borderStyle: 'dashed',
    borderTopColor: colors.ruleDashed,
  },
  firstRow: {
    borderTopWidth: 1,
    borderTopColor: colors.ruleSolid,
  },
  pressed: {
    backgroundColor: colors.press,
  },
  number: {
    fontFamily: 'EBGaramond_400Regular_Italic',
    fontSize: 12,
    lineHeight: 16,
    color: colors.ink,
    opacity: 0.4,
    width: 18,
  },
  info: {
    flex: 1,
  },
  italic: {
    fontFamily: 'EBGaramond_400Regular_Italic',
  },
  author: {
    fontFamily: 'IBMPlexSans_400Regular',
    fontSize: 10,
    lineHeight: 14,
    color: colors.ink,
    opacity: 0.55,
    marginTop: 3,
  },
});