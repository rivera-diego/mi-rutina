import { createContext, useContext, useState } from 'react';
import Storage from 'expo-sqlite/kv-store';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Image } from 'expo-image';
import { Alert, Pressable, ScrollView, StyleSheet, Text, useColorScheme, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { exerciseMedia } from './catalog';

const palettes = {
  light: {
    bg: '#f8f9ff', surface: '#ffffff', raised: '#eef2fb', border: '#d7deed',
    text: '#171e2c', muted: '#4c5970', accent: '#2159ad', ink: '#ffffff',
    selected: '#e8f0ff', completed: '#dfeaff', warning: '#fff2dc',
  },
  dark: {
    bg: '#101521', surface: '#191f2d', raised: '#232d40', border: '#35435a',
    text: '#ecf1ff', muted: '#b4c1d9', accent: '#aac7ff', ink: '#10274a',
    selected: '#253654', completed: '#233a5c', warning: '#352b20',
  },
};
const MODE_KEY = 'mi-rutina-apariencia-v1';
const ThemeContext = createContext(null);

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

export function Icon({ name, size = 20, color }) {
  const { colors } = useUI();
  return <Ionicons name={name} size={size} color={color ?? colors.text} />;
}

export function Page({ children, footer, scrollRef }) {
  const { ui } = useUI();
  return (
    <SafeAreaView style={ui.page} edges={['top', 'right', 'bottom', 'left']}>
      <ScrollView ref={scrollRef} contentContainerStyle={ui.content} keyboardShouldPersistTaps="handled">
        {children}
      </ScrollView>
      {footer}
    </SafeAreaView>
  );
}

export function Button({ title, onPress, icon, variant = 'quiet', disabled = false }) {
  const { colors, ui } = useUI();
  const primary = variant === 'primary';
  return (
    <Pressable accessibilityRole="button" disabled={disabled} onPress={onPress}
      style={({ pressed }) => [ui.button, primary && ui.primary, (pressed || disabled) && ui.dim]}>
      {icon && <Icon name={icon} color={primary ? colors.ink : colors.text} />}
      <Text style={[ui.buttonText, primary && ui.primaryText]}>{title}</Text>
    </Pressable>
  );
}

export function Back({ onPress, label = 'Volver' }) {
  const { colors, ui } = useUI();
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label} style={ui.back}>
      <Icon name="arrow-back" color={colors.accent} />
      <Text style={ui.backText}>{label}</Text>
    </Pressable>
  );
}

export function ExerciseRow({ id, name, subtitle, onPress, done = false, active = false }) {
  const { colors, ui } = useUI();
  return (
    <Pressable accessibilityRole="button" onPress={onPress}
      accessibilityLabel={`${name}, ${subtitle}${done ? ', terminado' : ''}`}
      style={({ pressed }) => [ui.row, done && ui.completed, active && ui.active, pressed && ui.dim]}>
      <Image source={exerciseMedia[id]?.still} contentFit="contain" style={ui.thumbnail} />
      <View style={ui.rowText}>
        <Text style={ui.rowTitle}>{name}</Text>
        <Text style={ui.caption}>{subtitle}</Text>
      </View>
      {done ? <Icon name="checkmark-circle" color={colors.accent} size={22} />
        : <Icon name="chevron-forward" color={colors.muted} size={17} />}
    </Pressable>
  );
}

const createStyles = colors => StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.bg },
  content: { paddingHorizontal: 20, paddingTop: 13, paddingBottom: 24, gap: 14 },
  title: { color: colors.text, fontSize: 34, lineHeight: 38, fontWeight: '800', letterSpacing: -1.2 },
  h2: { color: colors.text, fontSize: 21, fontWeight: '700' },
  body: { color: colors.text, fontSize: 15, lineHeight: 22 },
  caption: { color: colors.muted, fontSize: 13, lineHeight: 19 },
  accent: { color: colors.accent, fontSize: 14, fontWeight: '700' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 15, padding: 10 },
  completed: { backgroundColor: colors.completed },
  active: { borderColor: colors.accent },
  rowText: { flex: 1, gap: 4 },
  rowTitle: { color: colors.text, fontSize: 15, fontWeight: '700' },
  thumbnail: { width: 54, height: 54, borderRadius: 8, backgroundColor: '#f5f7ff' },
  card: { gap: 12, borderWidth: 1, borderColor: colors.border, borderRadius: 18, backgroundColor: colors.surface, padding: 16 },
  button: { minHeight: 48, paddingHorizontal: 14, paddingVertical: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, borderRadius: 24, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.raised },
  buttonText: { fontWeight: '700', color: colors.text, fontSize: 14, textAlign: 'center' },
  primary: { backgroundColor: colors.accent, borderColor: colors.accent },
  primaryText: { color: colors.ink },
  dim: { opacity: .7 },
  back: { minHeight: 44, alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 8 },
  backText: { color: colors.accent, fontSize: 14, fontWeight: '700' },
  footer: { backgroundColor: colors.bg, borderTopWidth: 1, borderColor: colors.border, paddingHorizontal: 20, paddingVertical: 10, gap: 8 },
});

const themes = Object.fromEntries(Object.entries(palettes).map(([scheme, colors]) => [scheme, { colors, ui: createStyles(colors) }]));
