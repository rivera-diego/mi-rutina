import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { WorkoutProvider } from '../store';
import { ThemeProvider, useUI } from '../ui';

function Navigation() {
  const { scheme, colors } = useUI();
  return (
    <>
      <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
      <Stack screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.bg },
        animation: 'slide_from_right',
      }} />
    </>
  );
}

export default function Layout() {
  return (
    <ThemeProvider>
      <WorkoutProvider><Navigation /></WorkoutProvider>
    </ThemeProvider>
  );
}
