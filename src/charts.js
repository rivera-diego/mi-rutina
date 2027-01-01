import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Line, Polyline } from 'react-native-svg';
import { ticksOf } from './progress';
import { formatNumber, useWorkouts } from './store';
import { fonts, Touch, useUI } from './ui';
import { addDays, daysBetween, shortDate } from './week';

const GUTTER = 48;
const LINE = { height: 190, top: 12, bottom: 30, inset: 12 };
const WEEKS = { height: 132, gap: 2, plate: 18 };

function useWidth() {
  const [width, setWidth] = useState(0);
  return [width, event => setWidth(event.nativeEvent.layout.width)];
}

// One value per session, placed by date. Drag over it to read each point.
export function LineChart({ points, whole, selected, onSelect, label }) {
  const { colors } = useUI();
  const { lookOf } = useWorkouts();
  const [width, onLayout] = useWidth();
  const ticks = ticksOf(points.map(point => point.value), whole);
  const [low, high] = [ticks[0], ticks.at(-1)];
  const days = daysBetween(points[0].date, points.at(-1).date);
  const [left, right, bottom] = [GUTTER + LINE.inset, width - LINE.inset, LINE.height - LINE.bottom];
  const x = date => days ? left + daysBetween(points[0].date, date) / days * (right - left) : (left + right) / 2;
  const y = value => bottom - (value - low) / (high - low) * (bottom - LINE.top);

  function pick({ nativeEvent: { locationX } }) {
    const distance = point => Math.abs(x(point.date) - locationX);
    onSelect(points.reduce((a, b) => distance(b) <= distance(a) ? b : a).id);
  }

  return (
    <View accessible accessibilityRole="image" accessibilityLabel={label} onLayout={onLayout} style={styles.line}
      onStartShouldSetResponder={() => true} onResponderGrant={pick} onResponderMove={pick}>
      {/* The chart ignores touches, so that locationX is always relative to the whole box. */}
      {width > 0 && <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        <Svg width={width} height={LINE.height}>
          {ticks.map(tick => <Line key={tick} x1={GUTTER} x2={width} y1={y(tick)} y2={y(tick)} stroke={colors.border} strokeWidth={1} />)}
          <Line x1={x(selected.date)} x2={x(selected.date)} y1={LINE.top} y2={bottom} stroke={colors.muted} strokeWidth={1} />
          <Polyline points={points.map(point => `${x(point.date)},${y(point.value)}`).join(' ')} fill="none"
            stroke={colors.text} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
          {points.length <= 24 && points.map(point => (
            <Circle key={point.id} cx={x(point.date)} cy={y(point.value)} r={5} fill={colors.text} stroke={colors.bg} strokeWidth={2} />
          ))}
          <Circle cx={x(selected.date)} cy={y(selected.value)} r={9} fill={lookOf(selected.session.workoutId, selected.session).plate.bg} stroke={colors.bg} strokeWidth={2} />
        </Svg>
        {ticks.map(tick => (
          <Text key={tick} maxFontSizeMultiplier={1.1} style={[styles.axis, styles.tick, { top: y(tick) - 9, color: colors.muted }]}>{formatNumber(tick)}</Text>
        ))}
        <View style={styles.dates}>
          <Text maxFontSizeMultiplier={1.1} style={[styles.axis, { color: colors.muted }]}>{days ? shortDate(points[0].date) : ''}</Text>
          <Text maxFontSizeMultiplier={1.1} style={[styles.axis, { color: colors.muted }]}>{shortDate(points.at(-1).date)}</Text>
        </View>
      </View>}
    </View>
  );
}

