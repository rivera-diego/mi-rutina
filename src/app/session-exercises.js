import { router, useLocalSearchParams } from 'expo-router';
import { Text, View } from 'react-native';
import { exercises } from '../catalog';
import { completedExercises, isExerciseDone, useWorkouts } from '../store';
import { Back, Button, ExerciseRow, Page, showHistory, useUI } from '../ui';

export default function SessionExercises() {
  const { ui } = useUI();
  const { id } = useLocalSearchParams();
  const { sessions, update, confirmFinish } = useWorkouts();
  const session = sessions.find(item => item.id === id);
  if (!session || session.finishedAt) return null;
  const { items, entries } = session;

  return (
    <Page footer={<View style={ui.footer}>
      <Button title="Terminar sesión" icon="checkmark" onPress={() => confirmFinish(id, () => showHistory(id))} />
    </View>}>
      <Back onPress={() => router.back()} />
      <Text style={ui.title}>{session.name}</Text>
      <Text style={ui.caption}>{completedExercises(items, entries)} de {items.length} ejercicios terminados</Text>
      {items.map(([exercise, target, reps], index) => (
        <ExerciseRow key={exercise} id={exercise} name={exercises[exercise].name}
          subtitle={exercises[exercise].duration ?? `${entries[exercise]?.sets.length ?? 0} de ${target} series · ${reps} reps`}
          done={isExerciseDone(entries[exercise], target)} active={session.index === index}
          onPress={() => { if (update(id, { index })) router.back(); }} />
      ))}
    </Page>
  );
}
