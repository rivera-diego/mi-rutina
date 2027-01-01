import { router, useLocalSearchParams } from 'expo-router';
import { Text, View } from 'react-native';
import { ExerciseSearch } from '../exercise-search';
import { plateOf } from '../plates';
import { newItem } from '../routines';
import { useWorkouts } from '../store';
import { Back, Button, ExerciseRow, Page, useUI } from '../ui';

// Adds or removes exercises of a routine with a tap.
export default function AddExercise() {
  const { ui } = useUI();
  const { id } = useLocalSearchParams();
  const { routines, saveRoutine } = useWorkouts();
  const routine = routines.find(item => item.id === id);
  if (!routine) return null;
  const { items } = routine;
  const plate = plateOf(routine.color);

  function toggle(exerciseId, exercise) {
    const added = items.some(([item]) => item === exerciseId);
    saveRoutine({ ...routine, items: added ? items.filter(([item]) => item !== exerciseId) : [...items, newItem(exerciseId, exercise)] });
  }

  return (
    <Page footer={<View style={ui.footer}>
      <Button title="Listo" detail={items.length === 1 ? '1 ejercicio' : `${items.length} ejercicios`} variant="primary" plate={plate} onPress={() => router.back()} />
    </View>}>
      <Back label={routine.name} onPress={() => router.back()} />
      <Text style={ui.title}>Agregar ejercicios</Text>
      <ExerciseSearch renderRow={(exerciseId, exercise) => (
        <ExerciseRow key={exerciseId} id={exerciseId} name={exercise.name} subtitle={exercise.group ?? exercise.duration}
          icon="add" plate={plate} done={items.some(([item]) => item === exerciseId)} onPress={() => toggle(exerciseId, exercise)} />
      )} />
    </Page>
  );
}
