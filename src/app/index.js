import { router } from 'expo-router';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { exercises, workouts } from '../catalog';
import { completedExercises, formatDate, isExerciseDone, useWorkouts } from '../store';
import { Button, ExerciseRow, Icon, IconButton, Page, useToday, useUI, WeekStrip } from '../ui';
import { hasWork, suggest, weekdayName, weekStart, weekStatus } from '../week';

function describe({ reason, date }) {
  if (reason === 'today') return 'Planeado para hoy';
  if (reason === 'pending') return `Pendiente del ${weekdayName(date)}`;
  if (reason === 'upcoming') return `Próximo: ${weekdayName(date)}`;
  return 'Te toca';
}

export default function Home() {
  const { colors, ui } = useUI();
  const { sessions, week, failed, start, update } = useWorkouts();
  const today = useToday();
  const { days, count } = weekStatus(weekStart(today), sessions, week.planned, today);
  const open = sessions.findLast(session => !session.finishedAt && session.date === today);
  const stale = sessions.findLast(session => !session.finishedAt && session.date < today && hasWork(session));
  const suggestion = suggest(workouts, sessions, week, today);
  const workout = open ?? workouts.find(item => item.id === suggestion.workoutId);

  function show(id) {
    router.push({ pathname: '/session', params: { id } });
  }

  function showExercise(id, index) {
    if (!open) router.push({ pathname: '/guide', params: { id } });
    else if (update(open.id, { index })) show(open.id);
  }

  return (
    <Page footer={<View style={[ui.footer, styles.actions]}>
      <View style={styles.fill}><Button title="Elegir otro" onPress={() => router.push('/choose')} /></View>
      {workout && <View style={styles.main}>
        <Button title={open ? 'Continuar' : suggestion.reason === 'upcoming' ? 'Hacerlo hoy' : 'Empezar'}
          icon={open ? 'play' : 'arrow-forward'} variant="primary"
          onPress={() => open ? show(open.id) : start(workout, show)} />
      </View>}
    </View>}>
      <View style={styles.header}>
        <View style={[styles.logo, { backgroundColor: colors.accent }]}><Icon name="barbell" color={colors.ink} size={25} /></View>
        <Text style={[ui.rowTitle, styles.brand]}>Mi Rutina</Text>
        <IconButton label="Catálogo de ejercicios" icon="grid-outline" onPress={() => router.push('/catalog')} />
        <IconButton label="Historial" icon="time-outline" onPress={() => router.push('/history')} />
        <IconButton label="Apariencia" icon="contrast-outline" onPress={() => router.push('/appearance')} />
      </View>
      {failed && <View style={[ui.card, { backgroundColor: colors.warning }]}>
        <Text style={ui.body}>No se pudieron leer tus registros. No se guardará nada para no sobrescribirlos.</Text>
      </View>}
      {stale && <StaleSession session={stale} onContinue={() => show(stale.id)} />}
      <WeekStrip days={days} today={today} count={count} goal={week.goal} onPress={() => router.push('/week')} />
      {workout ? <>
        <View style={styles.intro}>
          <Text style={ui.accent}>{open ? 'En curso' : describe(suggestion)}</Text>
          <Text style={ui.title}>{workout.name}</Text>
          <Text style={ui.caption}>{open
            ? `${completedExercises(open.items, open.entries)} de ${open.items.length} ejercicios terminados`
            : `${workout.subtitle} · ${workout.items.length} ejercicios`}</Text>
        </View>
        {workout.items.map(([id, sets, reps], index) => (
          <ExerciseRow key={id} id={id} name={exercises[id].name}
            subtitle={exercises[id].duration ?? `${sets} series · ${reps} reps`}
            done={isExerciseDone(open?.entries[id], sets)} active={open?.index === index}
            onPress={() => showExercise(id, index)} />
        ))}
      </> : <View style={styles.intro}>
        <Text style={ui.title}>Meta completada</Text>
        <Text style={ui.caption}>Terminaste tus entrenamientos de esta semana. Si quieres entrenar más, elige uno.</Text>
      </View>}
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
      <Text style={ui.h2}>Quedó sin terminar</Text>
      <Text style={ui.body}>{session.name} · {weekdayName(session.date)} {formatDate(session.date)}</Text>
      <Button title="Terminar con lo registrado" icon="checkmark" variant="primary" onPress={() => finish(session.id)} />
      <View style={styles.actions}>
        <View style={styles.fill}><Button title="Continuar" onPress={onContinue} /></View>
        <View style={styles.fill}><Button title="Descartar" onPress={discard} /></View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  logo: { width: 38, height: 38, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  brand: { fontSize: 17, flex: 1 },
  intro: { gap: 4, marginTop: 4 },
  actions: { flexDirection: 'row', gap: 8 },
  fill: { flex: 1 },
  main: { flex: 1.5 },
});
