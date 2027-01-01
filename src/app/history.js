import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { exercises } from '../catalog';
import { completedExercises, formatDate, formatSet, useWorkouts } from '../store';
import { Back, Button, Icon, Page, useUI } from '../ui';
import { hasWork } from '../week';

export default function History() {
  const { colors, ui } = useUI();
  const { id } = useLocalSearchParams();
  const [expanded, setExpanded] = useState(id ?? null);
  const { sessions } = useWorkouts();
  const history = sessions.filter(session => session.finishedAt || hasWork(session)).reverse();
  return (
    <Page>
      <Back onPress={() => router.canGoBack() ? router.back() : router.replace('/')} />
      <Text style={ui.title}>Historial</Text>
      <Text style={ui.caption}>Las series se guardan en este dispositivo cada vez que pulsas Guardar serie.</Text>
      {!history.length && <Text style={ui.caption}>Aquí podrás consultar tus series y sesiones en curso.</Text>}
      {history.map(session => {
        const entries = Object.entries(session.entries).filter(([, entry]) => entry.sets.length);
        const open = expanded === session.id;
        return (
          <View key={session.id} style={ui.card}>
            <Pressable accessibilityRole="button" accessibilityState={{ expanded: open }}
              onPress={() => setExpanded(open ? null : session.id)}
              style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <View style={ui.rowText}>
                <Text style={ui.h2}>{session.name}</Text>
                <Text style={ui.caption}>{formatDate(session.date)} · {session.finishedAt ? 'Finalizada' : 'En curso'}</Text>
                <Text style={ui.caption}>{completedExercises(session.items, session.entries)} de {session.items.length} ejercicios terminados</Text>
              </View>
              <Icon name={open ? 'chevron-up' : 'chevron-down'} color={colors.accent} />
            </Pressable>
            {open && entries.map(([key, entry]) => (
              <View key={key} style={{ gap: 4 }}>
                <Text style={ui.rowTitle}>{exercises[key].name}</Text>
                {entry.sets.map((set, i) => (
                  <Text key={i} style={ui.caption}>{set.minutes == null ? `Serie ${i + 1} · ` : ''}{formatSet(set)}</Text>
                ))}
              </View>
            ))}
            {open && !entries.length && <Text style={ui.caption}>Todavía no hay series guardadas.</Text>}
            {open && !session.finishedAt && <Button title="Continuar sesión" icon="play"
              onPress={() => router.push({ pathname: '/session', params: { id: session.id } })} />}
          </View>
        );
      })}
    </Page>
  );
}
