import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { LineChart } from './charts';
import { bestSet, describeSets, exerciseHistory, metricsOf, pointsOf } from './progress';
import { formatNumber, formatSet, useWorkouts } from './store';
import { Button, Segments, Stat, useUI } from './ui';
import { shortDate } from './week';

const metrics = {
  weight: { label: 'Peso', unit: 'kg' },
  volume: { label: 'Kilos movidos', unit: 'kg' },
  reps: { label: 'Repeticiones', unit: 'reps' },
  minutes: { label: 'Minutos', unit: 'min' },
};
const SHOWN = 5;

// Shows nothing until the exercise has been logged in a finished session.
export function ExerciseProgress({ id }) {
  const { ui, colors } = useUI();
  const { sessions, lookOf } = useWorkouts();
  const history = exerciseHistory(sessions, id);
  const available = metricsOf(history);
  const [metric, setMetric] = useState(available[0]);
  const [selectedId, setSelectedId] = useState(null);
  const [all, setAll] = useState(false);
  if (!history.length) return null;

  const { unit, label } = metrics[metric];
  const points = pointsOf(history, metric);
  const selected = points.find(point => point.id === selectedId) ?? points.at(-1);
  const amount = value => `${formatNumber(value)} ${unit}`;
  const change = points.length > 1 ? Math.round((points.at(-1).value - points[0].value) * 100) / 100 : null;
  const recent = [...history].reverse().slice(0, all ? undefined : SHOWN);

  return (
    <View style={styles.progress}>
      <Text style={ui.h2}>Tu progreso</Text>
      {available.length > 1 && <Segments options={available.map(key => [key, metrics[key].label])} value={metric} onChange={setMetric} />}
      {selected && <View style={styles.value}>
        <Text style={ui.title}>{amount(selected.value)}</Text>
        <Text style={ui.caption}>{shortDate(selected.date)}, {lookOf(selected.session.workoutId, selected.session).name}{selected.record ? ', récord' : ''}</Text>
      </View>}
      {points.length > 1
        ? <LineChart points={points} whole={metric !== 'weight'} selected={selected} onSelect={setSelectedId}
          label={`${label}: de ${amount(points[0].value)} a ${amount(points.at(-1).value)} en ${points.length} sesiones`} />
        : <Text style={ui.body}>Cuando lo registres otra vez verás aquí cómo avanzas.</Text>}
      <View style={styles.stats}>
        <Stat label="Récord" value={formatSet(bestSet(history.flatMap(item => item.sets)))} />
        {change !== null && <Stat label="Desde el inicio" value={`${change > 0 ? '+' : change < 0 ? '−' : ''}${amount(Math.abs(change))}`} />}
      </View>
      <View>
        <Text style={ui.label}>Últimas veces</Text>
        {recent.map(item => (
          <View key={item.id} style={[styles.row, { borderBottomColor: colors.border }]}>
            <Text style={[ui.caption, styles.date]}>{shortDate(item.date)}</Text>
            <Text style={[ui.body, styles.sets]}>{describeSets(item.sets)}</Text>
            {item.record && <Text style={ui.label}>Récord</Text>}
          </View>
        ))}
      </View>
      {history.length > SHOWN && !all && <Button title={`Ver las ${history.length} veces`} onPress={() => setAll(true)} />}
    </View>
  );
}

const styles = StyleSheet.create({
  progress: { gap: 14, marginBottom: 10 },
  value: { gap: 4 },
  stats: { flexDirection: 'row', gap: 12 },
  row: { flexDirection: 'row', gap: 12, paddingVertical: 10, borderBottomWidth: 1 },
  date: { width: 56, lineHeight: 23 },
  sets: { flex: 1 },
});
