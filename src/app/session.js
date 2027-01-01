import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { exerciseMedia, exercises } from '../catalog';
import { ExerciseTechnique } from '../exercise-technique';
import { plateOf } from '../plates';
import { CardioForm, SetTable } from '../sets';
import { completedExercises, isExerciseDone, previousRecord, useWorkouts } from '../store';
import { SessionSummary } from '../session-summary';
import { Back, Button, fonts, goHome, Icon, IconButton, Page, Touch, useUI } from '../ui';

const clock = seconds => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;

function Rest({ until, onChange }) {
  const { ui } = useUI();
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(timer);
  }, []);
  const seconds = Math.max(0, Math.ceil((until - now) / 1000));
  return (
    <Animated.View entering={FadeInDown.duration(200)} style={styles.rest}>
      <View style={styles.fill}>
        <Text style={ui.caption}>{seconds ? 'Descanso' : 'A la siguiente'}</Text>
        <Text style={[ui.title, styles.clock]} maxFontSizeMultiplier={1.1}>{clock(seconds)}</Text>
      </View>
      {seconds > 0 && <>
        <Button title="−30 s" onPress={() => onChange(until - 30000)} />
        <Button title="+30 s" onPress={() => onChange(until + 30000)} />
      </>}
      <Button title={seconds ? 'Saltar' : 'Listo'} onPress={() => onChange(null)} />
    </Animated.View>
  );
}

export default function Session() {
  const { ui } = useUI();
  const { id } = useLocalSearchParams();
  const { sessions, update, confirmFinish } = useWorkouts();
  const session = sessions.find(item => item.id === id);
  const plate = plateOf(session?.workoutId);

  if (!session) return <Page><Back onPress={goHome} /><Text style={ui.title}>Este entrenamiento ya no existe</Text></Page>;
  if (session.finishedAt) return <SessionSummary session={session} plate={plate} />;

  const { items, entries } = session;
  const index = items[session.index] ? session.index : 0;
  const isDone = ([exercise, target]) => isExerciseDone(entries[exercise], target);
  const done = isDone(items[index]);
  // The next one still to do, going back to any that were skipped.
  const next = items.map((_, i) => (index + 1 + i) % items.length).find(i => i !== index && !isDone(items[i]));
  const variant = done ? 'primary' : 'quiet';

  return (
    <Exercise key={items[index][0]} session={session} item={items[index]} position={index} plate={plate} footer={<View style={ui.footer}>
      {session.restUntil && <Rest until={session.restUntil} onChange={restUntil => update(id, { restUntil })} />}
      <View style={styles.actions}>
        <View style={styles.fill}>
          <Button title="Ejercicios" onPress={() => router.push({ pathname: '/session-exercises', params: { id } })} />
        </View>
        <View style={styles.main}>
          {next === undefined
            ? <Button title="Terminar sesión" variant={variant} plate={plate} onPress={() => confirmFinish(id)} />
            : <Button title="Siguiente" icon="arrow-forward" variant={variant} plate={plate} onPress={() => update(id, { index: next })} />}
        </View>
      </View>
    </View>} />
  );
}

function Exercise({ session, item: [exerciseId, target, goal], position, plate, footer }) {
  const { ui } = useUI();
  const { sessions, saveEntry, restFor, setRest } = useWorkouts();
  const [technique, setTechnique] = useState(false);
  const { id, items, entries } = session;
  const exercise = exercises[exerciseId];
  const entry = entries[exerciseId] ?? { sets: [] };
  const completed = completedExercises(items, entries);
  const done = isExerciseDone(entry, target);
  const rest = restFor(exerciseId);
  const text = { color: plate.ink };

  function saveSets(sets, startRest) {
    // An exercise reopened by hand goes back to being completed by its sets.
    const changes = entry.done === false ? { sets, done: undefined } : { sets };
    return saveEntry(id, exerciseId, changes, startRest ? Date.now() + rest * 1000 : undefined);
  }

  const header = (
    <View style={[styles.header, { backgroundColor: plate.bg }]}>
      <View style={ui.between}>
        <Back label={session.name} color={plate.ink} onPress={() => router.back()} />
        <Text style={[ui.label, text]}>{position + 1} de {items.length}</Text>
      </View>
      <View accessible accessibilityRole="progressbar" accessibilityLabel={`${completed} de ${items.length} ejercicios terminados`}
        accessibilityValue={{ min: 0, max: items.length, now: completed }} style={styles.segments}>
        {items.map(([exercise, sets], i) => (
          <View key={exercise} style={[styles.segment, { backgroundColor: plate.ink, opacity: isExerciseDone(entries[exercise], sets) ? 1 : .3 },
            i === position && styles.current]} />
        ))}
      </View>
      <Touch accessibilityState={{ expanded: technique }} accessibilityLabel={`${exercise.name}, ${technique ? 'ocultar' : 'ver'} técnica`}
        onPress={() => setTechnique(value => !value)} style={styles.heading}>
        <View style={styles.fill}>
          <Text style={[styles.name, text]} maxFontSizeMultiplier={1.2}>{exercise.name}</Text>
          <Text style={[ui.body, text]}>{exercise.duration ?? `${target} series de ${goal}`}</Text>
          <View style={styles.link}>
            <Text style={[ui.label, text]}>{technique ? 'Ocultar técnica' : 'Ver técnica'}</Text>
            <Icon name={technique ? 'chevron-up' : 'chevron-down'} color={plate.ink} size={18} />
          </View>
        </View>
        <Image source={exerciseMedia[exerciseId].still} contentFit="contain" style={styles.image} />
      </Touch>
    </View>
  );

  return (
    <Page tint={plate} header={header} footer={footer}>
      {technique && <Animated.View entering={FadeInDown.duration(200)}><ExerciseTechnique id={exerciseId} /></Animated.View>}
      {exercise.duration
        ? <CardioForm sets={entry.sets} goal={exercise.duration} plate={plate} onSave={saveSets} />
        : <SetTable sets={entry.sets} target={target} goal={goal} plate={plate} previous={previousRecord(sessions, exerciseId, id)} onSave={saveSets} />}
      {!exercise.duration && <View style={ui.between}>
        <View style={ui.rowText}>
          <Text style={ui.label}>Descanso entre series</Text>
          <Text style={ui.caption}>Solo para este ejercicio</Text>
        </View>
        <IconButton label="Bajar descanso" icon="remove" disabled={rest <= 30} onPress={() => setRest(exerciseId, rest - 30)} />
        <Text style={[ui.h2, styles.restLength]}>{clock(rest)}</Text>
        <IconButton label="Subir descanso" icon="add" disabled={rest >= 600} onPress={() => setRest(exerciseId, rest + 30)} />
      </View>}
      <Button title={done ? 'Volver a marcar pendiente' : 'Marcar como terminado'} onPress={() => saveEntry(id, exerciseId, { done: !done })} />
    </Page>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: 20, paddingBottom: 18, gap: 10 },
  segments: { flexDirection: 'row', alignItems: 'center', gap: 4, height: 10 },
  segment: { flex: 1, height: 4, borderRadius: 2 },
  current: { height: 10 },
  heading: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingTop: 6 },
  name: { fontFamily: fonts.display, fontSize: 36, lineHeight: 36, marginBottom: 4 },
  image: { width: 100, height: 100, borderRadius: 12, backgroundColor: '#ffffff' },
  link: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 6 },
  restLength: { width: 58, textAlign: 'center' },
  actions: { flexDirection: 'row', gap: 10 },
  fill: { flex: 1 },
  main: { flex: 1.5 },
  rest: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  clock: { fontVariant: ['tabular-nums'] },
});
