// Pure week logic. Dates are local 'YYYY-MM-DD' keys, so they sort and compare as text.
const LEGACY_IDS = { lun: 'superior-a', mie: 'inferior-a', vie: 'superior-b', sab: 'inferior-b' };
const WEEKDAYS = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'];
const MONTHS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

export function dateKey(date = new Date()) {
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()]
    .map(part => String(part).padStart(2, '0')).join('-');
}

// new Date('YYYY-MM-DD') would be read as UTC and shift the day.
function parseDate(key) {
  const [year, month, day] = key.split('-').map(Number);
  return new Date(year, month - 1, day);
}

export function addDays(key, amount) {
  const date = parseDate(key);
  date.setDate(date.getDate() + amount);
  return dateKey(date);
}

export function daysBetween(from, to) {
  return Math.round((parseDate(to) - parseDate(from)) / 86400000);
}

const weekdayIndex = key => (parseDate(key).getDay() + 6) % 7;

export function weekStart(key) {
  return addDays(key, -weekdayIndex(key));
}

export function weekDates(monday) {
  return WEEKDAYS.map((_, i) => addDays(monday, i));
}

export function weekdayName(key) {
  return WEEKDAYS[weekdayIndex(key)];
}

export const capitalize = text => text[0].toUpperCase() + text.slice(1);

export function shortDate(key) {
  const [, month, day] = key.split('-').map(Number);
  return `${day} ${MONTHS[month - 1]}`;
}

export function hasWork(session) {
  return Object.values(session.entries).some(entry => entry.sets.length || entry.done);
}

// Whether it counts toward the weekly goal and the progress.
export const counts = session => Boolean(session.finishedAt) && hasWork(session);

// Each day lists its finished sessions and its plan, if that plan is still to be done.
export function weekStatus(monday, sessions, planned, today) {
  const finished = sessions.filter(counts);
  const days = weekDates(monday).map(date => {
    const done = finished.filter(session => session.date === date);
    const plan = done.some(session => session.workoutId === planned[date]) ? null : planned[date] ?? null;
    const state = done.length ? 'done' : !plan ? 'empty' : date < today ? 'pending' : 'planned';
    return { date, done, plan, state };
  });
  return { days, count: days.reduce((total, day) => total + day.done.length, 0) };
}

export function suggest(workouts, sessions, { planned, goal }, today) {
  const { days, count } = weekStatus(weekStart(today), sessions, planned, today);
  const plans = days.filter(day => day.plan);
  const pick = (reason, day) => ({ reason, workoutId: day.plan, date: day.date });

  const current = plans.find(day => day.date === today);
  if (current) return pick('today', current);
  const pending = plans.find(day => day.date < today);
  if (pending) return pick('pending', pending);

  const last = sessions.filter(counts).reduce((a, b) => a && a.date > b.date ? a : b, null);
  const from = workouts.findIndex(workout => workout.id === last?.workoutId) + 1;
  const rotation = workouts.map((_, i) => workouts[(from + i) % workouts.length].id);
  const used = new Set(days.flatMap(day => [day.plan, ...day.done.map(session => session.workoutId)]));
  const next = rotation.find(id => !used.has(id));
  if (next) return { reason: 'next', workoutId: next };

  if (plans.length) return pick('upcoming', plans[0]);
  return count < goal ? { reason: 'next', workoutId: rotation[0] } : { reason: 'complete', workoutId: null };
}

// A workout done on another day of the week takes the place of its earliest open plan.
export function settlePlan(planned, sessions, session) {
  if (!counts(session) || planned[session.date] === session.workoutId) return planned;
  const { days } = weekStatus(weekStart(session.date), sessions, planned, session.date);
  const match = days.find(day => day.plan === session.workoutId);
  return match ? withPlan(planned, match.date, null) : planned;
}

export function withPlan(planned, date, workoutId) {
  const { [date]: _, ...rest } = planned;
  return workoutId ? { ...rest, [date]: workoutId } : rest;
}

export function swapPlans(planned, from, to) {
  return withPlan(withPlan(planned, from, planned[to]), to, planned[from]);
}

// Fills only free days from today on with what was done, or else planned, a week earlier.
export function copyPreviousWeek(monday, sessions, planned, today) {
  const source = weekStatus(addDays(monday, -7), sessions, planned, today).days;
  const target = weekStatus(monday, sessions, planned, today).days;
  return target.reduce((next, { date, state }, i) => {
    const workoutId = source[i].done[0]?.workoutId ?? source[i].plan;
    return workoutId && state === 'empty' && date >= today ? withPlan(next, date, workoutId) : next;
  }, planned);
}

export function migrateSessions(old, workouts) {
  return old.map(({ day, ...session }) => {
    const workout = workouts.find(item => item.id === LEGACY_IDS[day]);
    if (!workout) throw new Error(`Entrenamiento desconocido: ${day}`);
    return { ...session, workoutId: workout.id, name: workout.name, items: workout.items };
  });
}
