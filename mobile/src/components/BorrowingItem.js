import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, fonts, text } from '../theme/tokens';
import {
  borrowingMeta,
  borrowingProgressLabel,
  formatDate,
  STATUS_LABEL,
} from '../utils/format';
import { TextAction } from './ui';

export default function BorrowingItem({ item, isAdmin = false, onPress, onAction, busy = false }) {
  const historical = item.status === 'ditolak' || item.status === 'dikembalikan';
  const accentRule = !historical;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${item.title}, status ${STATUS_LABEL[item.status]}`}
      onPress={onPress}
      style={({ pressed }) => [
        styles.item,
        historical ? styles.note : styles.highlight,
        { borderLeftColor: accentRule ? colors.accent : colors.ink },
        pressed && styles.pressed,
      ]}
    >
      <Text style={[styles.meta, accentRule ? styles.accentText : styles.metaText]}>
        {borrowingMeta(item)}
      </Text>
      <Text style={[historical ? text.note : text.quote, styles.title]} numberOfLines={2}>
        {historical ? item.title : `“${item.title}”`}
      </Text>
      <Text style={styles.author} numberOfLines={1}>{item.author}</Text>
      <Text style={styles.dates}>
        {item.status === 'menunggu' || item.status === 'ditolak'
          ? `PINJAM ${formatDate(item.borrow_date)} · TENGGAT ${formatDate(item.due_date)}`
          : item.status === 'disetujui'
            ? `PINJAM ${formatDate(item.borrow_date)} · TENGGAT ${formatDate(item.due_date)}`
            : `PINJAM ${formatDate(item.borrow_date)} · KEMBALI ${formatDate(item.return_date)}`}
      </Text>
      {item.status === 'disetujui' ? (
        <Text style={styles.progressLabel}>{borrowingProgressLabel(item)}</Text>
      ) : null}
      {isAdmin ? (
        <Text style={styles.member}>{item.user_name} · {item.user_email}</Text>
      ) : null}

      {isAdmin && item.status !== 'dikembalikan' && item.status !== 'ditolak' ? (
        <View style={styles.actions}>
          {busy ? (
            <ActivityIndicator size="small" color={colors.accent} />
          ) : item.status === 'menunggu' ? (
            <>
              <TextAction label="Setujui" onPress={() => onAction('disetujui', item)} />
              <Text style={styles.actionDivider}>·</Text>
              <TextAction label="Tolak" onPress={() => onAction('ditolak', item)} />
            </>
          ) : (
            <TextAction label="Tandai dikembalikan" onPress={() => onAction('dikembalikan', item)} />
          )}
        </View>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  item: {
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderLeftWidth: 3,
    marginBottom: 12,
  },
  highlight: {
    backgroundColor: colors.accentTint,
  },
  note: {
    backgroundColor: colors.paper2,
  },
  pressed: {
    opacity: 0.82,
  },
  meta: {
    fontFamily: fonts.sans,
    fontSize: 9,
    lineHeight: 13,
    letterSpacing: 1.6,
    textTransform: 'uppercase',
  },
  accentText: {
    color: colors.accent,
  },
  metaText: {
    color: colors.ink,
    opacity: 0.55,
  },
  title: {
    marginTop: 6,
  },
  author: {
    fontFamily: fonts.sans,
    fontSize: 10,
    lineHeight: 14,
    color: colors.ink,
    opacity: 0.6,
    marginTop: 3,
  },
  dates: {
    fontFamily: fonts.sans,
    fontSize: 9,
    lineHeight: 13,
    letterSpacing: 1.2,
    color: colors.ink,
    opacity: 0.55,
    marginTop: 6,
  },
  progressLabel: {
    fontFamily: fonts.serifItalic,
    fontSize: 10,
    lineHeight: 14,
    color: colors.ink,
    opacity: 0.55,
    marginTop: 3,
  },
  member: {
    fontFamily: fonts.sans,
    fontSize: 9,
    lineHeight: 13,
    color: colors.ink,
    opacity: 0.45,
    marginTop: 8,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 8,
    minHeight: 44,
  },
  actionDivider: {
    fontFamily: fonts.sans,
    color: colors.ink,
    opacity: 0.35,
  },
});