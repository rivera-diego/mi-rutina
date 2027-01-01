import { router } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import { Back, Icon, Page, useUI } from '../ui';

const options = [
  ['system', 'Sistema', 'phone-portrait-outline'],
  ['light', 'Claro', 'sunny-outline'],
  ['dark', 'Oscuro', 'moon-outline'],
];

export default function Appearance() {
  const { mode, changeMode, colors, ui } = useUI();

  return (
    <Page>
      <Back onPress={() => router.back()} />
      <Text style={ui.title}>Apariencia</Text>
      <View accessibilityRole="radiogroup" style={{ gap: 8 }}>
        {options.map(([value, label, icon]) => (
          <Pressable key={value} accessibilityRole="radio" accessibilityState={{ checked: mode === value }}
            onPress={() => changeMode(value)} style={[ui.row, mode === value && ui.completed]}>
            <Icon name={icon} color={colors.accent} />
            <View style={ui.rowText}><Text style={ui.rowTitle}>{label}</Text></View>
            {mode === value && <Icon name="checkmark-circle" color={colors.accent} />}
          </Pressable>
        ))}
      </View>
    </Page>
  );
}
