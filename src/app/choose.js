import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { workouts } from '../catalog';
import { plateOf } from '../plates';
import { useWorkouts } from '../store';
import { Back, fonts, Icon, Page, Touch, useUI } from '../ui';
import { shortDate, weekdayName } from '../week';

export default function Choose() {
  const { ui } = useUI();
  const { date } = useLocalSearchParams();
  const { sessions, week, start, plan } = useWorkouts();

  function choose(workout) {
    if (date) {
      if (plan(date, workout.id)) router.back();
    } else start(workout, id => router.replace({ pathname: '/session', params: { id } }));
  }

  return (
    <Page>
      <Back onPress={() => router.back()} />
      <Text style={ui.title}>{date ? `¿Qué entrenas el ${weekdayName(date)} ${shortDate(date)}?` : '¿Qué entrenas hoy?'}</Text>
      {workouts.map(workout => {
        const last = sessions.findLast(session => session.finishedAt && session.workoutId === workout.id);
        const planned = date && week.planned[date] === workout.id;
        const { bg, ink } = plateOf(workout.id);
        const text = { color: ink };
        return (
          <Touch key={workout.id} accessibilityState={{ selected: Boolean(planned) }} onPress={() => choose(workout)}
            style={[styles.tile, { backgroundColor: bg }]}>
            <View style={ui.rowText}>
              <Text style={[styles.name, text]}>{workout.name}</Text>
              <Text style={[ui.label, text]}>{workout.subtitle}</Text>
              <Text style={[ui.body, text]}>{last ? `Última vez, ${weekdayName(last.date)} ${shortDate(last.date)}` : 'Todavía no lo has hecho'}</Text>
            </View>
            <Icon name={planned ? 'checkmark-circle' : date ? 'add' : 'arrow-forward'} color={ink} size={28} />
          </Touch>
        );
      })}
    </Page>
  );
}

const styles = StyleSheet.create({
  tile: { flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: 16, paddingHorizontal: 18, paddingVertical: 16 },
  name: { fontFamily: fonts.display, fontSize: 42, lineHeight: 44 },
});
