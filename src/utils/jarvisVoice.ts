/**
 * J.A.R.V.I.S. Voice Engine
 * Handles Speech Recognition (STT) and customizable Speech Synthesis (TTS)
 */

export interface JarvisVoiceConfig {
  voiceURI?: string;
  lang: string;
  pitch: number;
  rate: number;
  volume: number;
  autoSpeak: boolean;
  soundSfx: boolean;
}

export const defaultVoiceConfig: JarvisVoiceConfig = {
  lang: 'pt-BR',
  pitch: 0.95,
  rate: 1.05,
  volume: 1.0,
  autoSpeak: true,
  soundSfx: true,
};

let currentUtterance: SpeechSynthesisUtterance | null = null;

export function getAvailableVoices(): SpeechSynthesisVoice[] {
  if (typeof window === 'undefined' || !window.speechSynthesis) return [];
  return window.speechSynthesis.getVoices();
}

/**
 * Speaks text using the browser SpeechSynthesis API with J.A.R.V.I.S. cadence.
 */
export function speakJarvis(
  text: string,
  config: JarvisVoiceConfig = defaultVoiceConfig,
  onStart?: () => void,
  onEnd?: () => void,
) {
  if (typeof window === 'undefined' || !window.speechSynthesis) return;

  // Clean text of markdown, asterisks, brackets for natural speech
  const cleanText = text
    .replace(/\*+/g, '')
    .replace(/#+/g, '')
    .replace(/\[.*?\]/g, '')
    .replace(/`{1,3}[\s\S]*?`{1,3}/g, '')
    .replace(/(?:https?|ftp):\/\/[\n\S]+/g, 'link web')
    .slice(0, 500); // Keep reasonable for audio pacing

  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(cleanText);
  utterance.pitch = config.pitch;
  utterance.rate = config.rate;
  utterance.volume = config.volume;
  utterance.lang = config.lang;

  const voices = window.speechSynthesis.getVoices();
  if (config.voiceURI) {
    const selected = voices.find((v) => v.voiceURI === config.voiceURI);
    if (selected) utterance.voice = selected;
  } else {
    // Prefer Jarvis-like voices (deep polite male or sophisticated assistant)
    const preferredVoice =
      voices.find((v) => v.lang.startsWith(config.lang.slice(0, 2)) && (v.name.includes('Male') || v.name.includes('David') || v.name.includes('Daniel') || v.name.includes('Google português'))) ||
      voices.find((v) => v.lang.startsWith(config.lang.slice(0, 2))) ||
      voices[0];
    if (preferredVoice) utterance.voice = preferredVoice;
  }

  utterance.onstart = () => {
    if (onStart) onStart();
  };

  utterance.onend = () => {
    currentUtterance = null;
    if (onEnd) onEnd();
  };

  utterance.onerror = () => {
    currentUtterance = null;
    if (onEnd) onEnd();
  };

  currentUtterance = utterance;
  window.speechSynthesis.speak(utterance);
}

export function stopSpeaking() {
  if (typeof window !== 'undefined' && window.speechSynthesis) {
    window.speechSynthesis.cancel();
  }
}
