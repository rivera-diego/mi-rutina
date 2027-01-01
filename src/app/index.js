import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { days, exercises } from '../catalog';
import { completedExercises, dateKey, isExerciseDone, useWorkouts } from '../store';
import { Button, ExerciseRow, Icon, Page, useUI } from '../ui';

const weekdays = { 1: 'lun', 3: 'mie', 5: 'vie', 6: 'sab' };

export default function Home() {
  const { colors, ui } = useUI();
  const styles = homeStyles(colors);
  const { sessions, start, update } = useWorkouts();
  const resume = sessions.findLast(session => !session.finishedAt);
  const [selected, setSelected] = useState(resume?.day ?? weekdays[new Date().getDay()] ?? 'lun');
  const day = days.find(item => item.id === selected);
  const draft = sessions.findLast(session => session.day === day.id && !session.finishedAt);
  const today = dateKey();
  const displayedSession = draft ?? sessions.findLast(session => session.day === day.id && session.date === today);
  const completed = completedExercises(day, displayedSession);

  function openWorkout(index) {
    const id = start(day.id);
    if (!id) return;
    if (index !== undefined && !update(id, { index })) return;
    router.push({ pathname: '/session', params: { id } });
  }

  return (
    <Page footer={<View style={ui.footer}>
      <Button title={draft ? 'Continuar entrenamiento' : 'Iniciar entrenamiento'}
        icon={draft ? 'play' : 'arrow-forward'} variant="primary" onPress={() => openWorkout()} />
    </View>}>
      <View style={styles.header}>
        <View style={styles.logo}><Icon name="barbell" color={colors.ink} size={25} /></View>
        <Text style={styles.brand}>Mi Rutina</Text>
        <Pressable accessibilityLabel="Catálogo de ejercicios" accessibilityRole="button" onPress={() => router.push('/catalog')} style={styles.headerButton}>
          <Icon name="grid-outline" size={22} />
        </Pressable>
        <Pressable accessibilityLabel="Historial" accessibilityRole="button" onPress={() => router.push('/history')} style={styles.headerButton}>
          <Icon name="time-outline" size={24} />
        </Pressable>
        <Pressable accessibilityLabel="Apariencia" accessibilityRole="button" onPress={() => router.push('/appearance')} style={styles.headerButton}>
          <Icon name="contrast-outline" size={22} />
        </Pressable>
      </View>
      <Text style={ui.title}>Entrenamiento</Text>
      <View style={styles.days}>
        {days.map(item => (
          <Pressable key={item.id} accessibilityRole="button" accessibilityState={{ selected: item.id === selected }}
            onPress={() => setSelected(item.id)} style={[styles.day, item.id === selected && styles.selected]}>
            <Text style={[ui.caption, item.id === selected && ui.accent]}>{item.label}</Text>
            <Text style={styles.dayName}>{item.name}</Text>
          </Pressable>
        ))}
      </View>
      <View style={ui.card}>
        <View style={styles.sectionTop}>
          <Text style={ui.h2}>{day.name}</Text>
          <Text style={ui.accent}>{completed} de {day.items.length} terminados</Text>
        </View>
        <Text style={ui.caption}>{day.desc}</Text>
      </View>
      {day.items.map(([id, sets, reps], index) => (
        <ExerciseRow key={id} id={id} name={exercises[id].name}
          subtitle={exercises[id].duration ?? `${sets} series · ${reps} reps`}
          done={isExerciseDone(displayedSession?.entries[id], sets)} active={draft?.index === index}
          onPress={() => openWorkout(index)} />
      ))}
    </Page>
  );
}

const homeStyles = colors => StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  logo: { width: 38, height: 38, borderRadius: 10, backgroundColor: colors.accent, alignItems: 'center', justifyContent: 'center' },
  brand: { color: colors.text, fontSize: 17, fontWeight: '700', flex: 1 },
  headerButton: { width: 46, height: 46, alignItems: 'center', justifyContent: 'center', borderRadius: 12, backgroundColor: colors.surface },
  days: { flexDirection: 'row', gap: 6 },
  day: { flex: 1, minHeight: 63, justifyContent: 'center', padding: 7, borderRadius: 12, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface },
  selected: { borderColor: colors.accent, backgroundColor: colors.selected },
  dayName: { color: colors.text, fontWeight: '700', fontSize: 11, marginTop: 4 },
  sectionTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
});
