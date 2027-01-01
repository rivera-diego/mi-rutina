import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { Barbell } from './barbell';
import { exercises } from './catalog';
import { sessionReport } from './progress';
import { formatNumber, formatSet, useWorkouts } from './store';
import { Button, ExerciseRow, fonts, Page, Stat, useUI } from './ui';
import { shortDate, weekStart, weekStatus } from './week';

function comparison(volume, previous) {
  const change = volume - previous.volume;
  const date = `el ${shortDate(previous.date)}`;
  if (!change) return `Moviste los mismos kilos que ${date}.`;
  return `Moviste ${formatNumber(Math.abs(change))} kg ${change > 0 ? 'más' : 'menos'} que ${date}.`;
}

// Takes the place of the session once it ends, while its plate is loaded on the bar.
export function SessionSummary({ session, plate }) {
  const { ui } = useUI();
  const { sessions, week } = useWorkouts();
  const { minutes, sets, volume, records, previous } = sessionReport(sessions, session);
  const { days, count } = weekStatus(weekStart(session.date), sessions, week.planned, session.date);
  const text = { color: plate.ink };

  return (
    <Page tint={plate} header={
      <View style={[styles.header, { backgroundColor: plate.bg }]}>
        <Text style={[ui.label, text]}>Entrenamiento guardado</Text>
        <Text accessibilityRole="header" maxFontSizeMultiplier={1.1} style={[styles.name, text]}>{session.name}</Text>
      </View>
    } footer={<View style={ui.footer}><Button title="Listo" variant="primary" plate={plate} onPress={() => router.back()} /></View>}>
      <View style={ui.between}>
        <Text style={ui.h2}>Tu semana</Text>
        <Text style={ui.label}>{count} de {week.goal}</Text>
      </View>
      <Barbell done={days.flatMap(day => day.done)} goal={week.goal} />
      <View style={styles.stats}>
        {minutes !== null && <Stat label="Duración" value={`${minutes} min`} />}
        <Stat label="Series" value={sets} />
        {volume > 0 && <Stat label="Kilos movidos" value={formatNumber(volume)} />}
      </View>
      {volume > 0 && previous?.volume > 0 && <Text style={ui.body}>{comparison(volume, previous)}</Text>}
      {records.length > 0 && <View>
        <Text style={ui.h2}>{records.length === 1 ? 'Nuevo récord' : `${records.length} récords nuevos`}</Text>
        {records.map(({ exercise, set, before }) => (
          <ExerciseRow key={exercise} id={exercise} name={exercises[exercise].name} subtitle={`${formatSet(set)}, antes ${formatSet(before)}`}
            onPress={() => router.push({ pathname: '/guide', params: { id: exercise } })} />
        ))}
      </View>}
    </Page>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: 20, paddingTop: 24, paddingBottom: 22, gap: 6 },
  name: { fontFamily: fonts.display, fontSize: 60, lineHeight: 60 },
  stats: { flexDirection: 'row', gap: 12 },
});
