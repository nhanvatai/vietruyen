import { useState, useEffect, useCallback } from 'react';

const useSpeechSynthesis = () => {
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoice, setSelectedVoice] = useState<SpeechSynthesisVoice | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speechSynthesis, setSpeechSynthesis] = useState<SpeechSynthesis | null>(null);
  const [rate, setRate] = useState(1);
  const [pitch, setPitch] = useState(1);


  useEffect(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      setSpeechSynthesis(window.speechSynthesis);
    }
  }, []);

  const populateVoiceList = useCallback(() => {
    if (speechSynthesis) {
      const availableVoices = speechSynthesis.getVoices();
      setVoices(availableVoices);
      if (availableVoices.length > 0 && !selectedVoice) {
        let preferredVoice: SpeechSynthesisVoice | undefined;

        // 1. Prioritize Vietnamese voices
        const vietnameseVoices = availableVoices.filter(voice => voice.lang.includes('vi-VN'));
        if (vietnameseVoices.length > 0) {
            // 1a. Look for a default Vietnamese voice
            preferredVoice = vietnameseVoices.find(v => v.default);
            // 1b. If no default, look for a high-quality indicator (e.g., 'Google')
            if (!preferredVoice) {
                preferredVoice = vietnameseVoices.find(v => v.name.toLowerCase().includes('google'));
            }
            // 1c. If still none, take the first Vietnamese voice
            if (!preferredVoice) {
                preferredVoice = vietnameseVoices[0];
            }
        }

        // 2. Fallback to a quality English voice if no Vietnamese voice was found
        if (!preferredVoice) {
            preferredVoice = 
                availableVoices.find(voice => voice.name === 'Google US English') ||
                availableVoices.find(voice => voice.lang.includes('en-US') && voice.localService);
        }
        
        // 3. Final fallback to the very first available voice
        if (!preferredVoice) {
            preferredVoice = availableVoices[0];
        }

        setSelectedVoice(preferredVoice || null);
      }
    }
  }, [speechSynthesis, selectedVoice]);

  useEffect(() => {
    if (speechSynthesis) {
      populateVoiceList();
      speechSynthesis.onvoiceschanged = populateVoiceList;

      return () => {
        speechSynthesis.onvoiceschanged = null;
      };
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [speechSynthesis]);
  
  const speak = (text: string) => {
    if (speechSynthesis && !isSpeaking && text) {
      speechSynthesis.cancel(); // Clear any previous utterances
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.voice = selectedVoice;
      utterance.rate = rate;
      utterance.pitch = pitch;
      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);
      speechSynthesis.speak(utterance);
    }
  };

  const cancel = () => {
    if (speechSynthesis) {
      speechSynthesis.cancel();
      setIsSpeaking(false);
    }
  };

  return {
    voices,
    selectedVoice,
    setSelectedVoice,
    isSpeaking,
    speak,
    cancel,
    rate,
    setRate,
    pitch,
    setPitch,
  };
};

export default useSpeechSynthesis;