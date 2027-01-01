import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { Barbell, WeekDays } from '../../barbell';
import { exercises } from '../../catalog';
import { Hero } from '../../hero';
import { ironPlate } from '../../plates';
import { describeSets } from '../../progress';
import { exerciseCount } from '../../routines';
import { completedExercises, formatDate, isExerciseDone, sessionSummary, useWorkouts } from '../../store';
import { Button, ExerciseRow, Icon, Page, Touch, useToday, useUI } from '../../ui';
import { addDays, goalOf, hasWork, suggest, weekdayName, weekStart, weekStatus } from '../../week';

// Counts about 45 seconds of work per set, plus its rest.
function estimateMinutes(items, restFor) {
  const seconds = items.reduce((total, [id, sets]) =>
    total + (exercises[id].duration ? parseInt(exercises[id].duration, 10) * 60 : sets * (45 + restFor(id))), 0);
  return Math.round(seconds / 300) * 5;
}

const show = id => router.push({ pathname: '/session', params: { id } });
const showDetail = id => router.push({ pathname: '/session', params: { id, view: 'detail' } });
const showGuide = id => router.push({ pathname: '/guide', params: { id } });
const choose = date => router.push({ pathname: '/choose', params: date ? { date } : {} });

export default function Home() {
  const today = useToday();
  // A new day starts over on that day.
  return <Week key={today} today={today} />;
}

function Week({ today }) {
  const { ui } = useUI();
  const workouts = useWorkouts();
  const { sessions, week, failed } = workouts;
  const [date, setDate] = useState(today);
  const { days, count } = weekStatus(weekStart(today), sessions, week, today);
  const day = days.find(item => item.date === date);
  const stale = sessions.findLast(session => !session.finishedAt && session.date < today && hasWork(session));

  // Starting a routine is always for today, whatever the day on screen.
  const start = routine => workouts.start(routine, id => {
    setDate(today);
    show(id);
  });
  const { plate, list, next, ...poster } = date === today ? describeToday(workouts, day, start) : describeDay(workouts, day, today, start);

  return (
    <Page tab tint={plate} header={<Hero plate={plate} {...poster} corner={
      <Touch accessibilityLabel="Ajustes" onPress={() => router.push('/settings')} style={styles.corner}>
        <Icon name="settings-outline" color={plate.ink} size={24} />
      </Touch>} />}>
      {failed && <View style={ui.card}>
        <Text style={ui.body}>No se pudieron leer tus registros. No se guardará nada para no sobrescribirlos.</Text>
      </View>}
      {stale && <StaleSession session={stale} onContinue={() => show(stale.id)} />}
      <View>
        <View style={[ui.between, styles.heading]}>
          <Text style={ui.h2}>Esta semana</Text>
          {date === today ? <Text style={ui.label}>{count} de {goalOf(week)}</Text>
            : <Touch onPress={() => setDate(today)} style={styles.back}>
              <Icon name="arrow-undo" size={18} /><Text style={ui.label}>Volver a hoy</Text>
            </Touch>}
        </View>
        {/* Only answers to the touch. It leads nowhere, as it is easy to press by accident. */}
        <Touch accessible={false}><Barbell done={days.flatMap(item => item.done)} goal={goalOf(week)} /></Touch>
        <WeekDays days={days} today={today} selected={date} onSelect={setDate} />
      </View>
      {list?.length > 0 && <View>
        <Text style={ui.h2}>Ejercicios</Text>
        {list.map(({ id, ...row }) => <ExerciseRow key={id} id={id} name={exercises[id].name} plate={plate} {...row} />)}
      </View>}
      {next && <Touch onPress={() => setDate(next.date)} disabled={!days.some(item => item.date === next.date)} solid style={[ui.card, ui.between]}>
        <View style={ui.rowText}>
          <Text style={ui.caption}>{next.label}</Text>
          <Text style={ui.h2}>{next.name}</Text>
        </View>
        <View style={[styles.next, { backgroundColor: next.plate.bg }]} />
      </Touch>}
    </Page>
  );
}

const target = (id, sets, reps) => exercises[id].duration ?? `${sets} series de ${reps}`;
const planned = items => items.map(([id, sets, reps]) => ({ id, subtitle: target(id, sets, reps), onPress: () => showGuide(id) }));
const logged = session => Object.entries(session.entries).filter(([, entry]) => entry.sets.length)
  .map(([id, entry]) => ({ id, subtitle: describeSets(entry.sets), onPress: () => showGuide(id) }));

function dayLabel(date, today) {
  return date === addDays(today, 1) ? 'mañana' : `el ${weekdayName(date)}`;
}

