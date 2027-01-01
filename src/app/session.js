import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Alert, Keyboard, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { days, exercises } from '../catalog';
import { ExerciseTechnique } from '../exercise-technique';
import { completedExercises, formatDate, formatSet, isExerciseDone, previousRecord, useWorkouts } from '../store';
import { Back, Button, Icon, Page, useUI } from '../ui';

function Rest({ until, onStop }) {
  const { colors, ui } = useUI();
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    if (!until) return;
    const timer = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(timer);
  }, [until]);
  if (!until) return null;
  const seconds = Math.max(0, Math.ceil((until - now) / 1000));
  return (
    <View style={[styles.rest, { backgroundColor: colors.surface }]}>
      <View>
        <Text style={ui.caption}>{seconds ? 'Descanso' : 'Descanso terminado'}</Text>
        <Text style={ui.h2}>{Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, '0')}</Text>
      </View>
      <Button title={seconds ? 'Saltar' : 'Listo'} onPress={onStop} />
    </View>
  );
}

export default function Session() {
  const { colors, ui } = useUI();
  const { id, index } = useLocalSearchParams();
  const { sessions, update, saveEntry } = useWorkouts();
  const session = sessions.find(item => item.id === id);
  const day = days.find(item => item.id === session?.day);
  const [visibleIndex, setVisibleIndex] = useState(() => Number(index ?? session?.index ?? 0));
  const scroll = useRef(null);
  const formTop = useRef(0);
  const safeIndex = day?.items[visibleIndex] ? visibleIndex : 0;

  if (!session || !day || session.finishedAt) {
    return <Page><Back onPress={() => router.replace('/')} /><Text style={ui.body}>La sesión ya está cerrada.</Text></Page>;
  }

  const [exerciseId, target, reps] = day.items[safeIndex];
  const exercise = exercises[exerciseId];
  const entry = session.entries[exerciseId] ?? { sets: [] };
  const completed = completedExercises(day, session);
  const done = isExerciseDone(entry, target);

  function move(to) {
    if (update(id, { index: to })) setVisibleIndex(to);
  }

  function finish() {
    const save = () => {
      if (update(id, { finishedAt: new Date().toISOString(), restUntil: null })) router.replace({ pathname: '/history', params: { id } });
    };
    if (completed < day.items.length) {
      Alert.alert('¿Terminar sesión?', `Completaste ${completed} de ${day.items.length} ejercicios.`, [
        { text: 'Continuar', style: 'cancel' }, { text: 'Terminar', onPress: save },
      ]);
    } else save();
  }

  return (
    <Page key={exerciseId} scrollRef={scroll} footer={<View style={ui.footer}>
      <Rest key={session.restUntil} until={session.restUntil} onStop={() => update(id, { restUntil: null })} />
      <View style={styles.actions}>
        {safeIndex > 0 && <Button title="Anterior" icon="chevron-back" onPress={() => move(safeIndex - 1)} />}
        <View style={styles.fill}>
          {safeIndex < day.items.length - 1
            ? <Button title="Siguiente ejercicio" icon="arrow-forward" variant={done ? 'primary' : 'quiet'} onPress={() => move(safeIndex + 1)} />
            : <Button title="Terminar sesión" icon="checkmark" onPress={finish} />}
        </View>
      </View>
    </View>}>
      <View style={styles.top}>
        <Back label={day.name} onPress={() => {
          if (visibleIndex !== session.index) update(id, { index: safeIndex });
          router.back();
        }} />
        <Text style={ui.accent}>{safeIndex + 1} de {day.items.length}</Text>
      </View>
      <View accessible accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: day.items.length, now: completed }}
        style={[styles.track, { backgroundColor: colors.raised }]}>
        <View style={[styles.progress, { backgroundColor: colors.accent, width: `${completed / day.items.length * 100}%` }]} />
      </View>
      <Text style={ui.caption}>{completed} de {day.items.length} ejercicios terminados · faltan {day.items.length - completed}</Text>
      <Text style={ui.title}>{exercise.name}</Text>
      <Text style={ui.accent}>{exercise.duration ? `Objetivo: ${exercise.duration}` : `Objetivo: ${target} series × ${reps} repeticiones`}</Text>
      {exercise.equipment && <Text style={ui.caption}>{exercise.equipment}</Text>}
      {done && <View style={[ui.row, ui.completed]}><Icon name="checkmark-circle" color={colors.accent} />
        <Text style={ui.accent}>Ejercicio terminado</Text>
      </View>}
      <Button title={exercise.duration ? 'Ir al registro de cardio' : 'Ir al registro de series'}
        icon="arrow-down" onPress={() => scroll.current?.scrollTo({ y: formTop.current - 12, animated: true })} />
      <ExerciseTechnique id={exerciseId} inline />
      <View onLayout={event => { formTop.current = event.nativeEvent.layout.y; }}>
        <SeriesForm exercise={exercise} entry={entry} target={target} goal={reps}
          previous={previousRecord(sessions, exerciseId, id)}
          onSave={(sets, startRest) => saveEntry(id, exerciseId, { sets }, startRest ? Date.now() + 120000 : undefined)} />
      </View>
      <Button title={done ? 'Volver a marcar pendiente' : 'Marcar como terminado'}
        icon={done ? 'refresh' : 'checkmark-circle-outline'} onPress={() => saveEntry(id, exerciseId, { done: !done })} />
    </Page>
  );
}

