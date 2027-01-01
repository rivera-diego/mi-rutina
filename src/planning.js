import { Alert } from 'react-native';
import { shortDate, weekdayIndex, weekdayName } from './week';

// Asks whether a change is for a single date or for that weekday from now on. A null workoutId leaves the day free.
export function askPlan({ plan, planEvery }, date, workoutId, onDone) {
  const weekday = weekdayName(date);
  const plural = weekday.endsWith('s') ? weekday : `${weekday}s`;
  Alert.alert(workoutId ? '¿Cuándo la harás?' : '¿Qué días dejas libres?', undefined, [
    { text: 'Cancelar', style: 'cancel' },
    { text: `Todos los ${plural}`, onPress: () => { if (planEvery(weekdayIndex(date), workoutId)) onDone?.(); } },
    { text: `Solo el ${shortDate(date)}`, onPress: () => { if (plan(date, workoutId)) onDone?.(); } },
  ]);
}
