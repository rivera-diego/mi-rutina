// Pure progress logic, derived from the saved sessions. Like week.js, it runs in Node.
import { addDays, counts, weekStart } from './week';

export const MUSCLES = ['Pecho', 'Espalda', 'Hombros', 'Bíceps', 'Tríceps', 'Cuádriceps', 'Isquiotibiales', 'Glúteos',
  'Aductores', 'Pantorrillas', 'Abdominales'];

// Kilos moved: weight times reps, added up.
export function volumeOf(sets) {
  return Math.round(sets.reduce((total, set) => total + (set.kg ?? 0) * (set.reps ?? 0), 0));
}

// More weight wins, and with the same weight, more reps. Cardio compares minutes.
export function beats(a, b) {
  const [kgA, kgB] = [a.kg ?? 0, b.kg ?? 0];
  return kgA === kgB ? (a.minutes ?? a.reps) > (b.minutes ?? b.reps) : kgA > kgB;
}

export function bestSet(sets) {
  return sets.reduce((best, set) => best && !beats(set, best) ? best : set, null);
}

// A range, or a single value when both ends are equal.
const between = (values, join) => {
  const [min, max] = [Math.min(...values), Math.max(...values)];
  return min === max ? String(min) : join(min, max);
};

// Sums up the sets of an exercise: '3 series de 9 a 12 con 60 kg'. No-break spaces keep each amount together.
export function describeSets(sets) {
  const minutes = sets.filter(set => set.minutes != null);
  if (minutes.length) return `${minutes.reduce((total, set) => total + set.minutes, 0)}\u00a0min`;
  const count = `${sets.length}\u00a0${sets.length === 1 ? 'serie' : 'series'}`;
  const reps = between(sets.map(set => set.reps), (min, max) => `${min}\u00a0a\u00a0${max}`);
  const weights = sets.map(set => set.kg ?? 0);
  if (!Math.max(...weights)) return `${count} de\u00a0${reps}`;
  const kg = between(weights, (min, max) => min ? `${min}\u00a0a\u00a0${max}` : `hasta\u00a0${max}`);
  return `${count} de\u00a0${reps} con\u00a0${kg}\u00a0kg`;
}

/* The exercise to do after `index`, or undefined when none is left. `done` has one value per exercise.
   After finishing one it goes back to the first still to do. Leaving one undone, maybe because its machine
   is taken, moves on to the next, and only returns to it at the end. */
export function nextExercise(done, index) {
  const order = done.map((_, i) => done[index] ? i : (index + 1 + i) % done.length);
  return order.find(i => i !== index && !done[i]);
}

// Finished sessions from oldest to newest. Ids are the time each one was created.
export function finishedSessions(sessions) {
  return sessions.filter(counts).sort((a, b) => a.date === b.date ? a.id - b.id : a.date < b.date ? -1 : 1);
}

// Every time the exercise was logged, from oldest to newest. `record` marks those that beat all the earlier ones.
export function exerciseHistory(sessions, exercise) {
  let top = null;
  return finishedSessions(sessions).filter(session => session.entries[exercise]?.sets.length).map(session => {
    const { sets } = session.entries[exercise];
    const best = bestSet(sets);
    const record = Boolean(top) && beats(best, top);
    if (!top || record) top = best;
    return { id: session.id, date: session.date, session, sets, best, record };
  });
}

// What each chart measures, by exercise: only what was logged for it.
export function metricsOf(history) {
  const sets = history.flatMap(item => item.sets);
  if (sets.some(set => set.kg)) return ['weight', 'volume'];
  return [sets.some(set => set.minutes != null) ? 'minutes' : 'reps'];
}

const measure = {
  weight: item => item.best.kg,
  volume: item => volumeOf(item.sets),
  reps: item => item.best.reps,
  minutes: item => item.best.minutes,
};

// Leaves out the days without that measure, such as a set done without weight.
export function pointsOf(history, metric) {
  return history.map(item => ({ ...item, value: measure[metric](item) })).filter(item => item.value);
}

// Round axis values from below the lowest point to above the highest one.
export function ticksOf(values, whole) {
  const [min, max] = [Math.min(...values), Math.max(...values)];
  const raw = (max - min || Math.max(max * .1, 1)) / 3;
  const base = 10 ** Math.floor(Math.log10(raw));
  const nice = [1, 2, 2.5, 5, 10].map(factor => factor * base).find(step => step >= raw);
  const step = whole ? Math.ceil(nice) : nice;
  let first = Math.floor(min / step);
  if (min === max && first > 0) first--;
  const last = Math.max(Math.ceil(max / step), first + 1);
  return Array.from({ length: last - first + 1 }, (_, i) => Math.round((first + i) * step * 100) / 100);
}

export function weeklyHistory(sessions, monday, amount) {
  const finished = finishedSessions(sessions);
  return Array.from({ length: amount }, (_, i) => {
    const start = addDays(monday, (i - amount + 1) * 7);
    const end = addDays(start, 7);
    return { monday: start, done: finished.filter(({ date }) => date >= start && date < end) };
  });
}

// Weeks in a row that reached the goal. The current one adds up once reached, but does not break the streak.
export function goalStreak(sessions, goal, today) {
  const weeks = new Map();
  for (const { date } of sessions.filter(counts)) weeks.set(weekStart(date), (weeks.get(weekStart(date)) ?? 0) + 1);
  const reached = monday => (weeks.get(monday) ?? 0) >= goal;
  const current = weekStart(today);
  let streak = reached(current) ? 1 : 0;
  for (let monday = addDays(current, -7); reached(monday); monday = addDays(monday, -7)) streak++;
  return streak;
}

// Sets of one week by the main muscle of each exercise, with every muscle present.
export function setsByMuscle(sessions, exercises, monday) {
  const totals = new Map(MUSCLES.map(muscle => [muscle, 0]));
  for (const { entries } of weeklyHistory(sessions, monday, 1)[0].done) {
    for (const [id, { sets }] of Object.entries(entries)) {
      const muscle = exercises[id]?.muscle;
      if (muscle) totals.set(muscle, (totals.get(muscle) ?? 0) + sets.length);
    }
  }
  return [...totals];
}

// Minutes from start to finish, or null for a session left open and closed much later.
function minutesOf(session) {
  const minutes = Math.round((Date.parse(session.finishedAt) - session.id) / 60000);
  return minutes >= 1 && minutes <= 300 ? minutes : null;
}

// What to show when a session ends: totals, records, and the last time the same workout was done.
export function sessionReport(sessions, session) {
  const finished = finishedSessions(sessions);
  const earlier = finished.slice(0, Math.max(0, finished.findIndex(item => item.id === session.id)));
  const previous = earlier.findLast(item => item.workoutId === session.workoutId);
  const setsOf = item => Object.values(item.entries).flatMap(entry => entry.sets);
  const records = Object.keys(session.entries).flatMap(exercise => {
    const last = exerciseHistory([...earlier, session], exercise).at(-1);
    if (last?.id !== session.id || !last.record) return [];
    const before = bestSet(earlier.flatMap(item => item.entries[exercise]?.sets ?? []));
    return [{ exercise, set: last.best, before }];
  });
  return {
    minutes: minutesOf(session), sets: setsOf(session).length, volume: volumeOf(setsOf(session)), records,
    previous: previous ? { date: previous.date, volume: volumeOf(setsOf(previous)) } : null,
  };
}
