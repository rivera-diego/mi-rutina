import { createContext, useContext, useEffect, useState } from 'react';
import Storage from 'expo-sqlite/kv-store';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Image } from 'expo-image';
import { router, useIsFocused } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Alert, AppState, Keyboard, KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, Text, useColorScheme, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { exerciseMedia } from './catalog';
import { ironPlate } from './plates';
import { dateKey } from './week';

// Neutral on purpose: color comes from the plate of each workout (see plates.js).
const palettes = {
  light: {
    bg: '#f1f1ef', surface: '#ffffff', raised: '#e4e4e1', border: '#d6d6d2',
    text: '#1b1b1d', muted: '#5c5e62', accent: '#1b1b1d', ink: '#ffffff', warning: '#ffe7b0',
  },
  dark: {
    bg: '#161618', surface: '#222326', raised: '#303136', border: '#3a3c41',
    text: '#f4f4f2', muted: '#a9abb0', accent: '#f4f4f2', ink: '#1b1b1d', warning: '#4a3a14',
  },
};

// The weight is part of the family name. Adding fontWeight would thicken the letters again.
// `display` needs a lineHeight of at least 1.18 times its size, or Android cuts the tails of g and p.
export const fonts = {
  body: 'Barlow-Regular',
  medium: 'Barlow-SemiBold',
  bold: 'Barlow-Bold',
  display: 'BarlowCondensed-ExtraBold',
};
const MODE_KEY = 'mi-rutina-apariencia-v1';
const ThemeContext = createContext(null);
const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function ThemeProvider({ children }) {
  const system = useColorScheme();
  const [mode, setMode] = useState(() => {
    try {
      const saved = Storage.getItemSync(MODE_KEY);
      return ['light', 'dark'].includes(saved) ? saved : 'system';
    } catch {
      return 'system';
    }
  });
  const scheme = mode === 'system' ? (system ?? 'light') : mode;

  function changeMode(next) {
    try {
      Storage.setItemSync(MODE_KEY, next);
      setMode(next);
    } catch {
      Alert.alert('No se pudo guardar', 'Vuelve a intentarlo.');
    }
  }

  return (
    <ThemeContext.Provider value={{ ...themes[scheme], scheme, mode, changeMode }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useUI() {
  return useContext(ThemeContext);
}

// Updates when the app comes back to the foreground on another day.
export function useToday() {
  const [today, setToday] = useState(() => dateKey());
  useEffect(() => {
    const listener = AppState.addEventListener('change', state => {
      if (state === 'active') setToday(dateKey());
    });
    return () => listener.remove();
  }, []);
  return today;
}

export function Icon({ name, size = 20, color }) {
  const { colors } = useUI();
  return <Ionicons name={name} size={size} color={color ?? colors.text} />;
}

// Leaves the session for the home screen, where the new plate is loaded on the bar.
export function goHome() {
  router.dismissTo('/');
}

function useKeyboardVisible() {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const listeners = [
      Keyboard.addListener('keyboardDidShow', () => setVisible(true)),
      Keyboard.addListener('keyboardDidHide', () => setVisible(false)),
    ];
    return () => listeners.forEach(listener => listener.remove());
  }, []);
  return visible;
}

// Android draws edge to edge, so the window does not shrink for the keyboard by itself.
// `header` spans the full width and scrolls with the content. `tint` is a plate that colors the status bar.
// Screens inside the tab bar pass `tab`, since the bar already leaves room at the bottom.
export function Page({ children, header, footer, tint, tab = false }) {
  const { ui, scheme } = useUI();
  const typing = useKeyboardVisible();
  const insets = useSafeAreaInsets();
  const focused = useIsFocused();
  const dark = tint ? tint.ink === '#ffffff' : scheme === 'dark';
  return (
    <KeyboardAvoidingView behavior="padding" style={ui.page}>
      {focused && <StatusBar style={dark ? 'light' : 'dark'} />}
      <View style={{ height: insets.top, backgroundColor: tint?.bg }} />
      <SafeAreaView style={ui.page} edges={tab ? ['right', 'left'] : ['right', 'bottom', 'left']}>
        <ScrollView contentContainerStyle={ui.scroll} keyboardShouldPersistTaps="handled">
          {header}
          <View style={ui.content}>{children}</View>
        </ScrollView>
        {!typing && footer}
      </SafeAreaView>
    </KeyboardAvoidingView>
  );
}

// Shrinks a little while pressed. `solid` keeps a row that cannot be pressed from looking disabled.
export function Touch({ style, disabled = false, solid = false, children, ...props }) {
  const [pressed, setPressed] = useState(false);
  return (
    <AnimatedPressable accessibilityRole="button" disabled={disabled} {...props}
      onPressIn={() => setPressed(true)} onPressOut={() => setPressed(false)}
      style={[style, styles.touch, { opacity: disabled && !solid ? .4 : 1, transform: [{ scale: pressed ? .97 : 1 }] }]}>
      {children}
    </AnimatedPressable>
  );
}

// `plate` paints a primary button with the color of a routine. `detail` adds a second line.
export function Button({ title, detail, onPress, icon, variant = 'quiet', plate, disabled = false }) {
  const { colors, ui } = useUI();
  const primary = variant === 'primary';
  const background = primary ? plate?.bg ?? colors.accent : colors.raised;
  const color = primary ? plate?.ink ?? colors.ink : colors.text;
  return (
    <Touch disabled={disabled} onPress={onPress} style={[ui.button, detail && styles.twoLines, { backgroundColor: background }]}>
      {icon && <Icon name={icon} color={color} />}
      <View style={detail && styles.shrink}>
        <Text style={[ui.buttonText, { color }]}>{title}</Text>
        {detail && <Text numberOfLines={1} style={[ui.caption, styles.detail, { color }]}>{detail}</Text>}
      </View>
    </Touch>
  );
}

export function IconButton({ label, icon, onPress, disabled = false }) {
  const { ui } = useUI();
  return (
    <Touch accessibilityLabel={label} disabled={disabled} onPress={onPress} style={ui.iconButton}>
      <Icon name={icon} size={24} />
    </Touch>
  );
}

export function Back({ onPress, label = 'Volver', color }) {
  const { colors, ui } = useUI();
  return (
    <Touch onPress={onPress} accessibilityLabel={label} style={ui.back}>
      <Icon name="arrow-back" size={22} color={color ?? colors.text} />
      <Text style={[ui.label, color && { color }]}>{label}</Text>
    </Touch>
  );
}

export function ExerciseRow({ id, name, subtitle, onPress, plate, done = false, active = false, icon = 'chevron-forward' }) {
  const { colors, ui } = useUI();
  return (
    <Touch onPress={onPress} accessibilityLabel={`${name}, ${subtitle}${done ? ', terminado' : ''}`}
      style={[ui.row, active && { borderBottomColor: plate?.bg ?? colors.accent }]}>
      <Image source={exerciseMedia[id]?.still} contentFit="contain" style={ui.thumbnail} />
      <View style={ui.rowText}>
        <Text style={ui.label}>{name}</Text>
        <Text style={ui.caption}>{subtitle}</Text>
      </View>
      {done ? <PlateMark plate={plate ?? ironPlate} />
        : <Icon name={icon} color={colors.muted} size={18} />}
    </Touch>
  );
}

// Switches between views of the same screen. `options` are [value, label] pairs.
export function Segments({ options, value, onChange }) {
  const { colors, ui } = useUI();
  return (
    <View accessibilityRole="tablist" style={[styles.segments, { backgroundColor: colors.raised }]}>
      {options.map(([option, label]) => (
        <Touch key={option} accessibilityRole="tab" accessibilityState={{ selected: option === value }} onPress={() => onChange(option)}
          style={[styles.segment, option === value && { backgroundColor: colors.accent }]}>
          <Text style={[ui.label, option === value && { color: colors.ink }]}>{label}</Text>
        </Touch>
      ))}
    </View>
  );
}

export function Stat({ label, value }) {
  const { ui } = useUI();
  return (
    <View accessible style={styles.stat}>
      <Text style={ui.caption}>{label}</Text>
      <Text style={ui.h2}>{value}</Text>
    </View>
  );
}

// A plate seen from the front, with a check.
export function PlateMark({ plate, size = 28 }) {
  return (
    <View style={[styles.mark, { width: size, height: size, borderRadius: size / 2, backgroundColor: plate.bg }]}>
      <Ionicons name="checkmark" size={size * .64} color={plate.ink} />
    </View>
  );
}

const styles = StyleSheet.create({
  touch: { transitionProperty: ['transform', 'opacity'], transitionDuration: 120 },
  mark: { alignItems: 'center', justifyContent: 'center' },
  twoLines: { paddingVertical: 4 },
  shrink: { flexShrink: 1 },
  detail: { textAlign: 'center' },
  segments: { flexDirection: 'row', borderRadius: 12, padding: 4 },
  segment: { flex: 1, minHeight: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 9, paddingHorizontal: 8 },
  stat: { flex: 1, gap: 2 },
});

const createStyles = colors => StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.bg },
  scroll: { flexGrow: 1 },
  content: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 28, gap: 14 },
  title: { color: colors.text, fontFamily: fonts.display, fontSize: 44, lineHeight: 52 },
  h2: { color: colors.text, fontFamily: fonts.display, fontSize: 28, lineHeight: 33 },
  body: { color: colors.text, fontFamily: fonts.body, fontSize: 16, lineHeight: 23 },
  caption: { color: colors.muted, fontFamily: fonts.body, fontSize: 15, lineHeight: 20 },
  label: { color: colors.text, fontFamily: fonts.medium, fontSize: 16, lineHeight: 21 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 72, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: colors.border },
  rowText: { flex: 1, gap: 2 },
  thumbnail: { width: 52, height: 52, borderRadius: 8, backgroundColor: '#ffffff' },
  card: { gap: 12, borderRadius: 16, backgroundColor: colors.surface, padding: 16 },
  button: { minHeight: 52, paddingHorizontal: 16, paddingVertical: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, borderRadius: 10 },
  buttonText: { fontFamily: fonts.bold, fontSize: 16, textAlign: 'center' },
  iconButton: { width: 52, height: 52, alignItems: 'center', justifyContent: 'center', borderRadius: 10, backgroundColor: colors.raised },
  between: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  back: { minHeight: 48, alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 8 },
  input: { color: colors.text, fontFamily: fonts.body, fontSize: 16, minHeight: 52, borderRadius: 10, backgroundColor: colors.surface, paddingHorizontal: 16 },
  footer: { backgroundColor: colors.bg, borderTopWidth: 1, borderColor: colors.border, paddingHorizontal: 20, paddingVertical: 12, gap: 10 },
});

const themes = Object.fromEntries(Object.entries(palettes).map(([scheme, colors]) => [scheme, { colors, ui: createStyles(colors) }]));
