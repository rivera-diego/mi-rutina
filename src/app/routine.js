import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert, StyleSheet, Text, TextInput, View } from 'react-native';
import Animated, { LinearTransition } from 'react-native-reanimated';
import { exerciseMedia, exercises } from '../catalog';
import { tick } from '../haptics';
import { plateColors, plateOf } from '../plates';
import { changeReps, freeColor, freeName, MAX_SETS, moveItem, parseReps } from '../routines';
import { useWorkouts } from '../store';
import { Back, Button, fonts, Icon, IconButton, Page, Touch, useUI } from '../ui';
import { WEEKDAYS } from '../week';

export default function Routine() {
  const { id } = useLocalSearchParams();
  const { routines } = useWorkouts();
  const routine = routines.find(item => item.id === id);
  // It is gone for a moment while the screen closes after deleting it.
  return routine ? <Editor key={id} routine={routine} /> : <Page />;
}

// Every change is saved at once, as in the rest of the app.
function Editor({ routine }) {
  const { ui } = useUI();
  const { routines, saveRoutine, removeRoutine, start } = useWorkouts();
  const [name, setName] = useState(routine.name);
  const [open, setOpen] = useState(null);
  const { id, items } = routine;
  const plate = plateOf(routine.color);
  const change = changes => saveRoutine({ ...routine, ...changes });

  function rename(text) {
    setName(text);
    if (text.trim()) change({ name: text.trim() });
  }

  function duplicate() {
    const copy = { ...routine, id: String(Date.now()), name: freeName(routine.name, routines), color: freeColor(plateColors, routines) };
    if (saveRoutine(copy)) router.replace({ pathname: '/routine', params: { id: copy.id } });
  }

  function remove() {
    Alert.alert(`¿Eliminar ${routine.name}?`, 'Sus días quedarán libres. Los entrenamientos que ya hiciste se conservan.', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Eliminar', style: 'destructive', onPress: () => { if (removeRoutine(id)) router.back(); } },
    ]);
  }

  const header = (
    <View style={[styles.header, { backgroundColor: plate.bg }]}>
      <Back label="Rutinas" color={plate.ink} onPress={() => router.back()} />
      <View style={[styles.name, { borderBottomColor: plate.ink }]}>
        {/* Left empty, it goes back to the last name saved. */}
        <TextInput accessibilityLabel="Nombre de la rutina" value={name} onChangeText={rename} onBlur={() => setName(routine.name)}
          maxLength={24} autoCorrect={false} selectionColor={plate.ink} maxFontSizeMultiplier={1.1} style={[styles.input, { color: plate.ink }]} />
        <Icon name="pencil" color={plate.ink} />
      </View>
    </View>
  );

  return (
    <Page tint={plate} header={header} footer={<View style={ui.footer}>
      <Button title="Empezar ahora" variant="primary" plate={plate} disabled={!items.length}
        onPress={() => start(routine, session => router.replace({ pathname: '/session', params: { id: session } }))} />
    </View>}>
      <Days id={id} plate={plate} />
      <Text style={ui.label}>Color</Text>
      <View accessibilityRole="radiogroup" style={styles.colors}>
        {plateColors.map(color => {
          const option = plateOf(color);
          return (
            <Touch key={color} accessibilityRole="radio" accessibilityLabel={option.label} accessibilityState={{ checked: color === routine.color }}
              onPress={() => change({ color })} style={[styles.color, { backgroundColor: option.bg }]}>
              {color === routine.color && <Icon name="checkmark" color={option.ink} size={22} />}
            </Touch>
          );
        })}
      </View>
      <Text style={ui.h2}>Ejercicios</Text>
      {!items.length && <Text style={ui.body}>Agrega los ejercicios que quieras hacer.</Text>}
      <View>
        {items.map((item, index) => (
          <Item key={item[0]} item={item} plate={plate} first={index === 0} last={index === items.length - 1}
            open={open === item[0]} onToggle={() => setOpen(open === item[0] ? null : item[0])}
            onChange={next => change({ items: items.map((current, i) => i === index ? next : current) })}
            onMove={offset => change({ items: moveItem(items, index, offset) })}
            onRemove={() => change({ items: items.filter((_, i) => i !== index) })} />
        ))}
      </View>
      <Button title="Agregar ejercicios" icon="add" onPress={() => router.push({ pathname: '/add-exercise', params: { id } })} />
      <View style={styles.actions}>
        <View style={styles.fill}><Button title="Duplicar" onPress={duplicate} /></View>
        <View style={styles.fill}><Button title="Eliminar" onPress={remove} /></View>
      </View>
    </Page>
  );
}

