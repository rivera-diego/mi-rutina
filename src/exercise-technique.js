import { Image } from 'expo-image';
import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, StyleSheet, Text, View } from 'react-native';
import { exerciseMedia, exercises } from './catalog';
import { Button, useUI } from './ui';

export function ExerciseTechnique({ id, inline = false }) {
  const { colors, ui } = useUI();
  const exercise = exercises[id];
  const media = exerciseMedia[id];
  const image = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [expanded, setExpanded] = useState(!inline);

  useEffect(() => {
    if (!media.motion) return;
    let active = true;
    AccessibilityInfo.isReduceMotionEnabled().then(reduced => {
      if (active) setPlaying(!reduced);
    });
    const listener = AccessibilityInfo.addEventListener('reduceMotionChanged', reduced => {
      if (reduced) setPlaying(false);
    });
    return () => {
      active = false;
      listener.remove();
    };
  }, [media.motion]);

  useEffect(() => {
    if (!media.motion) return;
    if (playing) image.current?.startAnimating();
    else image.current?.stopAnimating();
  }, [media.motion, playing]);

  const summary = exercise.tip ?? exercise.steps?.[0] ?? exercise.description;
  return (
    <View style={ui.card}>
      <Text style={ui.h2}>Técnica</Text>
      <View style={styles.stage}>
        <Image ref={image} accessibilityLabel={`Demostración de ${exercise.name}`}
          source={media.motion ?? media.still} autoplay={playing} contentFit="contain" style={styles.media} />
      </View>
      {media.motion && <View style={styles.actions}>
        <Button title={playing ? 'Pausar' : 'Reproducir'}
          icon={playing ? 'pause' : 'play'} onPress={() => setPlaying(value => !value)} />
        <Text style={ui.caption}>© Gym visual</Text>
      </View>}
      {summary && <Text style={ui.caption}>{summary}</Text>}
      {inline && exercise.steps && <Button title={expanded ? 'Ocultar pasos' : 'Ver pasos'}
        icon={expanded ? 'chevron-up' : 'chevron-down'} onPress={() => setExpanded(value => !value)} />}
      {expanded && exercise.steps?.map((step, i) => <Text key={step} style={ui.body}>{i + 1}. {step}</Text>)}
      {exercise.warning && <View style={[styles.warning, { backgroundColor: colors.warning, borderColor: colors.border }]}><Text style={ui.caption}>{exercise.warning}</Text></View>}
    </View>
  );
}

const styles = StyleSheet.create({
  stage: { width: '100%', maxWidth: 460, aspectRatio: 1.12, alignSelf: 'center', borderRadius: 12, backgroundColor: '#fff', overflow: 'hidden' },
  media: { width: '100%', height: '100%' },
  actions: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  warning: { borderRadius: 10, borderWidth: 1, padding: 10 },
});