// What the home screen says about today.
function describeToday({ routines, sessions, week, lookOf, update, restFor }, day, start) {
  const today = day.date;
  const open = sessions.findLast(session => !session.finishedAt && session.date === today);
  if (open) {
    const { name, plate } = lookOf(open.workoutId, open);
    return {
      plate, label: 'En curso', title: name,
      subtitle: `${completedExercises(open.items, open.entries)} de ${open.items.length} ejercicios terminados`,
      actions: [['Continuar', () => show(open.id)], ['Elegir otra', () => choose()]],
      list: open.items.map(([id, sets, reps], index) => ({
        id, subtitle: target(id, sets, reps), done: isExerciseDone(open.entries[id], sets), active: open.index === index,
        onPress: () => { if (update(open.id, { index })) show(open.id); },
      })),
    };
  }

  const suggestion = suggest(routines, sessions, week, today);
  const routine = routines.find(item => item.id === suggestion.workoutId);
  const look = routine && lookOf(routine.id);
  const labels = {
    today: () => 'Hoy te toca', pending: () => `Pendiente del ${weekdayName(suggestion.date)}`,
    upcoming: () => `Te toca ${dayLabel(suggestion.date, today)}`, next: () => 'Lo siguiente',
  };

  // Once trained, the day is over unless another routine was planned for it.
  const done = day.done.at(-1);
  if (done && suggestion.reason !== 'today') {
    const { name, plate } = lookOf(done.workoutId, done);
    return {
      plate, label: 'Hecho hoy', title: name, subtitle: sessionSummary(done),
      actions: [['Ver registro', () => showDetail(done.id)], ['Entrenar más', () => choose()]], list: logged(done),
      next: routine && { ...look, date: suggestion.date, label: labels[suggestion.reason]() },
    };
  }
  if (!routine) return {
    plate: ironPlate, label: 'Para empezar', title: 'Crea tu rutina', subtitle: 'Desde una plantilla o con los ejercicios que quieras.',
    actions: [['Nueva rutina', () => router.push('/new-routine')]],
  };
  if (suggestion.reason === 'upcoming') return {
    plate: ironPlate, label: 'Hoy descansas', title: 'Día libre', subtitle: `${look.name} te toca ${dayLabel(suggestion.date, today)}.`,
    actions: [['Entrenar igual', () => choose()]],
    next: { ...look, date: suggestion.date, label: labels.upcoming() },
  };
  return {
    plate: look.plate, label: labels[suggestion.reason](), title: look.name,
    subtitle: `${exerciseCount(routine.items)}, unos ${estimateMinutes(routine.items, restFor)} min`,
    actions: [['Empezar', () => start(routine)], ['Elegir otra', () => choose()]], list: planned(routine.items),
  };
}

// What it says about any other day of this week.
function describeDay({ routines, lookOf, restFor }, { date, done, plan }, today, start) {
  const name = weekdayName(date);
  const past = date < today;
  const session = done.at(-1);
  if (session) {
    const look = lookOf(session.workoutId, session);
    return {
      plate: look.plate, label: `Hecho el ${name}`, title: look.name, subtitle: sessionSummary(session),
      actions: [['Ver registro', () => showDetail(session.id)]], list: logged(session),
    };
  }
  const routine = routines.find(item => item.id === plan);
  if (routine) {
    const look = lookOf(plan);
    return {
      plate: look.plate, label: past ? `Pendiente del ${name}` : `Para ${dayLabel(date, today)}`, title: look.name,
      subtitle: `${exerciseCount(routine.items)}, unos ${estimateMinutes(routine.items, restFor)} min`,
      actions: past ? [['Hacerla hoy', () => start(routine)]] : [['Hacerla hoy', () => start(routine)], ['Cambiar', () => choose(date)]],
      list: planned(routine.items),
    };
  }
  return past
    ? { plate: ironPlate, label: `El ${name}`, title: 'Sin entrenar', subtitle: 'No hay nada registrado ese día.', actions: [] }
    : { plate: ironPlate, label: `Para ${dayLabel(date, today)}`, title: 'Día libre', subtitle: 'Descansas, o eliges una rutina.', actions: [['Elegir rutina', () => choose(date)]] };
}

function StaleSession({ session, onContinue }) {
  const { colors, ui } = useUI();
  const { finish, remove, lookOf } = useWorkouts();
  const { name } = lookOf(session.workoutId, session);

  function discard() {
    Alert.alert('¿Descartar entrenamiento?', `Se borrarán las series de ${name} del ${formatDate(session.date)}.`, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Descartar', style: 'destructive', onPress: () => remove(session.id) },
    ]);
  }

  return (
    <View style={[ui.card, { backgroundColor: colors.warning }]}>
      <View>
        <Text style={ui.h2}>Quedó sin terminar</Text>
        <Text style={ui.body}>{name}, {weekdayName(session.date)} {formatDate(session.date)}</Text>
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
  heading: { minHeight: 44 },
  back: { flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 44 },
  next: { width: 14, height: 56, borderRadius: 4 },
  actions: { flexDirection: 'row', gap: 10 },
  fill: { flex: 1 },
});
