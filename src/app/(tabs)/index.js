import { router } from 'expo-router';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { Barbell, WeekDays } from '../../barbell';
import { exercises, workouts } from '../../catalog';
import { Hero } from '../../hero';
import { ironPlate, plateOf } from '../../plates';
import { completedExercises, formatDate, isExerciseDone, sessionSummary, useWorkouts } from '../../store';
import { Button, ExerciseRow, Icon, Page, Touch, useToday, useUI } from '../../ui';
import { hasWork, suggest, weekdayName, weekStart, weekStatus } from '../../week';

const labels = {
  today: () => 'Planeado para hoy',
  pending: date => `Pendiente del ${weekdayName(date)}`,
  upcoming: date => `Planeado para el ${weekdayName(date)}`,
  next: () => 'Te toca hoy',
};

// Counts about 45 seconds of work per set, plus its rest.
function estimateMinutes(items, restFor) {
  const seconds = items.reduce((total, [id, sets]) =>
    total + (exercises[id].duration ? parseInt(exercises[id].duration, 10) * 60 : sets * (45 + restFor(id))), 0);
  return Math.round(seconds / 300) * 5;
}

export default function Home() {
  const { ui } = useUI();
  const { sessions, week, failed, start, update, restFor } = useWorkouts();
  const today = useToday();
  const { days, count } = weekStatus(weekStart(today), sessions, week.planned, today);
  const done = days.flatMap(day => day.done);
  const doneToday = days.find(day => day.date === today).done.at(-1);
  const open = sessions.findLast(session => !session.finishedAt && session.date === today);
  const stale = sessions.findLast(session => !session.finishedAt && session.date < today && hasWork(session));
  const suggestion = suggest(workouts, sessions, week, today);
  const suggested = workouts.find(item => item.id === suggestion.workoutId);
  // Once trained, the day is over unless another workout was planned for it.
  const rest = !open && doneToday && suggestion.reason !== 'today';
  const workout = open ?? (rest ? null : suggested);
  const plate = open ? plateOf(open.workoutId) : rest ? plateOf(doneToday.workoutId) : suggested ? plateOf(suggested.id) : ironPlate;

  const show = id => router.push({ pathname: '/session', params: { id } });
  const choose = () => router.push('/choose');

  function showExercise(id, index) {
    if (!open) router.push({ pathname: '/guide', params: { id } });
    else if (update(open.id, { index })) show(open.id);
  }

  function poster() {
    if (open) return {
      label: 'En curso', title: open.name,
      subtitle: `${completedExercises(open.items, open.entries)} de ${open.items.length} ejercicios terminados`,
      actions: [['Continuar', () => show(open.id)], ['Elegir otro', choose]],
    };
    if (rest) return {
      label: 'Hecho hoy', title: doneToday.name, subtitle: sessionSummary(doneToday),
      actions: [['Ver registro', () => router.push({ pathname: '/progress', params: { id: doneToday.id } })], ['Entrenar más', choose]],
    };
    if (suggested) return {
      label: labels[suggestion.reason](suggestion.date), title: suggested.name,
      subtitle: `${suggested.items.length} ejercicios, unos ${estimateMinutes(suggested.items, restFor)} min`,
      actions: [[suggestion.reason === 'upcoming' ? 'Hacerlo hoy' : 'Empezar', () => start(suggested, show)], ['Elegir otro', choose]],
    };
    return {
      label: 'Cumpliste tu meta', title: 'Semana completa', subtitle: 'Descansa, o entrena algo más si te apetece.',
      actions: [['Elegir entrenamiento', choose]],
    };
  }

  return (
    <Page tab tint={plate} header={<Hero plate={plate} {...poster()} corner={
      <Touch accessibilityLabel="Ajustes" onPress={() => router.push('/settings')} style={styles.corner}>
        <Icon name="settings-outline" color={plate.ink} size={24} />
      </Touch>} />}>
      {failed && <View style={ui.card}>
        <Text style={ui.body}>No se pudieron leer tus registros. No se guardará nada para no sobrescribirlos.</Text>
      </View>}
      {stale && <StaleSession session={stale} onContinue={() => show(stale.id)} />}
      <Touch accessibilityLabel={`Esta semana, ${count} de ${week.goal} entrenamientos. Planear`} onPress={() => router.push('/week')} style={styles.week}>
        <View style={ui.between}>
          <Text style={ui.h2}>Esta semana</Text>
          <Text style={ui.label}>{count} de {week.goal}</Text>
        </View>
        <Barbell done={done} goal={week.goal} />
        <WeekDays days={days} today={today} />
      </Touch>
      {workout && <View>
        <Text style={ui.h2}>Ejercicios</Text>
        {workout.items.map(([id, sets, reps], index) => (
          <ExerciseRow key={id} id={id} name={exercises[id].name} plate={plate}
            subtitle={exercises[id].duration ?? `${sets} series de ${reps}`}
            done={isExerciseDone(open?.entries[id], sets)} active={open?.index === index}
            onPress={() => showExercise(id, index)} />
        ))}
      </View>}
      {rest && suggested && <Touch onPress={() => router.push('/week')} style={[ui.card, ui.between]}>
        <View style={ui.rowText}>
          <Text style={ui.caption}>{suggestion.reason === 'next' ? 'Lo siguiente' : labels[suggestion.reason](suggestion.date)}</Text>
          <Text style={ui.h2}>{suggested.name}</Text>
        </View>
        <View style={[styles.next, { backgroundColor: plateOf(suggested.id).bg }]} />
      </Touch>}
    </Page>
  );
}

function StaleSession({ session, onContinue }) {
  const { colors, ui } = useUI();
  const { finish, remove } = useWorkouts();

  function discard() {
    Alert.alert('¿Descartar entrenamiento?', `Se borrarán las series de ${session.name} del ${formatDate(session.date)}.`, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Descartar', style: 'destructive', onPress: () => remove(session.id) },
    ]);
  }

  return (
    <View style={[ui.card, { backgroundColor: colors.warning }]}>
      <View>
        <Text style={ui.h2}>Quedó sin terminar</Text>
        <Text style={ui.body}>{session.name}, {weekdayName(session.date)} {formatDate(session.date)}</Text>
      </View>
      <Button title="Terminar con lo registrado" variant="primary" onPress={() => finish(session.id)} />
      <View style={styles.actions}>
        <View style={styles.fill}><Button title="Continuar" onPress={onContinue} /></View>
        <View style={styles.fill}><Button title="Descartar" onPress={discard} /></View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  corner: { width: 48, height: 48, marginRight: -12, alignItems: 'center', justifyContent: 'center' },
  week: { gap: 8, paddingBottom: 8 },
  next: { width: 14, height: 56, borderRadius: 4 },
  actions: { flexDirection: 'row', gap: 10 },
  fill: { flex: 1 },
});
