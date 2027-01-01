import { AndroidHaptics, performAndroidHapticsAsync } from 'expo-haptics';

// Older Android versions lack some effects, and a missing vibration is not worth an error.
const play = type => { performAndroidHapticsAsync(type).catch(() => {}); };

export const tick = () => play(AndroidHaptics.Clock_Tick);
export const confirm = () => play(AndroidHaptics.Confirm);
