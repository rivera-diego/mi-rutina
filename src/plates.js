// Each routine is a plate with its own color, as on an Olympic bar.
// `ink` is the color that reads well on top of `bg`.
const plates = {
  red: { label: 'Rojo', bg: '#c8202f', ink: '#ffffff' },
  blue: { label: 'Azul', bg: '#1f64c4', ink: '#ffffff' },
  yellow: { label: 'Amarillo', bg: '#f5b700', ink: '#1b1b1d' },
  green: { label: 'Verde', bg: '#14773c', ink: '#ffffff' },
  violet: { label: 'Violeta', bg: '#a874dc', ink: '#1b1b1d' },
  teal: { label: 'Turquesa', bg: '#41d0d0', ink: '#1b1b1d' },
  orange: { label: 'Naranja', bg: '#df750c', ink: '#1b1b1d' },
  iron: { label: 'Negro', bg: '#3a3c41', ink: '#ffffff' },
};

export const plateColors = Object.keys(plates);
export const ironPlate = plates.iron;

export function plateOf(color) {
  return Object.hasOwn(plates, color ?? '') ? plates[color] : ironPlate;
}
