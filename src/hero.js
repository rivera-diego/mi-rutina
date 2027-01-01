import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { fonts, Touch, useUI } from './ui';

// A plate lying behind the title, cropped by the edge of the screen.
function Plate() {
  const { colors } = useUI();
  return (
    <View style={styles.plate} pointerEvents="none">
      <View style={styles.face}><View style={[styles.hole, { backgroundColor: colors.bg }]} /></View>
    </View>
  );
}

// The poster on the home screen. `actions` are [title, onPress] pairs, the main one first.
export function Hero({ plate, label, title, subtitle, actions, corner }) {
  const text = { color: plate.ink };
  return (
    <View style={[styles.hero, { backgroundColor: plate.bg }]}>
      <Plate />
      <View style={styles.top}>
        <Text style={[styles.label, text]}>Mi Rutina</Text>
        {corner}
      </View>
      <Animated.View key={`${label}${title}`} entering={FadeIn.duration(250)} style={styles.text}>
        <Text style={[styles.label, text]}>{label}</Text>
        {/* The last word drops to its own line, such as the A in "Superior A". */}
        <View accessible accessibilityRole="header" accessibilityLabel={title} style={styles.title}>
          {title.split(/ (?=\S+$)/).map((line, i) => (
            <Text key={i} adjustsFontSizeToFit numberOfLines={1} maxFontSizeMultiplier={1.1} style={[styles.line, text]}>{line}</Text>
          ))}
        </View>
        <Text style={[styles.subtitle, text]}>{subtitle}</Text>
      </Animated.View>
      <View style={styles.actions}>
        {actions.map(([name, onPress], i) => (
          <Touch key={name} onPress={onPress} style={[styles.button, i === 0 ? [styles.main, { backgroundColor: plate.ink }] : styles.other]}>
            <Text style={[styles.buttonText, { color: i > 0 ? plate.ink : plate.ink === '#ffffff' ? plate.bg : '#ffffff' }]}>{name}</Text>
          </Touch>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: { paddingHorizontal: 20, paddingBottom: 22, overflow: 'hidden' },
  plate: { position: 'absolute', top: 8, right: -160, width: 400, height: 400, borderRadius: 200, borderWidth: 22, borderColor: 'rgba(0,0,0,.08)', backgroundColor: 'rgba(0,0,0,.09)', alignItems: 'center', justifyContent: 'center' },
  face: { width: 190, height: 190, borderRadius: 95, borderWidth: 10, borderColor: 'rgba(255,255,255,.14)', backgroundColor: 'rgba(0,0,0,.1)', alignItems: 'center', justifyContent: 'center' },
  hole: { width: 56, height: 56, borderRadius: 28 },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 52, marginBottom: 20 },
  label: { fontFamily: fonts.medium, fontSize: 16 },
  // Room for two lines and the buttons, so that the days below stay in place when choosing another one.
  text: { minHeight: 222, justifyContent: 'flex-end' },
  title: { marginTop: 18, marginBottom: 2 },
  // Separate texts that overlap, as Android would cut the letters with a tighter line height.
  line: { fontFamily: fonts.display, fontSize: 86, lineHeight: 102, marginTop: -22 },
  subtitle: { fontFamily: fonts.body, fontSize: 17 },
  actions: { flexDirection: 'row', gap: 10, marginTop: 22, minHeight: 56 },
  button: { minHeight: 56, paddingHorizontal: 18, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  main: { flex: 1 },
  other: { backgroundColor: 'rgba(0,0,0,.2)' },
  buttonText: { fontFamily: fonts.bold, fontSize: 17 },
});
