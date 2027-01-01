import { File, Paths } from 'expo-file-system';
import { router } from 'expo-router';
import * as Sharing from 'expo-sharing';
import { useState } from 'react';
import { Alert, Text, View } from 'react-native';
import { readBackup } from '../backup';
import { exercises, templates } from '../catalog';
import { useWorkouts } from '../store';
import { Back, Button, Icon, Page, Touch, useUI } from '../ui';
import { dateKey } from '../week';

const options = [
  ['system', 'Sistema', 'phone-portrait-outline'],
  ['light', 'Claro', 'sunny-outline'],
  ['dark', 'Oscuro', 'moon-outline'],
];
const amount = count => count === 1 ? '1 entrenamiento' : `${count} entrenamientos`;

export default function Settings() {
  const { mode, changeMode, colors, ui } = useUI();
  return (
    <Page>
      <Back onPress={() => router.back()} />
      <Text style={ui.title}>Ajustes</Text>
      <Text style={ui.h2}>Apariencia</Text>
      <View accessibilityRole="radiogroup">
        {options.map(([value, label, icon]) => (
          <Touch key={value} accessibilityRole="radio" accessibilityState={{ checked: mode === value }}
            onPress={() => changeMode(value)} style={ui.row}>
            <Icon name={icon} size={24} />
            <View style={ui.rowText}><Text style={ui.label}>{label}</Text></View>
            {mode === value && <Icon name="checkmark-circle" color={colors.accent} />}
          </Touch>
        ))}
      </View>
      <Backup />
    </Page>
  );
}

function Backup() {
  const { ui } = useUI();
  const { sessions, backup, restore } = useWorkouts();
  const [busy, setBusy] = useState(false);

  // The system allows a single share sheet or file picker at a time.
  async function run(task, title) {
    setBusy(true);
    try {
      await task();
    } catch (error) {
      // Errors with a code come from the system, and in English.
      Alert.alert(title, error.code ? 'Vuelve a intentarlo.' : error.message);
    } finally {
      setBusy(false);
    }
  }

  async function save() {
    const text = backup();
    if (!text) throw new Error('No se pudieron leer todos tus registros, así que la copia quedaría incompleta.');
    const file = new File(Paths.cache, `mi-rutina-${dateKey()}.json`);
    file.create({ overwrite: true });
    await file.write(text);
    await Sharing.shareAsync(file.uri, { mimeType: 'application/json', dialogTitle: 'Guardar copia' });
  }

  async function load() {
    // Other apps often hand over JSON files with a generic type.
    const { canceled, result } = await File.pickFileAsync({ mimeTypes: '*/*' });
    if (canceled) return;
    const data = readBackup(await result.text(), { exercises, templates }, dateKey());
    Alert.alert('¿Reemplazar tus registros?',
      `La copia tiene ${amount(data.sessions.length)}. Se borrará lo que tienes ahora: ${amount(sessions.length)}, tus rutinas y tu calendario.`, [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Reemplazar', style: 'destructive', onPress: () => {
          if (restore(data)) Alert.alert('Copia restaurada', `Recuperaste ${amount(data.sessions.length)}.`);
        } },
      ]);
  }

  return (
    <>
      <Text style={ui.h2}>Copia de seguridad</Text>
      <Text style={ui.body}>Tus registros solo están en este teléfono. Guarda una copia en Drive u otra app para no perderlos si lo cambias o desinstalas Mi Rutina.</Text>
      <Button title="Guardar una copia" variant="primary" disabled={busy || !sessions.length} onPress={() => run(save, 'No se pudo guardar la copia')} />
      <Button title="Restaurar una copia" disabled={busy} onPress={() => run(load, 'No se pudo restaurar')} />
    </>
  );
}
