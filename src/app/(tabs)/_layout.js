import { Tabs } from 'expo-router';
import { fonts, Icon, useUI } from '../../ui';

const tabs = [
  ['index', 'Hoy', 'barbell'],
  ['week', 'Semana', 'calendar'],
  ['progress', 'Progreso', 'stats-chart'],
  ['catalog', 'Ejercicios', 'body'],
];

export default function TabLayout() {
  const { colors } = useUI();
  return (
    <Tabs screenOptions={{
      headerShown: false,
      animation: 'shift',
      sceneStyle: { backgroundColor: colors.bg },
      tabBarActiveTintColor: colors.text,
      tabBarInactiveTintColor: colors.muted,
      tabBarHideOnKeyboard: true,
      tabBarLabelStyle: { fontFamily: fonts.medium, fontSize: 13 },
      tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.border },
    }}>
      {tabs.map(([name, title, icon]) => (
        <Tabs.Screen key={name} name={name} options={{
          title,
          tabBarIcon: ({ focused, color }) => <Icon name={focused ? icon : `${icon}-outline`} color={color} size={24} />,
        }} />
      ))}
    </Tabs>
  );
}
