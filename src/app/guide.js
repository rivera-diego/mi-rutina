import { router, useLocalSearchParams } from 'expo-router';
import { Text } from 'react-native';
import { exercises } from '../catalog';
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
        <Text style={ui.caption}>{exercise.equipment ?? exercise.description}</Text>
        <ExerciseTechnique key={id} id={id} />
      </>}
    </Page>
  );
}
