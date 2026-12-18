import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, fonts, layout, shadows, text } from '../theme/tokens';

export function Screen({ children, contentStyle, refreshControl, scroll = true, style }) {
  const insets = useSafeAreaInsets();
  const content = [styles.content, { paddingBottom: layout.screenBottom + insets.bottom }, contentStyle];

  if (!scroll) {
    return (
      <SafeAreaView style={[styles.screen, style]} edges={['top']}>
        <View style={content}>{children}</View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.screen, style]} edges={['top']}>
      <ScrollView
        contentContainerStyle={content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        refreshControl={refreshControl}
      >
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}

export function ScrollTitle({ children, style, variant = 'screen', accessibilityRole = 'header' }) {
  return (
    <Text
      accessibilityRole={accessibilityRole}
      style={[variant === 'display' ? text.display : text.screenTitle, style]}
    >
      {children}
    </Text>
  );
}

export function Em({ children }) {
  return <Text style={styles.em}>{children}</Text>;
}

export function Overline({ children, accent = false, style }) {
  return (
    <Text style={[text.overline, accent ? styles.accentText : styles.metaText, style]}>
      {children}
    </Text>
  );
}

export function Subtitle({ children, style }) {
  return <Text style={[text.subtitle, styles.metaText, style]}>{children}</Text>;
}

export function SectionTitle({ children, style }) {
  return <Text style={[text.section, style]}>{children}</Text>;
}

export function Divider({ dashed = false, solid = false, style }) {
  return (
    <View
      style={[
        styles.divider,
        dashed && styles.dashed,
        solid && styles.solid,
        style,
      ]}
    />
  );
}

export function PaperButton({
  label,
  onPress,
  variant = 'primary',
  disabled = false,
  loading = false,
  style,
}) {
  const isPrimary = variant === 'primary';
  const isSecondary = variant === 'secondary';
  const isDanger = variant === 'danger';

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: disabled || loading }}
      disabled={disabled || loading}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        isPrimary && styles.buttonPrimary,
        isSecondary && styles.buttonSecondary,
        isDanger && styles.buttonDanger,
        pressed && !disabled && !loading ? styles.pressed : null,
        (disabled || loading) && styles.disabled,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={isPrimary ? colors.paper : colors.accent} />
      ) : (
        <Text
          style={[
            text.button,
            isPrimary ? styles.buttonPrimaryText : styles.buttonSecondaryText,
            isDanger && styles.buttonDangerText,
          ]}
        >
          {label}
        </Text>
      )}
    </Pressable>
  );
}

export function TextAction({ label, onPress, disabled = false, style, accent = true }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      hitSlop={10}
      style={({ pressed }) => [
        styles.textAction,
        pressed && !disabled ? styles.pressed : null,
        disabled && styles.disabled,
        style,
      ]}
    >
      <Text style={[styles.textActionLabel, accent ? styles.accentText : styles.metaText]}>{label}</Text>
    </Pressable>
  );
}

export function TextField({
  label,
  value,
  onChangeText,
  placeholder,
  error,
  secureTextEntry = false,
  ...rest
}) {
  const [focused, setFocused] = useState(false);

  return (
    <View style={styles.field}>
      {label ? <Text style={[text.label, styles.metaText, styles.fieldLabel]}>{label}</Text> : null}
      <TextInput
        {...rest}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.placeholder}
        secureTextEntry={secureTextEntry}
        selectionColor={colors.accent}
        style={[
          text.input,
          styles.input,
          focused && styles.inputFocused,
          error ? styles.inputError : null,
          rest.editable === false ? styles.inputDisabled : null,
        ]}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
      />
      {error ? <Text style={styles.errorText}>{error}</Text> : null}
    </View>
  );
}

