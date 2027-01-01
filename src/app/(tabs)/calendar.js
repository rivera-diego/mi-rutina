import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { DayPlate, dayStates } from '../../barbell';
import { exercises } from '../../catalog';
import { askPlan } from '../../planning';
import { sessionSummary, useWorkouts } from '../../store';
import { Button, ExerciseRow, fonts, Icon, IconButton, Page, Touch, useToday, useUI } from '../../ui';
import { addMonths, capitalize, monthName, monthStart, monthWeeks, shortDate, WEEKDAYS, weekdayName, weekStatus } from '../../week';

export default function Calendar() {
  const { colors, ui } = useUI();
  const { sessions, week } = useWorkouts();
  const today = useToday();
  const [month, setMonth] = useState(monthStart(today));
  const [selected, setSelected] = useState(today);
  const [name, year] = monthName(month).split(' ');
  const weeks = monthWeeks(month).map(monday => weekStatus(monday, sessions, week, today).days);
  const day = weeks.flat().find(({ date }) => date === selected);

  function browse(amount) {
    const next = addMonths(month, amount);
    setMonth(next);
    setSelected(next === monthStart(today) ? today : next);
  }

  function goToday() {
    setMonth(monthStart(today));
    setSelected(today);
  }

  return (
    <Page tab>
      <View style={ui.between}>
        <View accessible accessibilityRole="header" style={styles.fill}>
          <Text style={ui.title}>{name}</Text>
          <Text style={ui.caption}>{year}</Text>
        </View>
        <IconButton label="Mes anterior" icon="chevron-back" onPress={() => browse(-1)} />
        <IconButton label="Mes siguiente" icon="chevron-forward" onPress={() => browse(1)} />
      </View>
      <View>
        <View style={styles.row} accessible={false} importantForAccessibility="no-hide-descendants">
          {WEEKDAYS.map(name => <Text key={name} style={[ui.caption, styles.weekday]}>{name === 'miércoles' ? 'X' : name[0].toUpperCase()}</Text>)}
        </View>
        {weeks.map(days => (
          <View key={days[0].date} style={styles.row}>
            {days.map(item => {
              const { date, state } = item;
              const isToday = date === today;
              return (
                <Touch key={date} onPress={() => setSelected(date)} accessibilityState={{ selected: date === selected }}
                  accessibilityLabel={`${weekdayName(date)} ${shortDate(date)}${isToday ? ', hoy' : ''}, ${dayStates[state]}`}
                  style={[styles.cell, date === selected && { backgroundColor: colors.raised }]}>
                  <Text maxFontSizeMultiplier={1.2} style={[styles.number, { color: monthStart(date) === month ? colors.text : colors.muted }, isToday && styles.bold]}>
                    {Number(date.slice(-2))}
                  </Text>
                  <DayPlate day={item} size={24} />
                  <View style={[styles.today, isToday && { backgroundColor: colors.text }]} />
                </Touch>
              );
            })}
          </View>
        ))}
      </View>
      {day && <Detail day={day} today={today} />}
      <View style={styles.actions}>
        <View style={styles.fill}><Button title="Mi semana" icon="calendar-outline" onPress={() => router.push('/schedule')} /></View>
        {(month !== monthStart(today) || selected !== today) && <View style={styles.fill}><Button title="Ir a hoy" onPress={goToday} /></View>}
      </View>
    </Page>
  );
}

function Detail({ day: { date, done, plan }, today }) {
  const { colors, ui } = useUI();
  const workouts = useWorkouts();
  const { routines, week, lookOf, start } = workouts;
  const routine = routines.find(item => item.id === plan);
  const title = `${capitalize(weekdayName(date))} ${shortDate(date)}`;
  const choose = () => router.push({ pathname: '/choose', params: { date } });

  return (
    <View style={ui.card}>
      <Text style={ui.label}>{title}{date === today ? ', hoy' : ''}</Text>
      {done.map(session => {
        const { name, plate } = lookOf(session.workoutId, session);
        return (
          <Touch key={session.id} onPress={() => router.push({ pathname: '/session', params: { id: session.id, view: 'detail' } })} style={styles.entry}>
            <View style={[styles.plate, { backgroundColor: plate.bg }]} />
            <View style={ui.rowText}>
              <Text style={ui.h2}>{name}</Text>
              <Text style={ui.body}>{sessionSummary(session)}</Text>
            </View>
            <Icon name="chevron-forward" color={colors.muted} />
          </Touch>
        );
      })}
      {routine && <>
        <View style={styles.entry}>
          <View style={[styles.plate, { backgroundColor: lookOf(plan).plate.bg }]} />
          <View style={ui.rowText}>
            <Text style={ui.h2}>{routine.name}</Text>
            <Text style={ui.body}>{date < today ? 'Quedó pendiente' : 'Planeada'}</Text>
          </View>
        </View>
        <Button title={date === today ? 'Empezar' : 'Hacerla hoy'} variant="primary" plate={lookOf(plan).plate}
          onPress={() => start(routine, id => router.push({ pathname: '/session', params: { id } }))} />
        <View style={styles.actions}>
          {date >= today && <View style={styles.fill}><Button title="Cambiar" onPress={choose} /></View>}
          <View style={styles.fill}>
            <Button title="Dejar libre" onPress={() => date >= today && !week.planned[date] ? askPlan(workouts, date, null) : workouts.plan(date, null)} />
          </View>
        </View>
        <View>
          {routine.items.map(([id, sets, reps]) => (
            <ExerciseRow key={id} id={id} name={exercises[id].name} subtitle={exercises[id].duration ?? `${sets} series de ${reps}`}
              onPress={() => router.push({ pathname: '/guide', params: { id } })} />
          ))}
        </View>
      </>}
      {!routine && !done.length && <Text style={ui.body}>{date < today ? 'No entrenaste este día.' : 'Día libre.'}</Text>}
      {!routine && date >= today && <Button title={done.length ? 'Agregar otra rutina' : 'Elegir rutina'} icon="add" onPress={choose} />}
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  row: { flexDirection: 'row' },
  weekday: { flex: 1, textAlign: 'center' },
  cell: { flex: 1, alignItems: 'center', gap: 4, paddingVertical: 7, borderRadius: 12 },
  number: { fontFamily: fonts.body, fontSize: 15 },
  bold: { fontFamily: fonts.bold },
  today: { width: 18, height: 3, borderRadius: 2 },
  entry: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  plate: { width: 12, alignSelf: 'stretch', borderRadius: 4 },
  actions: { flexDirection: 'row', gap: 10 },
});
