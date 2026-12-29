import { useCallback, useEffect } from 'react';
import { useApp } from '../context/AppContext';

const synth = () => (typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : null);

/** Reads questions aloud when the user has read-aloud on, and falls silent when the screen goes away. */
export const useSpeech = () => {
  const { state } = useApp();
  const hush = useCallback(() => synth()?.cancel(), []);
  const speak = useCallback(
    (text: string) => {
      const s = synth();
      if (!s || !state.voiceEnabled) return;
      s.cancel();
      s.speak(new SpeechSynthesisUtterance(text.replace(/`/g, '')));
    },
    [state.voiceEnabled],
  );
  useEffect(() => hush, [hush]);
  return { speak, hush, enabled: state.voiceEnabled };
};
