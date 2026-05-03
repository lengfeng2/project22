import { UserSettings } from '@/types';

let speechSynthesis: SpeechSynthesis | null = null;
let currentUtterance: SpeechSynthesisUtterance | null = null;
let loopInterval: ReturnType<typeof setInterval> | null = null;

const getSpeechSynthesis = (): SpeechSynthesis | null => {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    return window.speechSynthesis;
  }
  return null;
};

export const speak = (
  text: string,
  options: {
    lang?: 'uk' | 'us';
    rate?: number;
    pitch?: number;
  } = {}
): void => {
  const synth = getSpeechSynthesis();
  if (!synth) return;

  synth.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = options.lang === 'uk' ? 'en-GB' : 'en-US';
  utterance.rate = options.rate || 0.9;
  utterance.pitch = options.pitch || 1;

  const voices = synth.getVoices();
  const targetVoice = voices.find(
    (voice) =>
      voice.lang === (options.lang === 'uk' ? 'en-GB' : 'en-US') ||
      voice.lang.startsWith(options.lang === 'uk' ? 'en-GB' : 'en')
  );
  if (targetVoice) {
    utterance.voice = targetVoice;
  }

  currentUtterance = utterance;
  synth.speak(utterance);
};

export const speakWord = (
  word: string,
  settings: UserSettings
): void => {
  speak(word, {
    lang: settings.pronounceType,
  });
};

export const startLoopSpeak = (
  word: string,
  settings: UserSettings,
  interval: number = 2000
): void => {
  stopLoopSpeak();

  speakWord(word, settings);
  loopInterval = setInterval(() => {
    speakWord(word, settings);
  }, interval);
};

export const stopLoopSpeak = (): void => {
  if (loopInterval) {
    clearInterval(loopInterval);
    loopInterval = null;
  }
  const synth = getSpeechSynthesis();
  if (synth) {
    synth.cancel();
  }
};

export const isSpeaking = (): boolean => {
  const synth = getSpeechSynthesis();
  return synth ? synth.speaking : false;
};

export const pauseSpeak = (): void => {
  const synth = getSpeechSynthesis();
  if (synth) {
    synth.pause();
  }
};

export const resumeSpeak = (): void => {
  const synth = getSpeechSynthesis();
  if (synth) {
    synth.resume();
  }
};
