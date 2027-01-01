import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { useWorkouts } from '../store';
import { Back, Icon, Page, Touch, useUI } from '../ui';
import { capitalize, goalOf, WEEKDAYS } from '../week';

// The week that repeats itself.
export default function Schedule() {
  const { colors, ui } = useUI();
  const { week, lookOf } = useWorkouts();
  const goal = goalOf(week);
  return (
    <Page>
      <Back onPress={() => router.back()} />
      <Text style={ui.title}>Mi semana</Text>
      <Text style={ui.body}>Elige qué haces cada día. Se repite sola todas las semanas, y en el calendario puedes cambiar un día suelto.</Text>
      <View>
        {WEEKDAYS.map((name, i) => {
          const id = week.schedule[i];
          const look = id && lookOf(id);
          return (
            <Touch key={name} onPress={() => router.push({ pathname: '/choose', params: { weekday: i } })} style={ui.row}>
              <View style={[styles.plate, { backgroundColor: look ? look.plate.bg : colors.border }]} />
              <View style={ui.rowText}>
                <Text style={ui.caption}>{capitalize(name)}</Text>
                <Text style={look ? ui.h2 : ui.label}>{look ? look.name : 'Libre'}</Text>
              </View>
              <Icon name={look ? 'chevron-forward' : 'add'} color={colors.muted} />
            </Touch>
          );
        })}
      </View>
      {week.schedule.some(Boolean) && <Text style={ui.body}>Tu meta es de {goal} {goal === 1 ? 'entrenamiento' : 'entrenamientos'} por semana.</Text>}
    </Page>
  );
}

const styles = StyleSheet.create({
  plate: { width: 12, height: 44, borderRadius: 4 },
});
