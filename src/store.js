import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { Alert } from 'react-native';
import Storage from 'expo-sqlite/kv-store';
import { backupText } from './backup';
import { workouts } from './catalog';
import { volumeOf } from './progress';
import { syncRest } from './rest';
import { copyPreviousWeek, dateKey, hasWork, migrateSessions, settlePlan, swapPlans, withPlan } from './week';

const KEY = 'mi-rutina-sesiones-v2';
// Sessions from 1.0.x. Only read, so it stays as a backup.
const LEGACY_KEY = 'mi-rutina-sesiones-v1';
const WEEK_KEY = 'mi-rutina-semana-v1';
// Seconds of rest by exercise id, only for those that differ from the default.
const RESTS_KEY = 'mi-rutina-descansos-v1';
const DEFAULT_REST = 120;
const WorkoutContext = createContext(null);

export function previousRecord(sessions, exercise, excludedId) {
  const session = sessions.findLast(session =>
    session.id !== excludedId && session.entries[exercise]?.sets.length
  );
  return session ? { date: session.date, sets: session.entries[exercise].sets } : null;
}

export function formatDate(date) {
  return date.split('-').reverse().join('/');
}

export function formatNumber(value) {
  return value.toLocaleString('es-PE');
}

// Joined with no-break spaces, so that a set is never split between two lines.
export function formatSet(set) {
  if (set.minutes != null) return `${set.minutes}\u00a0min`;
  return set.kg == null ? `${set.reps}\u00a0reps` : `${set.kg}\u00a0kg\u00a0×\u00a0${set.reps}`;
}

// Sets, total weight moved and minutes of cardio, leaving out what was not logged.
export function sessionSummary(session) {
  const sets = Object.values(session.entries).flatMap(entry => entry.sets);
  const lifts = sets.filter(set => set.minutes == null).length;
  const weight = volumeOf(sets);
  const minutes = sets.reduce((total, set) => total + (set.minutes ?? 0), 0);
  return [
    lifts && `${lifts} ${lifts === 1 ? 'serie' : 'series'}`,
    weight && `${formatNumber(weight)} kg en total`,
    minutes && `${minutes} min de cardio`,
  ].filter(Boolean).join(', ') || 'Sin series registradas';
}

export function isExerciseDone(entry, target = 1) {
  return entry?.done ?? ((entry?.sets.length ?? 0) >= target);
}

export function completedExercises(items, entries) {
  return items.filter(([id, target]) => isExerciseDone(entries?.[id], target)).length;
}

function loadSessions() {
  const saved = Storage.getItemSync(KEY);
  if (saved != null) return JSON.parse(saved);
  return migrateSessions(JSON.parse(Storage.getItemSync(LEGACY_KEY) ?? '[]'), workouts);
}

function loadWeek() {
  return { goal: 4, planned: {}, ...JSON.parse(Storage.getItemSync(WEEK_KEY) ?? '{}') };
}

function loadRests() {
  return JSON.parse(Storage.getItemSync(RESTS_KEY) ?? '{}');
}

// A null value marks data that could not be read, which must not be overwritten.
function useStored(key, load, empty) {
  const [value, setValue] = useState(() => {
    try {
      return load();
    } catch {
      return null;
    }
  });
  const current = useRef(value);

  function write(next) {
    if (current.current === null) {
      Alert.alert('No se pudieron leer tus registros', 'Para no sobrescribirlos, la app no guardará cambios. Cierra la app y vuelve a abrirla.');
      return false;
    }
    try {
      Storage.setItemSync(key, JSON.stringify(next));
      current.current = next;
      setValue(next);
      return true;
    } catch {
      Alert.alert('No se pudo guardar', 'Vuelve a intentarlo.');
      return false;
    }
  }

  // For data already saved by other means, such as a restored backup.
  function replace(next) {
    current.current = next;
    setValue(next);
  }

  return { value: value ?? empty, read: () => current.current ?? empty, write, replace, failed: value === null };
}

const NO_SESSIONS = [];
const NO_WEEK = { goal: 4, planned: {} };
const NO_RESTS = {};

