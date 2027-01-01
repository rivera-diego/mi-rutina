import { router, useLocalSearchParams } from 'expo-router';
import { Text } from 'react-native';
import { askPlan } from '../planning';
import { RoutineTile } from '../routine-tile';
import { useWorkouts } from '../store';
import { Back, Button, Page, useUI } from '../ui';
import { counts, planFor, shortDate, WEEKDAYS, weekdayName } from '../week';

// Picks a routine for a date, for a weekday of every week, or without params, to start it now.
export default function Choose() {
  const { ui } = useUI();
  const { date, weekday } = useLocalSearchParams();
  const workouts = useWorkouts();
  const { routines, sessions, week, start, planEvery } = workouts;
  const day = weekday === undefined ? null : Number(weekday);
  const current = date ? planFor(date, week) : day === null ? null : week.schedule[day];
  const title = date ? `¿Qué haces el ${weekdayName(date)} ${shortDate(date)}?` : day === null ? '¿Qué entrenas hoy?' : `¿Qué haces los ${WEEKDAYS[day].replace(/o$/, 'os')}?`;

  function choose(routine) {
    if (date) askPlan(workouts, date, routine.id, () => router.back());
    else if (day !== null) { if (planEvery(day, routine.id)) router.back(); }
    else start(routine, id => router.replace({ pathname: '/session', params: { id } }));
  }

  return (
    <Page>
      <Back onPress={() => router.back()} />
      <Text style={ui.title}>{title}</Text>
      {day !== null && current && <Button title="Dejar libre" onPress={() => { if (planEvery(day, null)) router.back(); }} />}
      {routines.map(routine => {
        const last = sessions.findLast(session => counts(session) && session.workoutId === routine.id);
        return <RoutineTile key={routine.id} routine={routine} selected={routine.id === current}
          detail={last ? `Última vez, ${weekdayName(last.date)} ${shortDate(last.date)}` : 'Todavía no la has hecho'}
          icon={date || day !== null ? 'add' : 'arrow-forward'} onPress={() => choose(routine)} />;
      })}
      <Button title="Nueva rutina" icon="add" onPress={() => router.push('/new-routine')} />
    </Page>
  );
}
