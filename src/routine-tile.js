import { StyleSheet, Text, View } from 'react-native';
import { exercises } from './catalog';
import { plateOf } from './plates';
import { musclesOf } from './routines';
import { fonts, Icon, Touch, useUI } from './ui';
import { capitalize } from './week';

// A routine or template in its own color. `detail` is the last line.
export function RoutineTile({ routine, detail, icon = 'chevron-forward', selected = false, onPress }) {
  const { ui } = useUI();
  const { bg, ink } = plateOf(routine.color);
  const text = { color: ink };
  const muscles = musclesOf(routine.items, exercises).slice(0, 3).join(', ').toLowerCase();
  const count = routine.items.length === 1 ? '1 ejercicio' : `${routine.items.length} ejercicios`;
  return (
    <Touch accessibilityState={{ selected }} onPress={onPress} style={[styles.tile, { backgroundColor: bg }]}>
      <View style={ui.rowText}>
        <Text style={[styles.name, text]}>{routine.name}</Text>
        <Text style={[ui.label, text]}>{muscles ? capitalize(muscles) : 'Sin ejercicios todavía'}</Text>
        <Text style={[ui.body, text]}>{detail ?? count}</Text>
      </View>
      <Icon name={selected ? 'checkmark-circle' : icon} color={ink} size={26} />
    </Touch>
  );
}

const styles = StyleSheet.create({
  tile: { flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: 16, paddingHorizontal: 18, paddingVertical: 14 },
  name: { fontFamily: fonts.display, fontSize: 38, lineHeight: 45 },
});
