import { Stack } from 'expo-router';
import { WorkoutProvider } from '../store';
import { ThemeProvider, useUI } from '../ui';

function Navigation() {
  const { colors } = useUI();
  return (
    <Stack screenOptions={{
      headerShown: false,
      contentStyle: { backgroundColor: colors.bg },
      animation: 'slide_from_right',
    }}>
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="choose" options={{ animation: 'slide_from_bottom' }} />
      <Stack.Screen name="new-routine" options={{ animation: 'slide_from_bottom' }} />
      <Stack.Screen name="add-exercise" options={{ animation: 'slide_from_bottom' }} />
      <Stack.Screen name="session-exercises" options={{ animation: 'slide_from_bottom' }} />
    </Stack>
  );
}

export default function Layout() {
  return (
    <ThemeProvider>
      <WorkoutProvider><Navigation /></WorkoutProvider>
    </ThemeProvider>
  );
}