function Days({ id, plate }) {
  const { colors, ui } = useUI();
  const { week, planEvery, lookOf } = useWorkouts();
  const taken = WEEKDAYS.flatMap((name, i) => week.schedule[i] && week.schedule[i] !== id ? [`${name}, ${lookOf(week.schedule[i]).name}`] : []);
  return (
    <View style={styles.days}>
      <Text style={ui.label}>Días de la semana</Text>
      <View style={styles.week}>
        {WEEKDAYS.map((name, i) => {
          const mine = week.schedule[i] === id;
          const other = week.schedule[i] && !mine;
          return (
            <Touch key={name} accessibilityLabel={`${name}${other ? `, ahora ${lookOf(week.schedule[i]).name}` : ''}`} accessibilityState={{ selected: mine }}
              onPress={() => planEvery(i, mine ? null : id)}
              style={[styles.day, { backgroundColor: mine ? plate.bg : colors.raised }]}>
              <Text style={[ui.label, mine && { color: plate.ink }]}>{name === 'miércoles' ? 'X' : name[0].toUpperCase()}</Text>
              <View style={[styles.dot, other && { backgroundColor: lookOf(week.schedule[i]).plate.bg }]} />
            </Touch>
          );
        })}
      </View>
      {taken.length > 0 && <Text style={ui.caption}>Con otra rutina: {taken.join('; ')}.</Text>}
    </View>
  );
}

function Item({ item: [id, sets, reps], plate, first, last, open, onToggle, onChange, onMove, onRemove }) {
  const { colors, ui } = useUI();
  const exercise = exercises[id];
  const [min, max] = reps ? parseReps(reps) : [];
  return (
    <Animated.View layout={LinearTransition.duration(200)}
      style={open ? [styles.open, { borderColor: plate.bg, backgroundColor: colors.surface }] : { borderBottomWidth: 1, borderBottomColor: colors.border }}>
      <Touch accessibilityState={{ expanded: open }} onPress={onToggle} style={styles.row}>
        <Image source={exerciseMedia[id].still} contentFit="contain" style={ui.thumbnail} />
        <View style={ui.rowText}>
          <Text style={ui.label}>{exercise.name}</Text>
          <Text style={ui.caption}>{exercise.duration ?? `${sets} series de ${reps}`}</Text>
        </View>
        <Icon name={open ? 'chevron-up' : 'chevron-down'} color={colors.muted} size={18} />
      </Touch>
      {open && <View style={styles.editor}>
        {reps && <>
          <Amount label="Series" value={sets} min={1} max={MAX_SETS} onChange={amount => onChange([id, sets + amount, reps])} />
          <Amount label="Repeticiones, mínimo" value={min} min={1} onChange={amount => onChange([id, sets, changeReps(reps, 0, amount)])} />
          <Amount label="Repeticiones, máximo" value={max} min={1} onChange={amount => onChange([id, sets, changeReps(reps, 1, amount)])} />
        </>}
        <View style={styles.actions}>
          <IconButton label="Subir en la lista" icon="arrow-up" disabled={first} onPress={() => onMove(-1)} />
          <IconButton label="Bajar en la lista" icon="arrow-down" disabled={last} onPress={() => onMove(1)} />
          <View style={styles.fill}><Button title="Quitar" onPress={onRemove} /></View>
        </View>
      </View>}
    </Animated.View>
  );
}

function Amount({ label, value, min, max = Infinity, onChange }) {
  const { ui } = useUI();
  const step = amount => {
    tick();
    onChange(amount);
  };
  return (
    <View style={styles.amount}>
      <Text style={[ui.label, styles.fill]}>{label}</Text>
      <IconButton label={`Bajar ${label.toLowerCase()}`} icon="remove" disabled={value <= min} onPress={() => step(-1)} />
      <Text style={[ui.h2, styles.value]}>{value}</Text>
      <IconButton label={`Subir ${label.toLowerCase()}`} icon="add" disabled={value >= max} onPress={() => step(1)} />
    </View>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: 20, paddingBottom: 20 },
  name: { flexDirection: 'row', alignItems: 'center', gap: 10, borderBottomWidth: 2 },
  input: { flex: 1, height: 64, fontFamily: fonts.display, fontSize: 44, padding: 0 },
  days: { gap: 10 },
  week: { flexDirection: 'row', gap: 6 },
  day: { flex: 1, height: 52, borderRadius: 10, alignItems: 'center', justifyContent: 'center', gap: 3 },
  dot: { width: 14, height: 4, borderRadius: 2 },
  colors: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  color: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 72, paddingVertical: 10 },
  open: { borderWidth: 2, borderRadius: 16, paddingHorizontal: 12, marginVertical: 8 },
  editor: { gap: 10, paddingBottom: 14 },
  amount: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  value: { width: 48, textAlign: 'center' },
  actions: { flexDirection: 'row', gap: 10 },
  fill: { flex: 1 },
});