function SeriesForm({ exercise, entry, target, goal, previous, onSave }) {
  const { colors, ui } = useUI();
  const [editing, setEditing] = useState(null);
  const sets = entry.sets;
  const reference = previous?.sets[editing ?? sets.length] ?? previous?.sets.at(-1);
  const latest = sets.at(-1) ?? reference;
  const targetReps = /^\d+$/.test(goal ?? '') ? goal : '';
  const [weight, setWeight] = useState(String(latest?.kg ?? ''));
  const [reps, setReps] = useState(targetReps || String(latest?.reps ?? ''));
  const [minutes, setMinutes] = useState(sets[0]?.minutes != null ? String(sets[0].minutes) : '');

  function submit() {
    const kg = weight.trim() === '' ? null : Number(weight.trim().replace(',', '.'));
    const count = Number(reps);
    const time = Number(minutes);
    if (exercise.duration ? !Number.isInteger(time) || time < 1 || time > 999
      : !Number.isInteger(count) || count < 1 || count > 1000 || (kg !== null && (!Number.isFinite(kg) || kg < 0 || kg > 1500))) {
      Alert.alert('Revisa el registro', exercise.duration ? 'Indica los minutos de cardio.' : 'Ingresa repeticiones válidas y, si corresponde, el peso en kilos.');
      return;
    }
    const item = exercise.duration ? { minutes: time } : { kg, reps: count };
    const next = exercise.duration ? [item] : editing === null
      ? [...sets, item]
      : sets.map((set, i) => i === editing ? item : set);
    if (!onSave(next, !exercise.duration && editing === null)) return;
    setEditing(null);
    Keyboard.dismiss();
  }

  if (exercise.duration) {
    return (
      <View style={ui.card}>
        <Text style={ui.h2}>Registrar cardio</Text>
        <Field label="Minutos" value={minutes} onChangeText={setMinutes} />
        <Button title={sets.length ? 'Actualizar cardio' : 'Guardar cardio'} variant="primary" onPress={submit} />
      </View>
    );
  }

  return (
    <View style={ui.card}>
      <View style={styles.top}>
        <Text style={ui.h2}>{editing !== null ? `Editar serie ${editing + 1}` : sets.length >= target ? 'Serie extra' : `Serie ${sets.length + 1}`}</Text>
        <Text style={ui.caption}>{sets.length} de {target} series</Text>
      </View>
      <Text style={ui.caption}>Objetivo por serie: {goal} repeticiones</Text>
      {reference && <View style={styles.previous}>
        <Text style={ui.caption}>Último registro · {formatDate(previous.date)}</Text>
        <Text style={ui.body}>{formatSet(reference)}</Text>
        <Button title="Usar esos valores" onPress={() => {
          setWeight(String(reference.kg ?? ''));
          setReps(String(reference.reps));
        }} />
      </View>}
      <View style={styles.actions}>
        <View style={styles.fill}><Field label="Peso (kg)" value={weight} onChangeText={setWeight} decimal /></View>
        <View style={styles.fill}><Field label="Repeticiones" value={reps} onChangeText={setReps} placeholder={goal} /></View>
      </View>
      <Button title={editing === null ? 'Guardar serie' : 'Guardar cambios'} icon="checkmark" variant="primary" onPress={submit} />
      {editing !== null && <Button title="Cancelar edición" onPress={() => {
        const last = sets.at(-1);
        setWeight(String(last?.kg ?? ''));
        setReps(String(last?.reps ?? ''));
        setEditing(null);
      }} />}
      {sets.map((set, i) => (
        <Pressable key={i} accessibilityRole="button" accessibilityLabel={`Editar serie ${i + 1}`}
          style={styles.saved} onPress={() => {
            setEditing(i);
            setWeight(set.kg == null ? '' : String(set.kg));
            setReps(String(set.reps));
          }}>
          <Icon name="checkmark-circle" color={colors.accent} />
          <Text style={[styles.fill, ui.rowTitle]}>Serie {i + 1}</Text>
          <Text style={ui.caption}>{formatSet(set)}</Text>
          <Icon name="pencil-outline" size={16} color={colors.muted} />
        </Pressable>
      ))}
    </View>
  );
}

function Field({ label, value, onChangeText, decimal, placeholder = '0' }) {
  const { colors, ui } = useUI();
  return (
    <View style={styles.field}>
      <Text style={ui.caption}>{label}</Text>
      <TextInput accessibilityLabel={label} value={value} onChangeText={onChangeText}
        keyboardType={decimal ? 'decimal-pad' : 'number-pad'} placeholder={placeholder}
        placeholderTextColor={colors.muted} maxLength={7}
        style={[styles.input, { color: colors.text, backgroundColor: colors.bg, borderColor: colors.border }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  track: { height: 5, borderRadius: 4, overflow: 'hidden' },
  progress: { height: '100%' },
  actions: { flexDirection: 'row', gap: 8 },
  fill: { flex: 1 },
  field: { gap: 5 },
  previous: { gap: 4, alignItems: 'flex-start' },
  input: { height: 52, fontWeight: '700', fontSize: 21, borderWidth: 1, borderRadius: 10, paddingHorizontal: 12 },
  saved: { minHeight: 40, flexDirection: 'row', alignItems: 'center', gap: 8 },
  rest: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12 },
});
