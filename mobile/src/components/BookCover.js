import { Image } from 'react-native';
import { colors, shadows } from '../theme/tokens';

const COVERS = [
  require('../../assets/covers/book-navy.png'),
  require('../../assets/covers/book-orange.png'),
  require('../../assets/covers/book-sage.png'),
];

function fallbackCover(isbn) {
  const value = String(isbn || '');
  let total = 0;
  for (let index = 0; index < value.length; index += 1) {
    total += value.charCodeAt(index);
  }
  return COVERS[total % COVERS.length];
}

export default function BookCover({ book, width, height, shadow = 'grid' }) {
  const source = book?.cover_url ? { uri: book.cover_url } : fallbackCover(book?.isbn);

  return (
    <Image
      source={source}
      resizeMode="cover"
      accessible={false}
      style={[
        { width, height, backgroundColor: colors.paper2, borderRadius: 0 },
        shadows[shadow],
      ]}
    />
  );
}