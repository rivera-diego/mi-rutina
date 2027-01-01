// The backup file. Reading checks everything, since a damaged file must not replace good data.
import { isRoutine } from './routines';
import { upgradeWeek } from './week';

const APP = 'mi-rutina';
// 2 added the routines and the weekly schedule.
const VERSION = 2;

const isObject = value => typeof value === 'object' && value !== null && !Array.isArray(value);
const isDate = value => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value);
const isAmount = value => typeof value === 'number' && value >= 0;
const isId = value => value === null || typeof value === 'string';
const isSet = set => isObject(set) && (set.minutes != null ? isAmount(set.minutes) : isAmount(set.reps) && (set.kg == null || isAmount(set.kg)));
const areUnique = items => new Set(items.map(item => item.id)).size === items.length;

function isSession(session, exercises) {
  const known = id => Object.hasOwn(exercises, id);
  return isObject(session) && [session.id, session.workoutId, session.name].every(value => typeof value === 'string')
    && isDate(session.date) && Number.isInteger(session.index)
    && (session.finishedAt === null || !Number.isNaN(Date.parse(session.finishedAt)))
    && Array.isArray(session.items) && session.items.length > 0 && session.items.every(item => Array.isArray(item) && known(item[0]))
    && isObject(session.entries) && Object.entries(session.entries).every(([id, entry]) =>
      known(id) && Array.isArray(entry?.sets) && entry.sets.every(isSet));
}

function readWeek(week, today) {
  const { goal, planned, plannedAt, schedule, since } = isObject(week) ? week : {};
  const entries = Object.entries(isObject(planned) ? planned : {}).filter(([date, id]) => isDate(date) && isId(id));
  const times = Object.entries(isObject(plannedAt) ? plannedAt : {}).filter(([date, time]) => isDate(date) && isAmount(time));
  const hasSchedule = Array.isArray(schedule) && schedule.length === 7 && schedule.every(isId) && isDate(since);
  return upgradeWeek({
    goal: goal >= 1 && goal <= 7 ? Math.round(goal) : 4, planned: Object.fromEntries(entries), plannedAt: Object.fromEntries(times),
    ...(hasSchedule && { schedule, since }),
  }, today);
}

export function backupText(data) {
  return JSON.stringify({ app: APP, version: VERSION, createdAt: new Date().toISOString(), ...data });
}

// Throws an error whose message can be shown to the user. Version 1 had no routines, so it gets the templates.
export function readBackup(text, { exercises, templates }, today) {
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    data = null;
  }
  if (data?.app !== APP) throw new Error('Ese archivo no es una copia de Mi Rutina.');
  if (data.version > VERSION) throw new Error('La copia es de una versión más nueva de la app. Actualízala primero.');
  const { sessions, week, rests } = data;
  const routines = data.version === 1 ? templates : data.routines;
  if (!Array.isArray(sessions) || !sessions.every(session => isSession(session, exercises)) || !areUnique(sessions)
    || !Array.isArray(routines) || !routines.every(routine => isRoutine(routine, exercises)) || !areUnique(routines)) {
    throw new Error('La copia está dañada o incompleta.');
  }
  return {
    routines, sessions: sessions.map(session => ({ ...session, restUntil: null })), week: readWeek(week, today),
    rests: Object.fromEntries(Object.entries(isObject(rests) ? rests : {})
      .filter(([id, seconds]) => Object.hasOwn(exercises, id) && seconds >= 30 && seconds <= 600)),
  };
}
