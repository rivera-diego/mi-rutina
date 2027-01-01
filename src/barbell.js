import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInLeft, FadeInRight, LinearTransition } from 'react-native-reanimated';
import { useWorkouts } from './store';
import { fonts, Icon, PlateMark, Touch, useUI } from './ui';
import { shortDate, weekdayName } from './week';

const STEEL = '#94969c';
const COLLAR = '#7d7f85';
const MAX = 8;

export const dayStates = { done: 'hecho', planned: 'planeado', pending: 'pendiente', empty: 'libre' };

// One plate per workout done this week, and an empty slot for each one left to reach the goal.
export function Barbell({ done, goal }) {
  const { colors } = useUI();
  const { lookOf } = useWorkouts();
  const loaded = done.slice(-MAX);
  const slots = Array.from({ length: Math.max(loaded.length, goal) }, (_, i) => loaded[i] ?? null);
  const width = slots.length > 5 ? 12 : slots.length > 4 ? 15 : 18;

  function side(left) {
    return (
      <View style={[styles.side, left && styles.left]}>
        <View style={styles.collar} />
        {slots.map((session, i) => {
          const size = { width, height: 94 - i * 6 };
          // Plates slide in from the end of the bar.
          return session
            ? <Animated.View key={session.id} layout={LinearTransition}
              entering={(left ? FadeInLeft : FadeInRight).delay(250 + i * 90).springify()}
              style={[styles.plate, size, { backgroundColor: lookOf(session.workoutId, session).plate.bg }]}>
              <View style={styles.light} /><View style={styles.shade} />
            </Animated.View>
            : <View key={`slot-${i}`} style={[styles.plate, styles.slot, size, { borderColor: colors.border }]} />;
        })}
        <View style={[styles.sleeve, left ? styles.sleeveLeft : styles.sleeveRight]} />
      </View>
    );
  }

  return (
    <View style={styles.barbell} accessible accessibilityRole="image" accessibilityLabel={`Barra con ${done.length} de ${goal} discos`}>
      {side(true)}
      <View style={styles.bar} />
      {side(false)}
    </View>
  );
}

// The same plates seen from the front: full when done, a ring while planned.
export function DayPlate({ day: { done, plan, state }, size = 28 }) {
  const { colors } = useUI();
  const { lookOf } = useWorkouts();
  if (state === 'empty') return <View style={[styles.center, { width: size, height: size }]}><View style={[styles.dot, { backgroundColor: colors.border }]} /></View>;
  const last = done.at(-1);
  const { plate } = lookOf(last?.workoutId ?? plan, last);
  if (state === 'done') return <PlateMark plate={plate} size={size} />;
  return (
    <View style={[styles.center, { width: size, height: size, borderRadius: size / 2, borderWidth: 4, borderColor: plate.bg }]}>
      {state === 'pending' && <Icon name="alert" size={size * .5} />}
    </View>
  );
}

export function WeekDays({ days, today, selected, onSelect }) {
  const { colors } = useUI();
  return (
    <View style={styles.week}>
      {days.map(day => {
        const name = weekdayName(day.date);
        const style = [styles.day, { color: colors.muted }, day.date === today && { color: colors.text, fontFamily: fonts.bold }];
        return (
          <Touch key={day.date} onPress={() => onSelect(day.date)} accessibilityState={{ selected: day.date === selected }}
            accessibilityLabel={`${name} ${shortDate(day.date)}${day.date === today ? ', hoy' : ''}, ${dayStates[day.state]}`}
            style={[styles.column, day.date === selected && { backgroundColor: colors.raised }]}>
            <Text style={style}>{name === 'miércoles' ? 'X' : name[0].toUpperCase()}</Text>
            <DayPlate day={day} />
            <Text style={style}>{Number(day.date.slice(-2))}</Text>
            <View style={[styles.today, day.date === today && { backgroundColor: colors.text }]} />
          </Touch>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  barbell: { height: 104, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  side: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  left: { flexDirection: 'row-reverse' },
  bar: { flex: 1, maxWidth: 104, minWidth: 24, height: 8, backgroundColor: STEEL },
  collar: { width: 8, height: 28, borderRadius: 2, backgroundColor: COLLAR },
  plate: { borderRadius: 5, overflow: 'hidden' },
  light: { position: 'absolute', left: 0, top: 0, bottom: 0, width: 4, backgroundColor: 'rgba(255,255,255,.18)' },
  shade: { position: 'absolute', right: 0, top: 0, bottom: 0, width: 4, backgroundColor: 'rgba(0,0,0,.16)' },
  slot: { borderWidth: 2, borderStyle: 'dashed' },
  sleeve: { width: 22, height: 14, backgroundColor: STEEL },
  sleeveLeft: { borderTopLeftRadius: 3, borderBottomLeftRadius: 3 },
  sleeveRight: { borderTopRightRadius: 3, borderBottomRightRadius: 3 },
  center: { alignItems: 'center', justifyContent: 'center' },
  dot: { width: 8, height: 8, borderRadius: 4 },
  week: { flexDirection: 'row' },
  column: { flex: 1, alignItems: 'center', gap: 6, paddingVertical: 10, borderRadius: 12 },
  day: { fontFamily: fonts.body, fontSize: 15 },
  today: { width: 20, height: 3, borderRadius: 2 },
});
