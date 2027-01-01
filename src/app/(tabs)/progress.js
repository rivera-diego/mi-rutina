import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { exercises } from '../../catalog';
import { Bars, WeeksChart, weekRange } from '../../charts';
import { plateOf } from '../../plates';
import { bestSet, exerciseHistory, finishedSessions, goalStreak, setsByMuscle, weeklyHistory } from '../../progress';
import { formatSet, sessionSummary, useWorkouts } from '../../store';
import { Button, ExerciseRow, Icon, Page, Segments, Touch, useToday, useUI } from '../../ui';
import { capitalize, hasWork, shortDate, weekdayName, weekStart } from '../../week';

const views = [['overview', 'Resumen'], ['exercises', 'Ejercicios'], ['sessions', 'Sesiones']];

export default function Progress() {
  const { id } = useLocalSearchParams();
  // The tab stays mounted, so a new id starts over with that session open.
  return <Views key={id} initial={id} />;
}

function Views({ initial = null }) {
  const { ui } = useUI();
  const { sessions } = useWorkouts();
  const [view, setView] = useState(initial ? 'sessions' : 'overview');
  const [expanded, setExpanded] = useState(initial);
  const logged = sessions.filter(session => session.finishedAt || hasWork(session)).reverse();
  return (
    <Page tab>
      <Text style={ui.title}>Progreso</Text>
      {!logged.length ? <Text style={ui.body}>Termina tu primer entrenamiento y aquí verás tus semanas, tus pesos y tus récords.</Text> : <>
        <Segments options={views} value={view} onChange={setView} />
        {view === 'overview' && <Overview />}
        {view === 'exercises' && <Exercises />}
        {view === 'sessions' && logged.map(session => (
          <Session key={session.id} session={session} open={expanded === session.id}
            onToggle={() => setExpanded(expanded === session.id ? null : session.id)} />
        ))}
      </>}
    </Page>
  );
}

function Overview() {
  const { ui } = useUI();
  const { sessions, week: { goal } } = useWorkouts();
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
          <Text style={ui.body}>{done.map(session => `${session.name} el ${weekdayName(session.date)}`).join(', ') || 'Sin entrenamientos'}</Text>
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

function Session({ session, open, onToggle }) {
  const { colors, ui } = useUI();
  const entries = Object.entries(session.entries).filter(([, entry]) => entry.sets.length);
  return (
    <View style={styles.session}>
      <View style={[styles.plate, { backgroundColor: plateOf(session.workoutId).bg }]} />
      <View style={styles.content}>
        <Touch accessibilityState={{ expanded: open }} onPress={onToggle} style={ui.between}>
          <View style={ui.rowText}>
            <Text style={ui.caption}>{capitalize(weekdayName(session.date))} {shortDate(session.date)}{session.finishedAt ? '' : ', en curso'}</Text>
            <Text style={ui.h2}>{session.name}</Text>
            <Text style={ui.body}>{sessionSummary(session)}</Text>
          </View>
          <Icon name={open ? 'chevron-up' : 'chevron-down'} color={colors.muted} />
        </Touch>
        {open && entries.map(([id, entry]) => (
          <View key={id}>
            <Text style={ui.label}>{exercises[id].name}</Text>
            <Text style={ui.body}>{entry.sets.map(formatSet).join(', ')}</Text>
          </View>
        ))}
        {open && <Button title={session.finishedAt ? 'Ver resumen' : 'Continuar sesión'}
          onPress={() => router.push({ pathname: '/session', params: { id: session.id } })} />}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  streak: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  session: { flexDirection: 'row', gap: 16 },
  plate: { width: 12, borderRadius: 4 },
  content: { flex: 1, gap: 12, paddingVertical: 8 },
});
