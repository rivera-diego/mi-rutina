import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Barbell } from './barbell';
import { exerciseMedia, exercises } from './catalog';
import { describeSets, sessionReport } from './progress';
import { formatNumber, formatSet, useWorkouts } from './store';
import { Back, Button, fonts, Icon, Page, Stat, Touch, useUI } from './ui';
import { capitalize, goalOf, shortDate, weekdayName, weekStart, weekStatus } from './week';

function comparison(volume, previous) {
  const change = volume - previous.volume;
  const date = `el ${shortDate(previous.date)}`;
  if (!change) return `Moviste los mismos kilos que ${date}.`;
  return `Moviste ${formatNumber(Math.abs(change))} kg ${change > 0 ? 'más' : 'menos'} que ${date}.`;
}

/* A finished session. Right after training it takes the place of the session, while its plate is loaded on the bar.
   Opened later from the history, `detail` leaves out the bar. */
export function SessionSummary({ session, detail }) {
  const { ui } = useUI();
  const { sessions, week, lookOf } = useWorkouts();
  const { name, plate } = lookOf(session.workoutId, session);
  const { minutes, sets, volume, records, previous } = sessionReport(sessions, session);
  const { days, count } = weekStatus(weekStart(session.date), sessions, week, session.date);
  const text = { color: plate.ink };
  const entries = Object.entries(session.entries).filter(([, entry]) => entry.sets.length);

  return (
    <Page tint={plate} header={
      <View style={[styles.header, { backgroundColor: plate.bg }, detail && styles.withBack]}>
        {detail && <Back color={plate.ink} onPress={() => router.back()} />}
        <Text style={[ui.label, text]}>{detail ? `${capitalize(weekdayName(session.date))} ${shortDate(session.date)}` : 'Entrenamiento guardado'}</Text>
        <Text accessibilityRole="header" maxFontSizeMultiplier={1.1} style={[styles.name, text]}>{name}</Text>
      </View>
    } footer={!detail && <View style={ui.footer}><Button title="Listo" variant="primary" plate={plate} onPress={() => router.back()} /></View>}>
      {!detail && <>
        <View style={ui.between}>
          <Text style={ui.h2}>Tu semana</Text>
          <Text style={ui.label}>{count} de {goalOf(week)}</Text>
        </View>
        <Barbell done={days.flatMap(day => day.done)} goal={goalOf(week)} />
      </>}
      <View style={styles.stats}>
        {minutes !== null && <Stat label="Duración" value={`${minutes} min`} />}
        <Stat label="Series" value={sets} />
        {volume > 0 && <Stat label="Kilos movidos" value={formatNumber(volume)} />}
      </View>
      {volume > 0 && previous?.volume > 0 && <Text style={ui.body}>{comparison(volume, previous)}</Text>}
      {entries.length > 0 && <View>
        <Text style={ui.h2}>Ejercicios</Text>
        {records.length > 0 && <Text style={ui.body}>{records.length === 1 ? 'Superaste 1 récord.' : `Superaste ${records.length} récords.`}</Text>}
        {entries.map(([id, entry]) => (
          <Exercise key={id} id={id} sets={entry.sets} record={records.find(record => record.exercise === id)} />
        ))}
      </View>}
    </Page>
  );
}

// One line per exercise, and every set after pressing it.
function Exercise({ id, sets, record }) {
  const { colors, ui } = useUI();
  const [open, setOpen] = useState(false);
  const timed = sets[0].minutes != null;
  return (
    <View style={{ borderBottomWidth: 1, borderBottomColor: colors.border }}>
      <Touch accessibilityState={{ expanded: open }} onPress={() => setOpen(value => !value)} style={styles.row}>
        <Image source={exerciseMedia[id].still} contentFit="contain" style={ui.thumbnail} />
        <View style={ui.rowText}>
          <Text style={ui.label}>{exercises[id].name}</Text>
          <Text style={ui.body}>{describeSets(sets)}</Text>
          {record && <View style={styles.record}>
            <Icon name="trophy" size={16} /><Text style={ui.caption}>Récord, antes {formatSet(record.before)}</Text>
          </View>}
        </View>
        <Icon name={open ? 'chevron-up' : 'chevron-down'} color={colors.muted} size={18} />
      </Touch>
      {open && <View style={styles.detail}>
        {!timed && <View style={styles.cells}>
          {['Serie', 'Peso', 'Repeticiones'].map(title => <Text key={title} style={[ui.caption, styles.cell]}>{title}</Text>)}
        </View>}
        {!timed && sets.map((set, i) => (
          <View key={i} accessible accessibilityLabel={`Serie ${i + 1}, ${formatSet(set)}`} style={styles.cells}>
            <Text style={[ui.label, styles.cell]}>{i + 1}</Text>
            <Text style={[ui.label, styles.cell]}>{set.kg == null ? 'Sin peso' : `${set.kg} kg`}</Text>
            <Text style={[ui.label, styles.cell]}>{set.reps}</Text>
          </View>
        ))}
        <Button title="Ver progreso y técnica" onPress={() => router.push({ pathname: '/guide', params: { id } })} />
      </View>}
    </View>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: 20, paddingTop: 24, paddingBottom: 20, gap: 4 },
  withBack: { paddingTop: 0 },
  name: { fontFamily: fonts.display, fontSize: 56, lineHeight: 66 },
  stats: { flexDirection: 'row', gap: 12 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 72, paddingVertical: 10 },
  record: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  detail: { gap: 8, paddingBottom: 14 },
  cells: { flexDirection: 'row', gap: 10 },
  cell: { flex: 1 },
});