// Each week is a pile with one plate per workout. `selected` is the Monday of a week.
export function WeeksChart({ weeks, goal, selected, onSelect }) {
  const { colors, ui } = useUI();
  const { routines, lookOf } = useWorkouts();
  const [width, onLayout] = useWidth();
  const most = Math.max(goal, ...weeks.map(week => week.done.length));
  const size = Math.min(WEEKS.plate, WEEKS.height / most - WEEKS.gap);
  const goalTop = WEEKS.height - goal * (size + WEEKS.gap);
  // In the order of the routines, so that the legend does not change from week to week.
  const position = id => routines.findIndex(routine => routine.id === id);
  const legend = [...new Map(weeks.flatMap(week => week.done).map(session => [session.workoutId, lookOf(session.workoutId, session)]))]
    .sort(([a], [b]) => position(a) - position(b));

  return (
    <View style={styles.weeks}>
      <View onLayout={onLayout}>
        <View style={styles.columns}>
          {weeks.map(({ monday, done }, i) => (
            <Touch key={monday} onPress={() => onSelect(monday)} accessibilityState={{ selected: monday === selected }}
              accessibilityLabel={`Semana del ${shortDate(monday)}, ${done.length} de ${goal} entrenamientos`} style={styles.column}>
              <View style={[styles.pile, { height: WEEKS.height }, monday === selected && { backgroundColor: colors.raised }]}>
                {done.map(session => (
                  <View key={session.id} style={[styles.plate, { height: size, backgroundColor: lookOf(session.workoutId, session).plate.bg }]} />
                ))}
              </View>
              <View style={[styles.base, { backgroundColor: colors.border }]} />
              {/* Every other date, counting from the current week, so that they fit. */}
              <Text numberOfLines={1} maxFontSizeMultiplier={1.1} style={[styles.axis, styles.week, { color: monday === selected ? colors.text : colors.muted }]}>
                {(weeks.length - 1 - i) % 2 ? '' : shortDate(monday)}
              </Text>
            </Touch>
          ))}
        </View>
        {width > 0 && <View pointerEvents="none" style={StyleSheet.absoluteFill}>
          <Svg width={width} height={WEEKS.height}>
            <Line x1={GUTTER} x2={width} y1={goalTop} y2={goalTop} stroke={colors.muted} strokeWidth={1.5} strokeDasharray="6 4" />
          </Svg>
          <Text maxFontSizeMultiplier={1.1} style={[styles.axis, styles.goal, { top: Math.max(0, goalTop - 9), color: colors.muted }]}>Meta {goal}</Text>
        </View>}
      </View>
      <View style={styles.legend}>
        {legend.map(([id, { name, plate }]) => (
          <View key={id} style={styles.key}>
            <View style={[styles.swatch, { backgroundColor: plate.bg }]} />
            <Text style={ui.caption}>{name}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

export function weekRange(monday) {
  return `Del ${shortDate(monday)} al ${shortDate(addDays(monday, 6))}`;
}

// `rows` are [label, amount] pairs.
export function Bars({ rows }) {
  const { colors, ui } = useUI();
  const most = Math.max(1, ...rows.map(([, amount]) => amount));
  return (
    <View style={styles.bars}>
      {rows.map(([label, amount]) => (
        <View key={label} accessible accessibilityLabel={`${label}, ${amount}`} style={styles.bar}>
          <Text style={[amount ? ui.label : ui.caption, styles.name]}>{label}</Text>
          <View style={styles.track}>
            <View style={[styles.fill, { width: `${amount / most * 100}%`, backgroundColor: colors.text }]} />
          </View>
          <Text style={[amount ? ui.label : ui.caption, styles.amount]}>{amount}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  axis: { fontFamily: fonts.body, fontSize: 13, lineHeight: 18, fontVariant: ['tabular-nums'] },
  line: { height: LINE.height },
  tick: { position: 'absolute', left: 0, width: GUTTER - 8, textAlign: 'right' },
  dates: { position: 'absolute', left: GUTTER, right: 0, bottom: 0, flexDirection: 'row', justifyContent: 'space-between' },
  weeks: { gap: 12 },
  columns: { flexDirection: 'row', marginLeft: GUTTER },
  column: { flex: 1, alignItems: 'center' },
  pile: { alignSelf: 'stretch', marginHorizontal: 1, borderRadius: 6, flexDirection: 'column-reverse', alignItems: 'center', gap: WEEKS.gap },
  plate: { width: 24, borderRadius: 4 },
  base: { height: 1, alignSelf: 'stretch' },
  week: { width: 60, textAlign: 'center', marginTop: 6 },
  goal: { position: 'absolute', left: 0 },
  legend: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 16, rowGap: 4 },
  key: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  swatch: { width: 14, height: 14, borderRadius: 4 },
  bars: { gap: 8 },
  bar: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  name: { width: 116 },
  track: { flex: 1 },
  fill: { height: 12, borderTopRightRadius: 4, borderBottomRightRadius: 4 },
  amount: { width: 28, textAlign: 'right' },
});
