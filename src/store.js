import { createContext, useContext, useRef, useState } from 'react';
import { Alert } from 'react-native';
import Storage from 'expo-sqlite/kv-store';

const KEY = 'mi-rutina-sesiones-v1';
const WorkoutContext = createContext(null);

export function dateKey(date = new Date()) {
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()]
    .map(part => String(part).padStart(2, '0')).join('-');
}

export function previousRecord(sessions, exercise, excludedId) {
  const session = sessions.findLast(session =>
    session.id !== excludedId && session.entries[exercise]?.sets.length
  );
  return session ? { date: session.date, sets: session.entries[exercise].sets } : null;
}

export function formatDate(date) {
  return date.split('-').reverse().join('/');
}

export function formatSet(set) {
  if (set.minutes != null) return `${set.minutes} min`;
  return set.kg == null ? `${set.reps} reps` : `${set.kg} kg × ${set.reps} reps`;
}

export function isExerciseDone(entry, target = 1) {
  return entry?.done ?? ((entry?.sets.length ?? 0) >= target);
}

export function completedExercises(day, session) {
  return day.items.filter(([id, target]) => isExerciseDone(session?.entries[id], target)).length;
}

export function WorkoutProvider({ children }) {
  const [sessions, setSessions] = useState(() => {
    try {
      return JSON.parse(Storage.getItemSync(KEY) ?? '[]');
    } catch {
      return [];
    }
  });
  const current = useRef(sessions);

  function write(next) {
    try {
      Storage.setItemSync(KEY, JSON.stringify(next));
      current.current = next;
      setSessions(next);
      return true;
    } catch {
      Alert.alert('No se pudo guardar', 'Vuelve a intentarlo.');
      return false;
    }
  }

  function start(day) {
    const existing = current.current.findLast(session => session.day === day && !session.finishedAt);
    if (existing) return existing.id;
    const id = String(Date.now());
    const session = { id, day, date: dateKey(), index: 0, entries: {}, restUntil: null, finishedAt: null };
    return write([...current.current, session]) ? id : null;
  }

  function update(id, changes) {
    return write(current.current.map(session => session.id === id ? { ...session, ...changes } : session));
  }

  function saveEntry(id, exercise, entry, restUntil) {
    const session = current.current.find(item => item.id === id);
    if (!session) return false;
    const changes = {
      entries: { ...session.entries, [exercise]: { sets: [], ...session.entries[exercise], ...entry } },
    };
    if (restUntil !== undefined) changes.restUntil = restUntil;
    return update(id, changes);
  }

  return (
    <WorkoutContext.Provider value={{ sessions, start, update, saveEntry }}>
      {children}
    </WorkoutContext.Provider>
  );
}

export function useWorkouts() {
  return useContext(WorkoutContext);
}
