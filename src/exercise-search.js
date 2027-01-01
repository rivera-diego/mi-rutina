import { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { exercises } from './catalog';
import { MUSCLES } from './progress';
import { Touch, useUI } from './ui';

const normalize = value => value.toLowerCase().normalize('NFD').replace(/\p{Mark}/gu, '');

// Finds exercises by text and muscle. `renderRow` gets the id and the exercise.
export function ExerciseSearch({ renderRow }) {
  const { colors, ui } = useUI();
  const [query, setQuery] = useState('');
  const [muscle, setMuscle] = useState(null);
  const words = normalize(query).split(/\s+/).filter(Boolean);
  const results = Object.entries(exercises).filter(([, exercise]) => {
    const text = normalize([exercise.name, exercise.group, exercise.muscle, exercise.equipment].join(' '));
    return (!muscle || exercise.muscle === muscle) && words.every(word => text.includes(word));
  });
  return (
    <>
      <TextInput accessibilityLabel="Buscar ejercicios" value={query} onChangeText={setQuery}
        placeholder="Nombre, músculo o equipo" placeholderTextColor={colors.muted} autoCorrect={false} style={ui.input} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled"
        style={styles.filters} contentContainerStyle={styles.chips}>
        {[null, ...MUSCLES].map(option => (
          <Touch key={option ?? 'all'} accessibilityState={{ selected: option === muscle }} onPress={() => setMuscle(option)}
            style={[styles.chip, { backgroundColor: option === muscle ? colors.accent : colors.raised }]}>
            <Text style={[ui.label, option === muscle && { color: colors.ink }]}>{option ?? 'Todos'}</Text>
          </Touch>
        ))}
      </ScrollView>
      {!results.length && <Text style={ui.body}>No encontramos ejercicios para esa búsqueda.</Text>}
      <View>{results.map(([id, exercise]) => renderRow(id, exercise))}</View>
    </>
  );
}

const styles = StyleSheet.create({
  // Lets the chips reach both edges of the screen.
  filters: { marginHorizontal: -20, flexGrow: 0 },
  chips: { paddingHorizontal: 20, gap: 8 },
  chip: { minHeight: 44, justifyContent: 'center', borderRadius: 22, paddingHorizontal: 16 },
});
