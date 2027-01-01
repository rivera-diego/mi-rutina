import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { exercises } from '../../catalog';
import { Bars, WeeksChart, weekRange } from '../../charts';
import { bestSet, exerciseHistory, finishedSessions, goalStreak, setsByMuscle, weeklyHistory } from '../../progress';
import { formatSet, sessionSummary, useWorkouts } from '../../store';
import { ExerciseRow, Icon, Page, Segments, Touch, useToday, useUI } from '../../ui';
import { goalOf, hasWork, monthName, monthStart, shortDate, weekdayName, weekStart } from '../../week';

const views = [['overview', 'Resumen'], ['exercises', 'Ejercicios'], ['sessions', 'Sesiones']];

export default function Progress() {
  const { ui } = useUI();
  const { sessions } = useWorkouts();
  const [view, setView] = useState('overview');
  const logged = sessions.filter(session => session.finishedAt || hasWork(session)).reverse();
  return (
    <Page tab>
      <Text style={ui.title}>Progreso</Text>
      {!logged.length ? <Text style={ui.body}>Termina tu primer entrenamiento y aquí verás tus semanas, tus pesos y tus récords.</Text> : <>
        <Segments options={views} value={view} onChange={setView} />
        {view === 'overview' && <Overview />}
        {view === 'exercises' && <Exercises />}
        {view === 'sessions' && <Sessions sessions={logged} />}
      </>}
    </Page>
  );
}

function Overview() {
  const { ui } = useUI();
  const { sessions, week, lookOf } = useWorkouts();
  const goal = goalOf(week);
  const today = useToday();
  const current = weekStart(today);
  const weeks = weeklyHistory(sessions, current, 8);
  const [picked, setPicked] = useState(current);
  // The picked week may leave the chart when a new one starts.
  const { monday, done } = weeks.find(week => week.monday === picked) ?? weeks.at(-1);
  const streak = goalStreak(sessions, goal, today);
  return (
    <>
      <View accessible style={styles.streak}>
        {streak > 0 && <Text style={ui.title}>{streak}</Text>}
        <Text style={[ui.body, styles.fill]}>{streak
          ? `${streak === 1 ? 'semana cumpliendo' : 'semanas seguidas cumpliendo'} tu meta de ${goal}`
          : `Llega a ${goal} ${goal === 1 ? 'entrenamiento' : 'entrenamientos'} en una semana para empezar una racha.`}</Text>
      </View>
      <Text style={ui.h2}>Tus semanas</Text>
      <WeeksChart weeks={weeks} goal={goal} selected={monday} onSelect={setPicked} />
      <View style={ui.card}>
        <View>
          <Text style={ui.label}>{weekRange(monday)}</Text>
          <Text style={ui.body}>{done.map(session => `${lookOf(session.workoutId, session).name} el ${weekdayName(session.date)}`).join(', ') || 'Sin entrenamientos'}</Text>
        </View>
        {done.length > 0 && <>
          <Text style={ui.h2}>Series por músculo</Text>
          <Bars rows={setsByMuscle(sessions, exercises, monday)} />
          <Text style={ui.caption}>Cuenta el músculo principal de cada ejercicio.</Text>
        </>}
      </View>
    </>
  );
}

function Exercises() {
  const { ui } = useUI();
  const { sessions } = useWorkouts();
  // The most recent ones first.
  const ids = [...new Set(finishedSessions(sessions).reverse()
    .flatMap(session => Object.keys(session.entries).filter(id => session.entries[id].sets.length)))];
  if (!ids.length) return <Text style={ui.body}>Aquí verás los ejercicios de los entrenamientos que termines.</Text>;
  return (
    <View>
      {ids.map(id => {
        const history = exerciseHistory(sessions, id);
        const times = history.length === 1 ? '1 vez' : `${history.length} veces`;
        return <ExerciseRow key={id} id={id} name={exercises[id].name}
          subtitle={`Récord ${formatSet(bestSet(history.flatMap(item => item.sets)))}, ${times}`}
          onPress={() => router.push({ pathname: '/guide', params: { id } })} />;
      })}
    </View>
  );
}

// By month, from newest to oldest.
function Sessions({ sessions }) {
  const { colors, ui } = useUI();
  const { lookOf } = useWorkouts();
  const months = [...new Set(sessions.map(session => monthStart(session.date)))];
  return months.map(month => (
    <View key={month}>
      <Text style={ui.h2}>{monthName(month)}</Text>
      {sessions.filter(session => monthStart(session.date) === month).map(session => {
        const { name, plate } = lookOf(session.workoutId, session);
        return (
          <Touch key={session.id} style={ui.row}
            accessibilityLabel={`${name}, ${weekdayName(session.date)} ${shortDate(session.date)}, ${session.finishedAt ? sessionSummary(session) : 'en curso'}`}
            onPress={() => router.push({ pathname: '/session', params: { id: session.id, view: 'detail' } })}>
            <View style={styles.date}>
              <Text style={ui.h2}>{Number(session.date.slice(-2))}</Text>
              <Text style={ui.caption}>{weekdayName(session.date).slice(0, 3)}</Text>
            </View>
            <View style={[styles.plate, { backgroundColor: plate.bg }]} />
            <View style={ui.rowText}>
              <Text style={ui.label}>{name}</Text>
              <Text style={ui.caption}>{session.finishedAt ? sessionSummary(session) : 'En curso'}</Text>
            </View>
            <Icon name="chevron-forward" color={colors.muted} size={18} />
          </Touch>
        );
      })}
    </View>
  ));
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  streak: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  date: { width: 36, alignItems: 'center' },
  plate: { width: 10, alignSelf: 'stretch', borderRadius: 4 },
});
