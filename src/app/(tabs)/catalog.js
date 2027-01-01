import { router } from 'expo-router';
import { useState } from 'react';
import { Text, TextInput, View } from 'react-native';
import { exercises } from '../../catalog';
import { ExerciseRow, Page, useUI } from '../../ui';

const normalize = value => value.toLowerCase().normalize('NFD').replace(/\p{Mark}/gu, '');

export default function Catalog() {
  const { colors, ui } = useUI();
  const [query, setQuery] = useState('');
  const term = normalize(query.trim());
  const results = Object.entries(exercises).filter(([, exercise]) =>
    normalize([exercise.name, exercise.group, exercise.equipment].join(' ')).includes(term));
  return (
    <Page tab>
      <Text style={ui.title}>Ejercicios</Text>
      <TextInput accessibilityLabel="Buscar ejercicios" value={query} onChangeText={setQuery}
        placeholder="Nombre, músculo o equipo" placeholderTextColor={colors.muted} autoCorrect={false} style={ui.input} />
      {!results.length && <Text style={ui.body}>No encontramos ejercicios para esa búsqueda.</Text>}
      <View>
        {results.map(([id, exercise]) => (
          <ExerciseRow key={id} id={id} name={exercise.name} subtitle={exercise.group ?? exercise.duration}
            onPress={() => router.push({ pathname: '/guide', params: { id } })} />
        ))}
      </View>
    </Page>
  );
}
