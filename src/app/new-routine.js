import { router } from 'expo-router';
import { Text } from 'react-native';
import { templates } from '../catalog';
import { plateColors } from '../plates';
import { RoutineTile } from '../routine-tile';
import { freeColor, freeName } from '../routines';
import { useWorkouts } from '../store';
import { Back, Button, Page, useUI } from '../ui';

export default function NewRoutine() {
  const { ui } = useUI();
  const { routines, saveRoutine } = useWorkouts();

  function create({ name, color, items }) {
    const routine = { id: String(Date.now()), name: freeName(name, routines), color: freeColor(plateColors, routines, color), items };
    if (saveRoutine(routine)) router.replace({ pathname: '/routine', params: { id: routine.id } });
  }

  return (
    <Page>
      <Back onPress={() => router.back()} />
      <Text style={ui.title}>Nueva rutina</Text>
      <Text style={ui.body}>Parte de una plantilla y cámbiala a tu gusto, o empieza desde cero.</Text>
      <Button title="Empezar en blanco" icon="add" variant="primary" onPress={() => create({ name: 'Mi rutina', items: [] })} />
      <Text style={ui.h2}>Plantillas</Text>
      {templates.map(template => (
        <RoutineTile key={template.id} routine={template} icon="add" onPress={() => create(template)} />
      ))}
    </Page>
  );
}
