// The backup file. Reading checks everything, since a damaged file must not replace good data.
const APP = 'mi-rutina';
const VERSION = 1;

const isObject = value => typeof value === 'object' && value !== null && !Array.isArray(value);
const isDate = value => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value);
const isAmount = value => typeof value === 'number' && value >= 0;
const isSet = set => isObject(set) && (set.minutes != null ? isAmount(set.minutes) : isAmount(set.reps) && (set.kg == null || isAmount(set.kg)));

function isSession(session, exercises) {
  const known = id => Object.hasOwn(exercises, id);
  return isObject(session) && [session.id, session.workoutId, session.name].every(value => typeof value === 'string')
    && isDate(session.date) && Number.isInteger(session.index)
    && (session.finishedAt === null || !Number.isNaN(Date.parse(session.finishedAt)))
    && Array.isArray(session.items) && session.items.length > 0 && session.items.every(item => Array.isArray(item) && known(item[0]))
    && isObject(session.entries) && Object.entries(session.entries).every(([id, entry]) =>
      known(id) && Array.isArray(entry?.sets) && entry.sets.every(isSet));
}

export function backupText({ sessions, week, rests }) {
  return JSON.stringify({ app: APP, version: VERSION, createdAt: new Date().toISOString(), sessions, week, rests });
}

// Throws an error whose message can be shown to the user.
export function readBackup(text, exercises) {
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    data = null;
  }
  if (data?.app !== APP) throw new Error('Ese archivo no es una copia de Mi Rutina.');
  if (data.version > VERSION) throw new Error('La copia es de una versión más nueva de la app. Actualízala primero.');
  const { sessions, week, rests } = data;
  if (!Array.isArray(sessions) || !sessions.every(session => isSession(session, exercises))
    || new Set(sessions.map(session => session.id)).size !== sessions.length) {
    throw new Error('La copia está dañada o incompleta.');
  }
  const planned = Object.entries(isObject(week?.planned) ? week.planned : {})
    .filter(([date, workoutId]) => isDate(date) && typeof workoutId === 'string');
  return {
    sessions: sessions.map(session => ({ ...session, restUntil: null })),
    week: { goal: week?.goal >= 1 && week.goal <= 7 ? Math.round(week.goal) : 4, planned: Object.fromEntries(planned) },
    rests: Object.fromEntries(Object.entries(isObject(rests) ? rests : {})
      .filter(([id, seconds]) => Object.hasOwn(exercises, id) && seconds >= 30 && seconds <= 600)),
  };
}
