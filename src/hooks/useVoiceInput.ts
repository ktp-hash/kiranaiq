'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { Locale } from '@/types/kiranaiq';

interface SpeechRecognitionAlternative {
  transcript: string;
  confidence: number;
}

interface SpeechRecognitionResult {
  0: SpeechRecognitionAlternative;
  isFinal: boolean;
  length: number;
}

interface SpeechRecognitionEventLike {
  results: {
    [index: number]: SpeechRecognitionResult;
    length: number;
  };
}

interface SpeechRecognitionErrorEventLike {
  error: string;
}

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  continuous: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionInstance;

interface WindowWithSpeech extends Window {
  SpeechRecognition?: SpeechRecognitionConstructor;
  webkitSpeechRecognition?: SpeechRecognitionConstructor;
}

function mapLocaleToBcp47(locale: Locale): string {
  if (locale === 'hi') return 'hi-IN';
  if (locale === 'kn') return 'kn-IN';
  return 'en-IN';
}

export function speakConfirmation(text: string, locale: Locale): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = mapLocaleToBcp47(locale);
    utterance.rate = 1;
    window.speechSynthesis.speak(utterance);
  } catch {
    // Graceful no-op on browsers without speech synthesis
  }
}

export function useVoiceInput(
  locale: Locale,
  onFinalTranscript?: (text: string) => void
) {
  const [isSupported, setIsSupported] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [error, setError] = useState<string | null>(null);

  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const onFinalRef = useRef(onFinalTranscript);
  onFinalRef.current = onFinalTranscript;

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const w = window as WindowWithSpeech;
    setIsSupported(Boolean(w.SpeechRecognition || w.webkitSpeechRecognition));
    return () => {
      recognitionRef.current?.stop();
    };
  }, []);

  const stopListening = useCallback(() => {
    recognitionRef.current?.stop();
    setIsListening(false);
  }, []);

  const startListening = useCallback(() => {
    if (typeof window === 'undefined') return;
    const w = window as WindowWithSpeech;
    const RecognitionCtor = w.SpeechRecognition || w.webkitSpeechRecognition;

    if (!RecognitionCtor) {
      setError('Voice mic is unavailable in this browser. Type a phrase like "aj 200 rs ka maaza gaya".');
      return;
    }

    setError(null);
    setTranscript('');

    try {
      const recognition = new RecognitionCtor();
      recognition.lang = mapLocaleToBcp47(locale);
      recognition.interimResults = true;
      recognition.maxAlternatives = 1;
      recognition.continuous = false;

      recognition.onresult = (event) => {
        const lastIdx = event.results.length - 1;
        if (lastIdx < 0) return;
        const result = event.results[lastIdx];
        const spoken = result[0]?.transcript?.trim() ?? '';
        setTranscript(spoken);
        if (result.isFinal && spoken) {
          onFinalRef.current?.(spoken);
        }
      };

      recognition.onerror = (ev) => {
        setError(ev.error === 'not-allowed' ? 'Microphone permission denied' : 'Voice capture interrupted');
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
      setIsListening(true);
      recognition.start();
    } catch {
      setIsListening(false);
      setError('Unable to start microphone');
    }
  }, [locale]);

  return {
    isSupported,
    isListening,
    transcript,
    error,
    startListening,
    stopListening,
  };
}
