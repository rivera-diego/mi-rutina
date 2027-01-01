import { router, useLocalSearchParams } from 'expo-router';
import { Text, View } from 'react-native';
import { exercises } from '../catalog';
import { plateOf } from '../plates';
import { completedExercises, isExerciseDone, useWorkouts } from '../store';
import { Back, Button, ExerciseRow, Page, useUI } from '../ui';

export default function SessionExercises() {
  const { ui } = useUI();
  const { id } = useLocalSearchParams();
  const { sessions, update, confirmFinish } = useWorkouts();
  const session = sessions.find(item => item.id === id);
  if (!session || session.finishedAt) return null;
  const { items, entries } = session;
  const plate = plateOf(session.workoutId);

  return (
    <Page footer={<View style={ui.footer}>
      <Button title="Terminar sesión" variant="primary" plate={plate} onPress={() => confirmFinish(id, () => router.back())} />
    </View>}>
      <Back onPress={() => router.back()} />
      <View>
        <Text style={ui.title}>{session.name}</Text>
        <Text style={ui.body}>{completedExercises(items, entries)} de {items.length} ejercicios terminados</Text>
      </View>
      <View>{items.map(([exercise, target, reps], index) => (
        <ExerciseRow key={exercise} id={exercise} plate={plate} name={exercises[exercise].name}
          subtitle={exercises[exercise].duration ?? `${entries[exercise]?.sets.length ?? 0} de ${target} series de ${reps}`}
          done={isExerciseDone(entries[exercise], target)} active={session.index === index}
          onPress={() => { if (update(id, { index })) router.back(); }} />
      ))}</View>
    </Page>
  );
}
