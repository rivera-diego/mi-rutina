// Pure routine logic. A routine is { id, name, color, items }, with items like those of the templates.
import { MUSCLES } from './progress';

export const MAX_SETS = 10;
export const MAX_REPS = 50;

// '8–12' is a range and '15' a fixed number.
export function parseReps(reps) {
  const [min, max = min] = reps.split('–').map(Number);
  return [min, max];
}

export function formatReps(min, max) {
  return min === max ? String(min) : `${min}–${max}`;
}

// Moving one end past the other takes both along.
export function changeReps(reps, end, amount) {
  const range = parseReps(reps);
  const value = Math.min(MAX_REPS, Math.max(1, range[end] + amount));
  return end === 0 ? formatReps(value, Math.max(value, range[1])) : formatReps(Math.min(value, range[0]), value);
}

export function newItem(id, exercise) {
  return exercise.duration ? [id] : [id, 3, '10–12'];
}

export function moveItem(items, index, offset) {
  const next = [...items];
  const [item] = next.splice(index, 1);
  next.splice(index + offset, 0, item);
  return next;
}

// The first free name: 'Superior 1', then 'Superior 1 (2)'.
export function freeName(name, routines) {
  const taken = new Set(routines.map(routine => routine.name));
  let result = name;
  for (let i = 2; taken.has(result); i++) result = `${name} (${i})`;
  return result;
}

export function freeColor(colors, routines, preferred) {
  const taken = new Set(routines.map(routine => routine.color));
  if (preferred && !taken.has(preferred)) return preferred;
  return colors.find(color => !taken.has(color)) ?? preferred ?? colors[0];
}

// The main muscles of a routine, from most to fewest sets.
export function musclesOf(items, exercises) {
  const totals = new Map();
  for (const [id, sets = 0] of items) {
    const { muscle } = exercises[id];
    if (muscle) totals.set(muscle, (totals.get(muscle) ?? 0) + sets);
  }
  return [...totals.keys()].sort((a, b) => totals.get(b) - totals.get(a) || MUSCLES.indexOf(a) - MUSCLES.indexOf(b));
}

const isReps = reps => typeof reps === 'string' && /^\d+(–\d+)?$/.test(reps);

export function isItem(item, exercises) {
  if (!Array.isArray(item) || !Object.hasOwn(exercises, item[0])) return false;
  return exercises[item[0]].duration ? true : Number.isInteger(item[1]) && item[1] > 0 && isReps(item[2]);
}

export function isRoutine(routine, exercises) {
  return typeof routine?.id === 'string' && typeof routine.name === 'string' && routine.name.trim() !== ''
    && typeof routine.color === 'string' && Array.isArray(routine.items)
    && routine.items.every(item => isItem(item, exercises))
    && new Set(routine.items.map(([id]) => id)).size === routine.items.length;
}

export const exerciseCount = items => items.length === 1 ? '1 ejercicio' : `${items.length} ejercicios`;
