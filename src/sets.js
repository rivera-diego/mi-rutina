import { useState } from 'react';
import { Alert, Keyboard, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { formatSet } from './store';
import { Button, Icon, IconButton, useUI } from './ui';

const parse = text => text.trim() === '' ? null : Number(text.trim().replace(',', '.'));
const text = value => value == null ? '' : String(value);

function Stepper({ label, value, onChange, step, min, start, placeholder = '0', decimal, onSubmit }) {
  const { colors, ui } = useUI();

  function change(direction) {
    const number = parse(value);
    if (Number.isNaN(number)) return;
    if (number === null) {
      if (direction > 0) onChange(String(start));
    } else onChange(String(Math.max(min, Math.round((number + direction * step) * 100) / 100)));
  }

  return (
    <View style={styles.stepper}>
      <Text style={[ui.rowTitle, styles.fill]}>{label}</Text>
      <IconButton label={`Bajar ${label.toLowerCase()}`} icon="remove" onPress={() => change(-1)} />
      <TextInput accessibilityLabel={label} value={value} onChangeText={onChange} selectTextOnFocus
        keyboardType={decimal ? 'decimal-pad' : 'number-pad'} placeholder={placeholder}
        placeholderTextColor={colors.muted} maxLength={7} onSubmitEditing={onSubmit}
        style={[styles.input, { color: colors.text, backgroundColor: colors.bg, borderColor: colors.border }]} />
      <IconButton label={`Subir ${label.toLowerCase()}`} icon="add" onPress={() => change(1)} />
    </View>
  );
}

// Edits one set. Remount it with a key to load another one.
function SetEditor({ index, saved, initial, goal, onSubmit, onDelete, onCancel }) {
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
    if (onSubmit({ kg, reps: count })) Keyboard.dismiss();
  }

  return (
    <View style={styles.editor}>
      <Stepper label="Peso (kg)" value={weight} onChange={setWeight} step={2.5} min={0} start={2.5} decimal />
      <Stepper label="Repeticiones" value={reps} onChange={setReps} step={1} min={1} start={parseInt(goal, 10) || 1} placeholder={goal} onSubmit={submit} />
      <Button title={saved ? 'Guardar cambios' : `Guardar serie ${index + 1}`} icon="checkmark" variant="primary" onPress={submit} />
      {saved && <View style={styles.actions}>
        <View style={styles.fill}><Button title="Borrar serie" icon="trash-outline" onPress={onDelete} /></View>
        <View style={styles.fill}><Button title="Cancelar" onPress={onCancel} /></View>
      </View>}
      {!saved && <Text style={ui.caption}>Deja el peso vacío si no usas carga.</Text>}
    </View>
  );
}

export function SetTable({ sets, target, goal, previous, onSave }) {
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
    <View style={ui.card}>
      <View style={ui.between}>
        <Text style={ui.h2}>Series</Text>
        <Text style={ui.caption}>{sets.length} de {target} · {goal} reps</Text>
      </View>
      <View style={styles.row}>
        <Text style={[ui.caption, styles.number]}>#</Text>
        <Text style={[ui.caption, styles.fill]}>Anterior</Text>
        <Text style={[ui.caption, styles.fill]}>Hoy</Text>
        <View style={styles.mark} />
      </View>
      {rows.map(i => {
        const saved = sets[i];
        const before = previous?.sets[i];
        const open = active === i;
        return (
          <View key={i} style={[styles.set, { borderColor: open ? colors.accent : colors.border }, open && { backgroundColor: colors.selected }]}>
            <Pressable accessibilityRole={saved ? 'button' : undefined} disabled={!saved}
              accessibilityLabel={`Serie ${i + 1}, ${saved ? `${formatSet(saved)}, editar` : 'pendiente'}${before ? `, anterior ${formatSet(before)}` : ''}`}
              onPress={() => setEditing(editing === i ? null : i)}
              style={({ pressed }) => [styles.row, pressed && ui.dim]}>
              <Text style={[open ? ui.accent : ui.rowTitle, styles.number]}>{i + 1}</Text>
              <Text style={[ui.caption, styles.fill]}>{before ? formatSet(before) : '–'}</Text>
              <Text style={[saved ? ui.rowTitle : ui.caption, styles.fill]}>{saved ? formatSet(saved) : open ? 'Ahora' : '–'}</Text>
              <View style={styles.mark}>{saved && <Icon name="checkmark-circle" color={colors.accent} size={22} />}</View>
            </Pressable>
            {open && <SetEditor key={saved ? 'saved' : sets.length} index={i} saved={saved} goal={goal}
              initial={saved ?? sets.at(-1) ?? before ?? previous?.sets.at(-1)} onSubmit={submit}
              onCancel={() => setEditing(null)}
              onDelete={() => { if (onSave(sets.filter((_, at) => at !== i), false)) setEditing(null); }} />}
          </View>
        );
      })}
      {active === null && <Button title="Agregar serie extra" icon="add" onPress={() => setExtra(true)} />}
    </View>
  );
}

export function CardioForm({ sets, goal, onSave }) {
  const { ui } = useUI();
  const [minutes, setMinutes] = useState(text(sets[0]?.minutes));

  function submit() {
    const time = Number(minutes);
    if (!Number.isInteger(time) || time < 1 || time > 999) {
      Alert.alert('Revisa el registro', 'Indica los minutos de cardio.');
      return;
    }
    if (onSave([{ minutes: time }], false)) Keyboard.dismiss();
  }

  return (
    <View style={ui.card}>
      <Text style={ui.h2}>Registrar cardio</Text>
      <Stepper label="Minutos" value={minutes} onChange={setMinutes} step={1} min={1} start={parseInt(goal, 10) || 10} onSubmit={submit} />
      <Button title={sets.length ? 'Actualizar cardio' : 'Guardar cardio'} icon="checkmark" variant="primary" onPress={submit} />
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 28 },
  number: { width: 24, textAlign: 'center' },
  mark: { width: 24, alignItems: 'center' },
  set: { borderWidth: 1, borderRadius: 12, paddingVertical: 8, paddingHorizontal: 8, gap: 10 },
  editor: { gap: 10, paddingHorizontal: 4, paddingBottom: 4 },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  input: { width: 92, height: 50, fontWeight: '700', fontSize: 22, textAlign: 'center', borderWidth: 1, borderRadius: 10, paddingHorizontal: 4 },
  actions: { flexDirection: 'row', gap: 8 },
});
