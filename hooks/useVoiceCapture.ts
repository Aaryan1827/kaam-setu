'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { tCopy } from '@/data/i18n';
import { TRADE_IDS } from '@/data/trades';
import type { Language, Trade } from '@/types';

export type VoiceState = 'idle' | 'listening' | 'processing' | 'done' | 'error';

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  0: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionErrorEventLike {
  error: string;
}

interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export const SPEECH_LANG_MAP: Record<Language, string> = {
  en: 'en-IN',
  hi: 'hi-IN',
  mr: 'mr-IN',
};

export interface ExtractedProfile {
  name?: string;
  nameLocal?: string;
  trade?: Trade;
  city?: string;
  experienceYears?: number;
  skills?: string[];
}

export function useVoiceCapture(
  language: Language,
  onExtracted: (data: ExtractedProfile) => void
) {
  const copy = tCopy(language);
  const [voiceState, setVoiceState] = useState<VoiceState>('idle');
  const [transcript, setTranscript] = useState('');
  const speechSupported = useSyncExternalStore(
    () => () => {},
    () => {
      const win = window as unknown as {
        SpeechRecognition?: unknown;
        webkitSpeechRecognition?: unknown;
      };
      return Boolean(win.SpeechRecognition || win.webkitSpeechRecognition);
    },
    () => true
  );
  const [micDenied, setMicDenied] = useState(false);
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const [showTextFallback, setShowTextFallback] = useState(false);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();
    };
  }, []);

  const parseTranscript = async (textToParse: string) => {
    const clean = textToParse.trim();
    if (!clean) return;
    setVoiceState('processing');
    setVoiceError(null);

    try {
      const res = await fetch('/api/parse-profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ transcript: clean, language }),
      });
      const data = await res.json();
      if (!res.ok) {
        setVoiceState('error');
        setVoiceError(data?.error || copy.onboard.micError);
        setShowTextFallback(true);
        return;
      }

      onExtracted({
        name: typeof data.name === 'string' ? data.name : undefined,
        nameLocal: typeof data.nameLocal === 'string' ? data.nameLocal : undefined,
        trade:
          typeof data.trade === 'string' && TRADE_IDS.some((id) => id === data.trade)
            ? (data.trade as Trade)
            : undefined,
        city: typeof data.city === 'string' ? data.city : undefined,
        experienceYears:
          typeof data.experienceYears === 'number' ? data.experienceYears : undefined,
        skills: Array.isArray(data.skills) ? data.skills : undefined,
      });

      setVoiceState('done');
    } catch {
      setVoiceState('error');
      setVoiceError(copy.onboard.micError);
      setShowTextFallback(true);
    }
  };

  const handleMicToggle = () => {
    if (voiceState === 'listening') {
      recognitionRef.current?.stop();
      setVoiceState('idle');
      if (transcript.trim()) {
        void parseTranscript(transcript);
      }
      return;
    }

    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SpeechRec) {
      setShowTextFallback(true);
      return;
    }

    setVoiceError(null);
    const recognition = new SpeechRec();
    recognition.lang = SPEECH_LANG_MAP[language];
    recognition.continuous = true;
    recognition.interimResults = true;

    let finalTranscript = '';

    recognition.onresult = (event) => {
      let interim = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        if (result.isFinal) {
          finalTranscript += result[0].transcript + ' ';
        } else {
          interim += result[0].transcript;
        }
      }
      setTranscript((finalTranscript + interim).trim());
    };

    recognition.onerror = (event) => {
      if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
        setMicDenied(true);
        setShowTextFallback(true);
        setVoiceError(copy.onboard.micDenied);
      } else {
        setVoiceError(copy.onboard.micError);
      }
      setVoiceState('error');
    };

    recognition.onend = () => {
      setVoiceState((prev) => (prev === 'listening' ? 'idle' : prev));
    };

    recognitionRef.current = recognition;
    setTranscript('');
    setVoiceState('listening');
    recognition.start();
  };

  return {
    voiceState,
    transcript,
    setTranscript,
    speechSupported,
    micDenied,
    voiceError,
    showTypedInput: !speechSupported || micDenied || showTextFallback,
    setShowTextFallback,
    parseTranscript,
    handleMicToggle,
  };
}
