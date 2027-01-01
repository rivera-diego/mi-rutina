import { router, useLocalSearchParams } from 'expo-router';
import { Text } from 'react-native';
import { exercises } from '../catalog';
import { ExerciseProgress } from '../exercise-progress';
import { ExerciseTechnique } from '../exercise-technique';
import { Back, Page, useUI } from '../ui';

export default function Guide() {
  const { ui } = useUI();
  const { id } = useLocalSearchParams();
  const exercise = exercises[id];
  return (
    <Page>
      <Back onPress={() => router.back()} />
      {exercise && <>
        <Text style={ui.title}>{exercise.name}</Text>
        <Text style={ui.body}>{exercise.equipment ?? exercise.description}</Text>
        <ExerciseProgress key={`progress-${id}`} id={id} />
        <ExerciseTechnique key={id} id={id} />
      </>}
    </Page>
  );
}
