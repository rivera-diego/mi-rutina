import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { exercises } from '../../catalog';
import { plateOf } from '../../plates';
import { formatSet, sessionSummary, useWorkouts } from '../../store';
import { Button, Icon, Page, Touch, useUI } from '../../ui';
import { hasWork, shortDate, weekdayName } from '../../week';

export default function History() {
  const { id } = useLocalSearchParams();
  // The tab stays mounted, so a new id starts the list over with that session open.
  return <Sessions key={id} initial={id} />;
}

function Sessions({ initial = null }) {
  const { colors, ui } = useUI();
  const [expanded, setExpanded] = useState(initial);
  const { sessions } = useWorkouts();
  const history = sessions.filter(session => session.finishedAt || hasWork(session)).reverse();
  return (
    <Page tab>
      <Text style={ui.title}>Historial</Text>
      {!history.length && <Text style={ui.body}>Aquí verás cada entrenamiento que termines, con sus series y pesos.</Text>}
      {history.map(session => {
        const open = expanded === session.id;
        const entries = Object.entries(session.entries).filter(([, entry]) => entry.sets.length);
        return (
          <View key={session.id} style={styles.session}>
            <View style={[styles.plate, { backgroundColor: plateOf(session.workoutId).bg }]} />
            <View style={styles.content}>
              <Touch accessibilityState={{ expanded: open }} onPress={() => setExpanded(open ? null : session.id)} style={ui.between}>
                <View style={ui.rowText}>
                  <Text style={ui.caption}>{weekdayName(session.date)} {shortDate(session.date)}{session.finishedAt ? '' : ', en curso'}</Text>
                  <Text style={ui.h2}>{session.name}</Text>
                  <Text style={ui.body}>{sessionSummary(session)}</Text>
                </View>
                <Icon name={open ? 'chevron-up' : 'chevron-down'} color={colors.muted} />
              </Touch>
              {open && entries.map(([key, entry]) => (
                <View key={key}>
                  <Text style={ui.label}>{exercises[key].name}</Text>
                  <Text style={ui.body}>{entry.sets.map(formatSet).join(', ')}</Text>
                </View>
              ))}
              {open && !session.finishedAt && <Button title="Continuar sesión"
                onPress={() => router.push({ pathname: '/session', params: { id: session.id } })} />}
            </View>
          </View>
        );
      })}
    </Page>
  );
}

const styles = StyleSheet.create({
  session: { flexDirection: 'row', gap: 16 },
  plate: { width: 12, borderRadius: 4 },
  content: { flex: 1, gap: 12, paddingVertical: 8 },
});
