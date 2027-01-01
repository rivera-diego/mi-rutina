import { router } from 'expo-router';
import { useState } from 'react';
import { Text } from 'react-native';
import { ExerciseSearch } from '../../exercise-search';
import { RoutineTile } from '../../routine-tile';
import { useWorkouts } from '../../store';
import { Button, ExerciseRow, Page, Segments, useUI } from '../../ui';
import { capitalize, WEEKDAYS } from '../../week';

const views = [['routines', 'Mis rutinas'], ['exercises', 'Ejercicios']];

export default function Routines() {
  const { ui } = useUI();
  const [view, setView] = useState('routines');
  return (
    <Page tab>
      <Text style={ui.title}>Rutinas</Text>
      <Segments options={views} value={view} onChange={setView} />
      {view === 'routines' ? <List /> : <ExerciseSearch renderRow={(id, exercise) => (
        <ExerciseRow key={id} id={id} name={exercise.name} subtitle={exercise.group ?? exercise.duration}
          onPress={() => router.push({ pathname: '/guide', params: { id } })} />
      )} />}
    </Page>
  );
}

function List() {
  const { ui } = useUI();
  const { routines, week } = useWorkouts();
  const daysOf = id => capitalize(WEEKDAYS.filter((_, i) => week.schedule[i] === id).join(', ') || 'sin día fijo');
  return (
    <>
      {!routines.length && <Text style={ui.body}>Crea tu primera rutina desde una plantilla o con los ejercicios que quieras.</Text>}
      {routines.map(routine => (
        <RoutineTile key={routine.id} routine={routine} detail={daysOf(routine.id)}
          onPress={() => router.push({ pathname: '/routine', params: { id: routine.id } })} />
      ))}
      <Button title="Nueva rutina" icon="add" variant="primary" onPress={() => router.push('/new-routine')} />
      <Button title="Mi semana" icon="calendar-outline" onPress={() => router.push('/schedule')} />
    </>
  );
}
