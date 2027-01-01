import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { DayPlate, dayStates } from '../../barbell';
import { workouts } from '../../catalog';
import { useWorkouts } from '../../store';
import { Button, Icon, IconButton, Page, Touch, useToday, useUI } from '../../ui';
import { addDays, shortDate, weekdayName, weekStart, weekStatus } from '../../week';

const workoutName = id => workouts.find(workout => workout.id === id)?.name ?? id;
const capitalize = text => text[0].toUpperCase() + text.slice(1);

export default function Week() {
  const { colors, ui } = useUI();
  const { sessions, week, plan, movePlan, repeatWeek, setGoal } = useWorkouts();
  const today = useToday();
  const thisWeek = weekStart(today);
  const [monday, setMonday] = useState(thisWeek);
  const [selected, setSelected] = useState(null);
  const [moving, setMoving] = useState(null);
  const { days, count } = weekStatus(monday, sessions, week.planned, today);

  function browse(date) {
    setMonday(date);
    setSelected(null);
  }

  function press({ date, done, plan: planned }) {
    if (moving) {
      if (date < today) return;
      // Swapping with a past day would leave the other workout overdue.
      if (planned && moving < today) {
        Alert.alert('Ese día ya está ocupado', `Tienes planeado ${workoutName(planned)}. Elige un día libre.`);
        return;
      }
      if (movePlan(moving, date)) setMoving(null);
    } else if (planned) setSelected(selected === date ? null : date);
    else if (done.length) router.push({ pathname: '/history', params: { id: done.at(-1).id } });
    else if (date >= today) router.push({ pathname: '/choose', params: { date } });
  }

  return (
    <Page tab footer={moving && <View style={ui.footer}>
      <Text style={ui.body}>Elige el nuevo día para {workoutName(week.planned[moving])}.</Text>
      <Button title="Cancelar" onPress={() => setMoving(null)} />
    </View>}>
      <View style={ui.between}>
        <IconButton label="Semana anterior" icon="chevron-back" onPress={() => browse(addDays(monday, -7))} />
        <View style={styles.range}>
          <Text style={ui.h2}>{shortDate(monday)} – {shortDate(addDays(monday, 6))}</Text>
          <Text style={ui.body}>{count} de {week.goal} entrenamientos</Text>
        </View>
        <IconButton label="Semana siguiente" icon="chevron-forward" onPress={() => browse(addDays(monday, 7))} />
      </View>
      {monday !== thisWeek && <Button title="Volver a esta semana" onPress={() => browse(thisWeek)} />}
      <View>{days.map(day => {
        const { date, done, plan: planned } = day;
        const past = date < today;
        const title = `${capitalize(weekdayName(date))} ${shortDate(date)}`;
        const lines = [
          ...done.map(session => `${session.name}, hecho`),
          ...(planned ? [`${workoutName(planned)}, ${dayStates[past ? 'pending' : 'planned']}`] : []),
        ];
        const description = lines.join('\n') || (past ? 'Sin entrenamiento' : 'Libre');
        const inactive = moving ? past : past && !lines.length;
        return (
          <View key={date} style={[styles.day, { borderBottomColor: colors.border }, moving === date && { backgroundColor: colors.raised }]}>
            <Touch accessibilityState={{ disabled: inactive, expanded: selected === date }}
              accessibilityLabel={`${title}${date === today ? ', hoy' : ''}, ${lines.join(', ') || description}`}
              disabled={inactive} onPress={() => press(day)}
              style={styles.row}>
              <DayPlate day={day} size={34} />
              <View style={ui.rowText}>
                <Text style={date === today ? ui.label : ui.caption}>{title}{date === today ? ', hoy' : ''}</Text>
                <Text style={lines.length ? ui.label : ui.caption}>{description}</Text>
              </View>
              {!inactive && <Icon name={moving ? 'arrow-down' : planned ? 'ellipsis-horizontal' : done.length ? 'chevron-forward' : 'add'}
                color={colors.muted} />}
            </Touch>
            {selected === date && planned && !moving && <View style={styles.actions}>
              {!past && <Button title="Cambiar" onPress={() => {
                setSelected(null);
                router.push({ pathname: '/choose', params: { date } });
              }} />}
              <Button title="Mover" onPress={() => { setMoving(date); setSelected(null); }} />
              <Button title="Quitar" onPress={() => { if (plan(date, null)) setSelected(null); }} />
            </View>}
          </View>
        );
      })}</View>
      {!moving && addDays(monday, 6) >= today &&
        <Button title="Repetir semana anterior" onPress={() => repeatWeek(monday)} />}
      <View style={[ui.card, ui.between]}>
        <View style={ui.rowText}>
          <Text style={ui.label}>Meta semanal</Text>
          <Text style={ui.caption}>{week.goal} {week.goal === 1 ? 'entrenamiento' : 'entrenamientos'}</Text>
        </View>
        <IconButton label="Bajar meta" icon="remove" disabled={week.goal <= 1} onPress={() => setGoal(week.goal - 1)} />
        <IconButton label="Subir meta" icon="add" disabled={week.goal >= 7} onPress={() => setGoal(week.goal + 1)} />
      </View>
    </Page>
  );
}

const styles = StyleSheet.create({
  range: { flex: 1, alignItems: 'center', gap: 2 },
  day: { borderBottomWidth: 1, borderRadius: 2 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 66 },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, paddingBottom: 14 },
});
