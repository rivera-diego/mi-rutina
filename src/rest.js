import * as Notifications from 'expo-notifications';
import { AppState, Vibration } from 'react-native';

const ID = 'descanso';
const PATTERN = [0, 400, 200, 400];

// With the app open the phone only vibrates. Otherwise the scheduled notification is shown.
Notifications.setNotificationHandler(null);

let current = null;
let timer = null;
let queue = Promise.resolve();

async function isAllowed() {
  // Android only asks for permission once a channel exists.
  await Notifications.setNotificationChannelAsync(ID, {
    name: 'Fin del descanso',
    // The linter does not see this re-exported enum.
    // eslint-disable-next-line import/namespace
    importance: Notifications.AndroidImportance.HIGH,
    vibrationPattern: PATTERN,
  });
  const permission = await Notifications.getPermissionsAsync();
  if (permission.granted || !permission.canAskAgain) return permission.granted;
  return (await Notifications.requestPermissionsAsync()).granted;
}

async function schedule() {
  const until = current;
  await Notifications.cancelScheduledNotificationAsync(ID);
  await Notifications.dismissNotificationAsync(ID);
  if (!until || !(await isAllowed())) return;
  // The rest may have changed or ended while the permission dialog was open.
  if (until !== current || until <= Date.now()) return;
  await Notifications.scheduleNotificationAsync({
    identifier: ID,
    content: { title: 'Descanso terminado', body: 'Sigue con tu próxima serie.' },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: until, channelId: ID },
  });
}

// Sets the alert for the end of the rest, or clears it when there is none.
export function syncRest(until) {
  clearTimeout(timer);
  current = until > Date.now() ? until : null;
  if (current) {
    timer = setTimeout(() => {
      // Timers held back in the background fire late, after the notification.
      if (AppState.currentState === 'active' && Date.now() - until < 2000) Vibration.vibrate(PATTERN);
    }, until - Date.now());
  }
  // The countdown on screen works even if notifications fail.
  queue = queue.then(schedule).catch(() => {});
}