export function WorkoutProvider({ children }) {
  const sessions = useStored(KEY, loadSessions, NO_SESSIONS);
  const week = useStored(WEEK_KEY, loadWeek, NO_WEEK);
  const rests = useStored(RESTS_KEY, loadRests, NO_RESTS);
  const [restAtLaunch] = useState(() => sessions.value.findLast(session => !session.finishedAt && session.restUntil)?.restUntil);
  useEffect(() => {
    if (restAtLaunch) syncRest(restAtLaunch);
  }, [restAtLaunch]);

  function create(workout) {
    const id = String(Date.now());
    const session = {
      id, workoutId: workout.id, name: workout.name, items: workout.items, date: dateKey(),
      index: 0, entries: {}, restUntil: null, finishedAt: null,
    };
    const kept = sessions.read().filter(item => item.finishedAt || hasWork(item));
    return sessions.write([...kept, session]) ? id : null;
  }

  // Keeps a single session open. Calls onReady with the id of the session to show.
  function start(workout, onReady) {
    const open = sessions.read().findLast(session => !session.finishedAt && hasWork(session));
    if (!open) {
      const empty = sessions.read().findLast(session =>
        !session.finishedAt && session.workoutId === workout.id && session.date === dateKey());
      const id = empty?.id ?? create(workout);
      if (id) onReady(id);
      return;
    }
    if (open.workoutId === workout.id && open.date === dateKey()) {
      onReady(open.id);
      return;
    }
    Alert.alert('Tienes un entrenamiento abierto', `${open.name} · ${formatDate(open.date)}`, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Continuar ese', onPress: () => onReady(open.id) },
      { text: 'Terminarlo y empezar', onPress: () => { if (finish(open.id)) start(workout, onReady); } },
    ]);
  }

  function update(id, changes) {
    if (!sessions.write(sessions.read().map(session => session.id === id ? { ...session, ...changes } : session))) return false;
    if ('restUntil' in changes) syncRest(changes.restUntil);
    return true;
  }

  function saveEntry(id, exercise, entry, restUntil) {
    const session = sessions.read().find(item => item.id === id);
    if (!session) return false;
    const changes = {
      entries: { ...session.entries, [exercise]: { sets: [], ...session.entries[exercise], ...entry } },
    };
    if (restUntil !== undefined) changes.restUntil = restUntil;
    return update(id, changes);
  }

  function finish(id) {
    if (!update(id, { finishedAt: new Date().toISOString(), restUntil: null })) return false;
    const all = sessions.read();
    const { planned } = week.read();
    const settled = settlePlan(planned, all, all.find(session => session.id === id));
    if (settled !== planned) savePlans(settled);
    return true;
  }

  function confirmFinish(id, onFinish) {
    const { items, entries } = sessions.read().find(session => session.id === id);
    const completed = completedExercises(items, entries);
    const save = () => { if (finish(id)) onFinish?.(); };
    if (completed === items.length) {
      save();
      return;
    }
    Alert.alert('¿Terminar sesión?', `Completaste ${completed} de ${items.length} ejercicios.`, [
      { text: 'Seguir entrenando', style: 'cancel' }, { text: 'Terminar', onPress: save },
    ]);
  }

  function remove(id) {
    const removed = sessions.read().find(session => session.id === id);
    if (!sessions.write(sessions.read().filter(session => session !== removed))) return false;
    if (removed?.restUntil > Date.now()) syncRest(null);
    return true;
  }

  function savePlans(planned) {
    return week.write({ ...week.read(), planned });
  }

  function plan(date, workoutId) {
    return savePlans(withPlan(week.read().planned, date, workoutId));
  }

  function movePlan(from, to) {
    return savePlans(swapPlans(week.read().planned, from, to));
  }

  function repeatWeek(monday) {
    const { planned } = week.read();
    const next = copyPreviousWeek(monday, sessions.read(), planned, dateKey());
    if (next === planned) {
      Alert.alert('No hay nada que copiar', 'La semana anterior está vacía o estos días ya están ocupados.');
      return false;
    }
    return savePlans(next);
  }

  function setGoal(goal) {
    return week.write({ ...week.read(), goal });
  }

  // Null when something could not be read, as the copy would be incomplete.
  function backup() {
    if (sessions.failed || week.failed || rests.failed) return null;
    return backupText({ sessions: sessions.read(), week: week.read(), rests: rests.read() });
  }

  // Replaces everything, also data that could not be read. Saves all of it or nothing.
  function restore(data) {
    const stores = [[KEY, sessions, data.sessions], [WEEK_KEY, week, data.week], [RESTS_KEY, rests, data.rests]];
    try {
      const before = stores.map(([key]) => Storage.getItemSync(key));
      try {
        stores.forEach(([key, , value]) => Storage.setItemSync(key, JSON.stringify(value)));
      } catch (error) {
        stores.forEach(([key], i) => before[i] == null ? Storage.removeItemSync(key) : Storage.setItemSync(key, before[i]));
        throw error;
      }
    } catch {
      Alert.alert('No se pudo restaurar', 'Tus registros siguen como estaban. Vuelve a intentarlo.');
      return false;
    }
    stores.forEach(([, store, value]) => store.replace(value));
    syncRest(null);
    return true;
  }

  function restFor(exercise) {
    return rests.value[exercise] ?? DEFAULT_REST;
  }

  function setRest(exercise, seconds) {
    return rests.write({ ...rests.read(), [exercise]: seconds });
  }

  return (
    <WorkoutContext.Provider value={{
      sessions: sessions.value, week: week.value, failed: sessions.failed || week.failed || rests.failed,
      start, update, saveEntry, finish, confirmFinish, remove, plan, movePlan, repeatWeek, setGoal, restFor, setRest,
      backup, restore,
    }}>
      {children}
    </WorkoutContext.Provider>
  );
}

export function useWorkouts() {
  return useContext(WorkoutContext);
}
