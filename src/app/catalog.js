import { router } from 'expo-router';
import { useState } from 'react';
import { Text, TextInput } from 'react-native';
import { exercises } from '../catalog';
import { Back, ExerciseRow, Page, useUI } from '../ui';

const normalize = value => value.toLowerCase().normalize('NFD').replace(/\p{Mark}/gu, '');

export default function Catalog() {
  const { colors, ui } = useUI();
  const [query, setQuery] = useState('');
  const term = normalize(query.trim());
  const results = Object.entries(exercises).filter(([, exercise]) =>
    normalize([exercise.name, exercise.group, exercise.equipment].join(' ')).includes(term));
  return (
    <Page>
      <Back onPress={() => router.back()} />
      <Text style={ui.title}>Ejercicios</Text>
      <TextInput accessibilityLabel="Buscar ejercicios" value={query} onChangeText={setQuery}
        placeholder="Buscar por nombre, músculo o equipo"
        placeholderTextColor={colors.muted} autoCorrect={false}
        style={[ui.card, { color: colors.text, fontSize: 15 }]} />
      {!results.length && <Text style={ui.caption}>No encontramos ejercicios para esa búsqueda.</Text>}
      {results.map(([id, exercise]) => (
        <ExerciseRow key={id} id={id} name={exercise.name} subtitle={exercise.group ?? exercise.duration}
          onPress={() => router.push({ pathname: '/guide', params: { id } })} />
      ))}
    </Page>
  );
}
