import { workouts } from './catalog';

// Each workout is a plate with its own color, as on an Olympic bar.
// `ink` is the color that reads well on top of `bg`.
const plates = {
  red: { bg: '#c8202f', ink: '#ffffff' },
  blue: { bg: '#1f64c4', ink: '#ffffff' },
  yellow: { bg: '#f5b700', ink: '#1b1b1d' },
  green: { bg: '#14773c', ink: '#ffffff' },
  iron: { bg: '#3a3c41', ink: '#ffffff' },
};

export const ironPlate = plates.iron;

export function plateOf(workoutId) {
  return plates[workouts.find(workout => workout.id === workoutId)?.color] ?? ironPlate;
}
