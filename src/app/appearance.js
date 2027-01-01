import { router } from 'expo-router';
import { Text, View } from 'react-native';
import { Back, Icon, Page, Touch, useUI } from '../ui';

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
      <View accessibilityRole="radiogroup">
        {options.map(([value, label, icon]) => (
          <Touch key={value} accessibilityRole="radio" accessibilityState={{ checked: mode === value }}
            onPress={() => changeMode(value)} style={ui.row}>
            <Icon name={icon} size={24} />
            <View style={ui.rowText}><Text style={ui.label}>{label}</Text></View>
            {mode === value && <Icon name="checkmark-circle" color={colors.accent} />}
          </Touch>
        ))}
      </View>
    </Page>
  );
}
