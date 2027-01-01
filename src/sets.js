import { useState } from 'react';
import { Alert, Keyboard, StyleSheet, Text, TextInput, View } from 'react-native';
import Animated, { LinearTransition } from 'react-native-reanimated';
import { confirm, tick } from './haptics';
import { formatSet } from './store';
import { Button, fonts, IconButton, PlateMark, Touch, useUI } from './ui';

const parse = text => text.trim() === '' ? null : Number(text.trim().replace(',', '.'));
const text = value => value == null ? '' : String(value);

function Stepper({ label, value, onChange, step, min, start, placeholder = '0', decimal, onSubmit }) {
  const { colors, ui } = useUI();

  function change(direction) {
    const number = parse(value);
    if (Number.isNaN(number) || (number === null && direction < 0)) return;
    tick();
    if (number === null) onChange(String(start));
    else onChange(String(Math.max(min, Math.round((number + direction * step) * 100) / 100)));
  }

  return (
    <View style={styles.stepper}>
      <Text style={[ui.label, styles.fill]}>{label}</Text>
      <IconButton label={`Bajar ${label.toLowerCase()}`} icon="remove" onPress={() => change(-1)} />
      <TextInput accessibilityLabel={label} value={value} onChangeText={onChange} selectTextOnFocus
        keyboardType={decimal ? 'decimal-pad' : 'number-pad'} placeholder={placeholder} maxFontSizeMultiplier={1.1}
        placeholderTextColor={colors.muted} maxLength={6} onSubmitEditing={onSubmit}
        style={[styles.input, { color: colors.text, borderBottomColor: colors.border }]} />
      <IconButton label={`Subir ${label.toLowerCase()}`} icon="add" onPress={() => change(1)} />
    </View>
  );
}

// Edits one set. Remount it with a key to load another one.
function SetEditor({ index, saved, initial, goal, plate, onSubmit, onDelete, onCancel }) {
  const { ui } = useUI();
  const fixedReps = /^\d+$/.test(goal) ? goal : null;
  const [weight, setWeight] = useState(text(initial?.kg));
  const [reps, setReps] = useState(text(saved?.reps ?? fixedReps ?? initial?.reps));

  function submit() {
    const kg = parse(weight);
    const count = Number(reps);
    if (!Number.isInteger(count) || count < 1 || count > 1000 || (kg !== null && !(kg >= 0 && kg <= 1500))) {
      Alert.alert('Revisa el registro', 'Ingresa repeticiones válidas y, si corresponde, el peso en kilos.');
      return;
    }
    if (!onSubmit({ kg, reps: count })) return;
    confirm();
    Keyboard.dismiss();
  }

  return (
    <View style={styles.editor}>
      <Stepper label="Peso, kg" value={weight} onChange={setWeight} step={2.5} min={0} start={2.5} decimal />
      <Stepper label="Repeticiones" value={reps} onChange={setReps} step={1} min={1} start={parseInt(goal, 10) || 1} placeholder={goal} onSubmit={submit} />
      <Button title={saved ? 'Guardar cambios' : `Guardar serie ${index + 1}`} variant="primary" plate={plate} onPress={submit} />
      {saved && <View style={styles.actions}>
        <View style={styles.fill}><Button title="Borrar serie" onPress={onDelete} /></View>
        <View style={styles.fill}><Button title="Cancelar" onPress={onCancel} /></View>
      </View>}
      {!saved && <Text style={ui.caption}>Deja el peso vacío si no usas carga.</Text>}
    </View>
  );
}

export function SetTable({ sets, target, goal, plate, previous, onSave }) {
  const { colors, ui } = useUI();
  const [editing, setEditing] = useState(null);
  const [extra, setExtra] = useState(false);
  const adding = sets.length < target || extra;
  const active = editing ?? (adding ? sets.length : null);
  const rows = Array.from({ length: Math.max(target, sets.length + (adding ? 1 : 0)) }, (_, i) => i);

  function submit(item) {
    const isNew = editing === null;
    if (!onSave(isNew ? [...sets, item] : sets.map((set, i) => i === editing ? item : set), isNew)) return false;
    setEditing(null);
    setExtra(false);
    return true;
  }

  return (
    <View>
      <View style={[styles.row, styles.head]}>
        <Text style={[ui.h2, styles.fill]}>Series</Text>
        <Text style={ui.label}>{sets.length} de {target}</Text>
      </View>
      {rows.map(i => {
        const saved = sets[i];
        const before = previous?.sets[i];
        const open = active === i;
        return (
          <Animated.View key={i} layout={LinearTransition.duration(200)}
            style={open ? [styles.open, { borderColor: plate.bg, backgroundColor: colors.surface }] : [styles.closed, { borderBottomColor: colors.border }]}>
            <Touch disabled={!saved} solid accessibilityRole={saved ? 'button' : 'text'}
              accessibilityLabel={`Serie ${i + 1}, ${saved ? `${formatSet(saved)}, editar` : 'pendiente'}${before ? `, anterior ${formatSet(before)}` : ''}`}
              onPress={() => setEditing(editing === i ? null : i)} style={styles.row}>
              <Text style={[ui.h2, styles.number, !saved && !open && { color: colors.muted }]}>{i + 1}</Text>
              <Text style={[saved ? ui.label : ui.caption, styles.fill]}>{saved ? formatSet(saved) : open ? 'Ahora' : 'Pendiente'}</Text>
              {before && <Text style={ui.caption}>Antes {formatSet(before)}</Text>}
              {saved && <PlateMark plate={plate} />}
            </Touch>
            {open && <SetEditor key={saved ? 'saved' : sets.length} index={i} saved={saved} goal={goal} plate={plate}
              initial={saved ?? sets.at(-1) ?? before ?? previous?.sets.at(-1)} onSubmit={submit}
              onCancel={() => setEditing(null)}
              onDelete={() => { if (onSave(sets.filter((_, at) => at !== i), false)) setEditing(null); }} />}
          </Animated.View>
        );
      })}
      {active === null && <View style={styles.extra}><Button title="Agregar serie extra" icon="add" onPress={() => setExtra(true)} /></View>}
    </View>
  );
}

export function CardioForm({ sets, goal, plate, onSave }) {
  const { ui } = useUI();
  const [minutes, setMinutes] = useState(text(sets[0]?.minutes));

  function submit() {
    const time = Number(minutes);
    if (!Number.isInteger(time) || time < 1 || time > 999) {
      Alert.alert('Revisa el registro', 'Indica los minutos de cardio.');
      return;
    }
    if (!onSave([{ minutes: time }], false)) return;
    confirm();
    Keyboard.dismiss();
  }

  return (
    <View style={ui.card}>
      <Text style={ui.h2}>Registrar cardio</Text>
      <Stepper label="Minutos" value={minutes} onChange={setMinutes} step={1} min={1} start={parseInt(goal, 10) || 10} onSubmit={submit} />
      <Button title={sets.length ? 'Actualizar cardio' : 'Guardar cardio'} variant="primary" plate={plate} onPress={submit} />
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  head: { minHeight: 40 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 56 },
  number: { width: 24 },
  closed: { borderBottomWidth: 1, paddingHorizontal: 14 },
  open: { borderWidth: 2, borderRadius: 16, paddingHorizontal: 12, marginVertical: 8 },
  extra: { marginTop: 14 },
  editor: { gap: 8, paddingBottom: 14 },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  input: { width: 108, height: 58, fontFamily: fonts.display, fontSize: 44, textAlign: 'center', borderBottomWidth: 2, padding: 0 },
  actions: { flexDirection: 'row', gap: 10 },
});