export function PaperModal({ visible, onClose, title, children, actions, contentStyle }) {
  const insets = useSafeAreaInsets();

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        style={styles.modalRoot}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.modalOverlay}>
          <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="Tutup" />
          <View style={[styles.modalSheet, { paddingBottom: insets.bottom + 22 }]}>
            <View style={styles.modalHeader}>
              <Text style={[text.detailTitle, styles.modalTitle]}>{title}</Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Tutup"
                hitSlop={12}
                onPress={onClose}
                style={({ pressed }) => [styles.closeButton, pressed && styles.pressed]}
              >
                <Text style={styles.closeGlyph}>×</Text>
              </Pressable>
            </View>
            <ScrollView
              style={styles.modalScroll}
              contentContainerStyle={[styles.modalContent, contentStyle]}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
              {children}
            </ScrollView>
            {actions ? <View style={styles.modalActions}>{actions}</View> : null}
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

export function PickerField({ label, value, options, onChange, placeholder = 'Pilih', error }) {
  const [open, setOpen] = useState(false);
  const selected = options.find((option) => option.value === value);

  return (
    <View style={styles.field}>
      {label ? <Text style={[text.label, styles.metaText, styles.fieldLabel]}>{label}</Text> : null}
      <Pressable
        accessibilityRole="button"
        onPress={() => setOpen(true)}
        style={({ pressed }) => [styles.picker, pressed && styles.pressed, error ? styles.inputError : null]}
      >
        <Text style={[text.input, selected ? null : styles.placeholder]}>
          {selected ? selected.label : placeholder}
        </Text>
        <Text style={styles.pickerGlyph}>⌄</Text>
      </Pressable>
      {error ? <Text style={styles.errorText}>{error}</Text> : null}

      <PaperModal visible={open} onClose={() => setOpen(false)} title={label || placeholder}>
        <View>
          {options.map((option) => {
            const active = option.value === value;
            return (
              <Pressable
                key={String(option.value)}
                accessibilityRole="button"
                onPress={() => {
                  onChange(option.value);
                  setOpen(false);
                }}
                style={({ pressed }) => [
                  styles.option,
                  active && styles.optionActive,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={[text.rowTitle, active && styles.accentText, styles.optionLabel]}>
                  {option.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </PaperModal>
    </View>
  );
}

export function Notice({ message, kind = 'info', style }) {
  if (!message) return null;
  return (
    <View
      style={[
        styles.notice,
        kind === 'error' ? styles.noticeError : null,
        style,
      ]}
    >
      <Text style={styles.noticeText}>{message}</Text>
    </View>
  );
}

export function EmptyState({ title, message, style }) {
  return (
    <View style={[styles.empty, style]}>
      <Text style={styles.emptyTitle}>{title}</Text>
      {message ? <Text style={styles.emptyMessage}>{message}</Text> : null}
    </View>
  );
}

export function Skeleton({ width = '100%', height = 14, style }) {
  const pulse = useRef(new Animated.Value(0.5)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1, duration: 900, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 0.5, duration: 900, useNativeDriver: true }),
      ])
    );
    animation.start();
    return () => animation.stop();
  }, [pulse]);

  return (
    <Animated.View
      style={[styles.skeleton, { width, height, opacity: pulse }, style]}
    />
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.paper,
  },
  content: {
    flexGrow: 1,
    width: '100%',
    maxWidth: layout.maxWidth,
    alignSelf: 'center',
    paddingHorizontal: layout.screenX,
    paddingTop: layout.screenTop,
  },
  em: {
    fontFamily: fonts.serifItalic,
    color: colors.accent,
  },
  accentText: {
    color: colors.accent,
  },
  metaText: {
    opacity: 0.55,
  },
  inkText: {
    color: colors.ink,
  },
  divider: {
    height: 1,
    backgroundColor: colors.ruleDashed,
  },
  dashed: {
    borderTopWidth: 1,
    borderTopColor: colors.ruleDashed,
    borderStyle: 'dashed',
    backgroundColor: 'transparent',
    height: 0,
  },
  solid: {
    backgroundColor: colors.ruleSolid,
  },
  button: {
    minHeight: 50,
    paddingHorizontal: 18,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 0,
    borderWidth: 1,
  },
  buttonPrimary: {
    backgroundColor: colors.accent,
    borderColor: colors.accent,
  },
  buttonSecondary: {
    backgroundColor: 'transparent',
    borderColor: colors.ruleSolid,
  },
  buttonDanger: {
    backgroundColor: 'transparent',
    borderColor: colors.accent,
  },
  buttonPrimaryText: {
    color: colors.paper,
  },
  buttonSecondaryText: {
    color: colors.ink,
  },
  buttonDangerText: {
    color: colors.accent,
  },
  pressed: {
    opacity: 0.72,
  },
  disabled: {
    opacity: 0.4,
  },
  textAction: {
    minHeight: 44,
    justifyContent: 'center',
  },
  textActionLabel: {
    fontFamily: fonts.sans,
    fontSize: 10,
    lineHeight: 14,
    letterSpacing: 1.6,
    textTransform: 'uppercase',
  },
  field: {
    marginBottom: 18,
  },
  fieldLabel: {
    marginBottom: 4,
  },
  input: {
    minHeight: 44,
    paddingHorizontal: 0,
    paddingVertical: 9,
    borderBottomWidth: 1,
    borderBottomColor: colors.ruleSolid,
  },
  inputFocused: {
    borderBottomColor: colors.accent,
  },
  inputError: {
    borderBottomColor: colors.accent,
  },
  inputDisabled: {
    opacity: 0.5,
  },
  errorText: {
    fontFamily: fonts.sans,
    fontSize: 10,
    lineHeight: 14,
    color: colors.accent,
    marginTop: 4,
  },
  placeholder: {
    color: colors.placeholder,
  },
  picker: {
    minHeight: 44,
    paddingVertical: 9,
    borderBottomWidth: 1,
    borderBottomColor: colors.ruleSolid,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  pickerGlyph: {
    fontFamily: fonts.sans,
    fontSize: 16,
    color: colors.ink,
    opacity: 0.55,
  },
  modalRoot: {
    flex: 1,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: colors.paper,
    borderTopLeftRadius: 14,
    borderTopRightRadius: 14,
    maxHeight: '88%',
    paddingHorizontal: 22,
    paddingTop: 18,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: 10,
  },
  modalTitle: {
    flex: 1,
  },
  closeButton: {
    width: 44,
    height: 44,
    alignItems: 'flex-end',
    justifyContent: 'center',
    marginTop: -10,
    marginRight: -8,
  },
  closeGlyph: {
    fontFamily: fonts.sans,
    fontSize: 22,
    lineHeight: 24,
    color: colors.ink,
    opacity: 0.55,
  },
  modalScroll: {
    flexGrow: 0,
  },
  modalContent: {
    paddingBottom: 4,
  },
  modalActions: {
    gap: 10,
    paddingTop: 14,
  },
  option: {
    minHeight: 48,
    justifyContent: 'center',
    borderBottomWidth: 1,
    borderBottomColor: colors.rule,
  },
  optionActive: {
    borderBottomColor: colors.accent,
  },
  optionLabel: {
    fontSize: 16,
    lineHeight: 20,
  },
  notice: {
    backgroundColor: colors.accentTint,
    borderLeftWidth: 3,
    borderLeftColor: colors.accent,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 16,
  },
  noticeError: {
    backgroundColor: colors.paper2,
    borderLeftColor: colors.ink,
  },
  noticeText: {
    fontFamily: fonts.sans,
    fontSize: 11,
    lineHeight: 16,
  },
  empty: {
    alignItems: 'center',
    paddingVertical: 34,
    paddingHorizontal: 20,
  },
  emptyTitle: {
    fontFamily: fonts.serifItalic,
    fontSize: 16,
    lineHeight: 20,
    color: colors.ink,
    opacity: 0.55,
    textAlign: 'center',
  },
  emptyMessage: {
    fontFamily: fonts.sans,
    fontSize: 10,
    lineHeight: 15,
    color: colors.ink,
    opacity: 0.5,
    textAlign: 'center',
    marginTop: 6,
  },
  skeleton: {
    backgroundColor: colors.paper2,
  },
});