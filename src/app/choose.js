import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import { workouts } from '../catalog';
import { useWorkouts } from '../store';
import { Back, Icon, Page, useUI } from '../ui';
import { shortDate, weekdayName } from '../week';

export default function Choose() {
  const { colors, ui } = useUI();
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
      <Text style={ui.title}>{date ? `Planear ${weekdayName(date)} ${shortDate(date)}` : '¿Qué entrenas hoy?'}</Text>
      {workouts.map(workout => {
        const last = sessions.findLast(session => session.finishedAt && session.workoutId === workout.id);
        const planned = date && week.planned[date] === workout.id;
        return (
          <Pressable key={workout.id} accessibilityRole="button" onPress={() => choose(workout)}
            style={({ pressed }) => [ui.card, planned && ui.active, pressed && ui.dim]}>
            <View style={ui.between}>
              <View style={ui.rowText}>
                <Text style={ui.h2}>{workout.name}</Text>
                <Text style={ui.caption}>{workout.subtitle} · {workout.items.length} ejercicios</Text>
                <Text style={ui.caption}>{last ? `Última vez: ${weekdayName(last.date)} ${shortDate(last.date)}` : 'Todavía no lo has hecho'}</Text>
              </View>
              <Icon name={planned ? 'checkmark-circle' : date ? 'add' : 'arrow-forward'} color={colors.accent} />
            </View>
          </Pressable>
        );
      })}
    </Page>
  );
}
