import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { exerciseMedia, exercises } from '../catalog';
import { ExerciseTechnique } from '../exercise-technique';
import { CardioForm, SetTable } from '../sets';
import { completedExercises, isExerciseDone, previousRecord, useWorkouts } from '../store';
import { Back, Button, Icon, IconButton, Page, showHistory, useUI } from '../ui';

const clock = seconds => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;

function Rest({ until, onChange }) {
  const { colors, ui } = useUI();
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(timer);
  }, []);
  const seconds = Math.max(0, Math.ceil((until - now) / 1000));
  return (
    <View style={[styles.rest, { backgroundColor: seconds ? colors.surface : colors.completed }]}>
      <View style={styles.fill}>
        <Text style={ui.caption}>{seconds ? 'Descanso' : 'Descanso terminado'}</Text>
        <Text style={[styles.clock, { color: colors.text }]}>{clock(seconds)}</Text>
      </View>
      {seconds > 0 && <>
        <Button title="−30 s" onPress={() => onChange(until - 30000)} />
        <Button title="+30 s" onPress={() => onChange(until + 30000)} />
      </>}
      <Button title={seconds ? 'Saltar' : 'Listo'} onPress={() => onChange(null)} />
    </View>
  );
}

export default function Session() {
  const { ui } = useUI();
  const { id } = useLocalSearchParams();
  const { sessions, update, confirmFinish } = useWorkouts();
  const session = sessions.find(item => item.id === id);

  if (!session || session.finishedAt) {
    return <Page><Back onPress={() => router.replace('/')} /><Text style={ui.body}>La sesión ya está cerrada.</Text></Page>;
  }

  const { items, entries } = session;
  const index = items[session.index] ? session.index : 0;
  const isDone = ([exercise, target]) => isExerciseDone(entries[exercise], target);
  // The next one still to do, going back to any that were skipped.
  const next = items.map((_, i) => (index + 1 + i) % items.length).find(i => i !== index && !isDone(items[i]));

  return (
    <Page key={items[index][0]} footer={<View style={ui.footer}>
      {session.restUntil && <Rest until={session.restUntil} onChange={restUntil => update(id, { restUntil })} />}
      <View style={styles.actions}>
        <View style={styles.fill}>
          <Button title="Ejercicios" onPress={() => router.push({ pathname: '/session-exercises', params: { id } })} />
        </View>
        <View style={styles.main}>
          {next === undefined
            ? <Button title="Terminar sesión" icon="checkmark" variant={isDone(items[index]) ? 'primary' : 'quiet'} onPress={() => confirmFinish(id, () => showHistory(id))} />
            : <Button title="Siguiente" icon="arrow-forward" variant={isDone(items[index]) ? 'primary' : 'quiet'} onPress={() => update(id, { index: next })} />}
        </View>
      </View>
    </View>}>
      <Exercise session={session} item={items[index]} position={index} />
    </Page>
  );
}

function Exercise({ session, item: [exerciseId, target, goal], position }) {
  const { colors, ui } = useUI();
  const { sessions, saveEntry, restFor, setRest } = useWorkouts();
  const [technique, setTechnique] = useState(false);
  const { id, items, entries } = session;
  const exercise = exercises[exerciseId];
  const entry = entries[exerciseId] ?? { sets: [] };
  const completed = completedExercises(items, entries);
  const done = isExerciseDone(entry, target);
  const rest = restFor(exerciseId);

  function saveSets(sets, startRest) {
    // An exercise reopened by hand goes back to being completed by its sets.
    const changes = entry.done === false ? { sets, done: undefined } : { sets };
    return saveEntry(id, exerciseId, changes, startRest ? Date.now() + rest * 1000 : undefined);
  }

  return (
    <>
      <View style={ui.between}>
        <Back label={session.name} onPress={() => router.back()} />
        <Text style={ui.accent}>{position + 1} de {items.length}</Text>
      </View>
      <View accessible accessibilityRole="progressbar" accessibilityLabel={`${completed} de ${items.length} ejercicios terminados`}
        accessibilityValue={{ min: 0, max: items.length, now: completed }}
        style={[styles.track, { backgroundColor: colors.raised }]}>
        <View style={[styles.progress, { backgroundColor: colors.accent, width: `${completed / items.length * 100}%` }]} />
      </View>
      <Pressable accessibilityRole="button" accessibilityState={{ expanded: technique }}
        accessibilityLabel={`${exercise.name}, ${technique ? 'ocultar' : 'ver'} técnica`}
        onPress={() => setTechnique(value => !value)} style={({ pressed }) => [styles.heading, pressed && ui.dim]}>
        <Image source={exerciseMedia[exerciseId].still} contentFit="contain" style={styles.image} />
        <View style={ui.rowText}>
          <Text style={ui.h2}>{exercise.name}</Text>
          <Text style={ui.caption}>{exercise.duration ? `Objetivo: ${exercise.duration}` : exercise.equipment}</Text>
          <View style={styles.link}>
            <Text style={ui.accent}>{technique ? 'Ocultar técnica' : 'Ver técnica'}</Text>
            <Icon name={technique ? 'chevron-up' : 'chevron-down'} color={colors.accent} size={16} />
          </View>
        </View>
      </Pressable>
      {technique && <ExerciseTechnique id={exerciseId} />}
      {exercise.duration
        ? <CardioForm sets={entry.sets} goal={exercise.duration} onSave={saveSets} />
        : <SetTable sets={entry.sets} target={target} goal={goal} previous={previousRecord(sessions, exerciseId, id)} onSave={saveSets} />}
      {!exercise.duration && <View style={[ui.between, styles.setting]}>
        <View style={ui.rowText}>
          <Text style={ui.rowTitle}>Descanso entre series</Text>
          <Text style={ui.caption}>Solo para este ejercicio</Text>
        </View>
        <IconButton label="Bajar descanso" icon="remove" disabled={rest <= 30} onPress={() => setRest(exerciseId, rest - 30)} />
        <Text style={ui.rowTitle}>{clock(rest)}</Text>
        <IconButton label="Subir descanso" icon="add" disabled={rest >= 600} onPress={() => setRest(exerciseId, rest + 30)} />
      </View>}
      <Button title={done ? 'Volver a marcar pendiente' : 'Marcar como terminado'}
        icon={done ? 'refresh' : 'checkmark-circle-outline'} onPress={() => saveEntry(id, exerciseId, { done: !done })} />
    </>
  );
}

const styles = StyleSheet.create({
  track: { height: 5, borderRadius: 4, overflow: 'hidden' },
  progress: { height: '100%' },
  heading: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  image: { width: 92, height: 92, borderRadius: 12, backgroundColor: '#fff' },
  link: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  setting: { paddingHorizontal: 4 },
  actions: { flexDirection: 'row', gap: 8 },
  fill: { flex: 1 },
  main: { flex: 1.5 },
  clock: { fontSize: 26, fontWeight: '800', fontVariant: ['tabular-nums'] },
  rest: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingLeft: 12, paddingRight: 6, paddingVertical: 6, borderRadius: 12 },
});
