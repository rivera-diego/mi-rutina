// Pure date and planning logic. Dates are local 'YYYY-MM-DD' keys, so they sort and compare as text.
const LEGACY_IDS = { lun: 'superior-a', mie: 'inferior-a', vie: 'superior-b', sab: 'inferior-b' };
const DEFAULT_SCHEDULE = ['superior-a', null, 'inferior-a', null, 'superior-b', 'inferior-b', null];
export const WEEKDAYS = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'];
const MONTHS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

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

// 0 is Monday.
export function weekdayIndex(key) {
  return (parseDate(key).getDay() + 6) % 7;
}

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
  return `${day} ${MONTHS[month - 1].slice(0, 3)}`;
}

// A month is identified by its first day.
export function monthStart(key) {
  return `${key.slice(0, 8)}01`;
}

export function addMonths(month, amount) {
  const date = parseDate(month);
  date.setMonth(date.getMonth() + amount);
  return dateKey(date);
}

export function monthName(month) {
  return `${capitalize(MONTHS[Number(month.slice(5, 7)) - 1])} ${month.slice(0, 4)}`;
}

// The Mondays of the weeks that touch a month.
export function monthWeeks(month) {
  const next = addMonths(month, 1);
  const mondays = [];
  for (let monday = weekStart(month); monday < next; monday = addDays(monday, 7)) mondays.push(monday);
  return mondays;
}

export function hasWork(session) {
  return Object.values(session.entries).some(entry => entry.sets.length || entry.done);
}

// Whether it counts toward the weekly goal and the progress.
export const counts = session => Boolean(session.finishedAt) && hasWork(session);

/* The plan is { schedule, since, planned, goal }:
   - schedule: a routine id or null for each weekday, repeated every week from the date `since` on.
   - planned: changes for a single date, where null is a day off.
   - goal: workouts per week, only used while the schedule is empty. */

export function upgradeWeek(saved, today) {
  return { goal: 4, planned: {}, schedule: DEFAULT_SCHEDULE, since: today, ...saved };
}

// Routines that were deleted leave their days free.
export function withKnownRoutines(week, routines) {
  const known = id => routines.some(routine => routine.id === id) ? id : null;
  return {
    ...week, schedule: week.schedule.map(known),
    planned: Object.fromEntries(Object.entries(week.planned).map(([date, id]) => [date, known(id)])),
  };
}

const scheduled = (week, date) => date >= week.since ? week.schedule[weekdayIndex(date)] : null;

export function planFor(date, week) {
  return Object.hasOwn(week.planned, date) ? week.planned[date] : scheduled(week, date);
}

export function goalOf(week) {
  return week.schedule.filter(Boolean).length || week.goal;
}

// A null id leaves the day free. Nothing is kept when it matches the schedule.
export function withPlan(week, date, id) {
  const { [date]: _, ...planned } = week.planned;
  if (scheduled(week, date) !== id) planned[date] = id;
  return { ...week, planned };
}

// Sets a weekday for every week. The days of this week that already passed keep what they had.
export function withSchedule(week, index, id, today) {
  const monday = weekStart(today);
  const next = { ...week, schedule: week.schedule.map((current, i) => i === index ? id : current) };
  const planned = Object.fromEntries(Object.entries(week.planned).filter(([date]) => date < today || weekdayIndex(date) !== index));
  const past = addDays(monday, index);
  if (past < today) planned[past] = planFor(past, week);
  return { ...next, planned };
}

/* Each day lists its finished sessions and its plan, if that plan is still to be done.
   A routine done on another day of the week fulfills its earliest open plan, one plan per session.
   Past weeks only show what was done. */
export function weekStatus(monday, sessions, week, today) {
  const dates = weekDates(monday);
  const finished = sessions.filter(session => counts(session) && session.date >= dates[0] && session.date <= dates[6])
    .sort((a, b) => a.date < b.date ? -1 : a.date > b.date ? 1 : 0);
  const open = new Map(dates.map(date => [date, monday < weekStart(today) ? null : planFor(date, week)]));
  const extra = finished.filter(session => {
    if (open.get(session.date) !== session.workoutId) return true;
    open.set(session.date, null);
    return false;
  });
  for (const { workoutId } of extra) {
    const match = dates.find(date => open.get(date) === workoutId);
    if (match) open.set(match, null);
  }
  const days = dates.map(date => {
    const done = finished.filter(session => session.date === date);
    const plan = open.get(date);
    const state = done.length ? 'done' : !plan ? 'empty' : date < today ? 'pending' : 'planned';
    return { date, done, plan, state };
  });
  return { days, count: finished.length };
}

const LOOKAHEAD = 4;

/* What to do next: today's plan, or else the earliest one left behind this week, or else the next day planned.
   Without any plan, the routine that follows the last one done. */
export function suggest(routines, sessions, week, today) {
  const { days } = weekStatus(weekStart(today), sessions, week, today);
  const pick = (reason, day) => ({ reason, workoutId: day.plan, date: day.date });

  const current = days.find(day => day.date === today && day.plan);
  if (current) return pick('today', current);
  const pending = days.find(day => day.plan && day.date < today);
  if (pending) return pick('pending', pending);
  for (let i = 0; i < LOOKAHEAD; i++) {
    const upcoming = weekStatus(addDays(weekStart(today), i * 7), sessions, week, today).days
      .find(day => day.plan && day.date > today);
    if (upcoming) return pick('upcoming', upcoming);
  }

  if (!routines.length) return { reason: 'none', workoutId: null };
  const last = sessions.filter(counts).reduce((a, b) => a && a.date > b.date ? a : b, null);
  const index = routines.findIndex(routine => routine.id === last?.workoutId);
  return { reason: 'next', workoutId: routines[(index + 1) % routines.length].id };
}

// `workouts` are the templates, which keep the ids of the workouts of 1.0.x.
export function migrateSessions(old, workouts) {
  return old.map(({ day, ...session }) => {
    const workout = workouts.find(item => item.id === LEGACY_IDS[day]);
    if (!workout) throw new Error(`Entrenamiento desconocido: ${day}`);
    return { ...session, workoutId: workout.id, name: workout.name, items: workout.items };
  });
}
