'use client';

import React, { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import {
  AlertCircle,
  Loader2,
  Mic,
  MicOff,
  Sparkles,
  Square,
} from 'lucide-react';
import { tCopy } from '@/data/i18n';
import { TRADES } from '@/data/trades';
import type { Language, Trade } from '@/types';
import { Card } from '@/components/ui/Card';
import { PrimaryButton } from '@/components/ui/Button';

type VoiceState = 'idle' | 'listening' | 'processing' | 'done' | 'error';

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

const SPEECH_LANG_MAP: Record<Language, string> = {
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

export function VoiceCaptureCard({
  language,
  showConfirmForm,
  onShowManual,
  onExtracted,
}: {
  language: Language;
  showConfirmForm: boolean;
  onShowManual: () => void;
  onExtracted: (data: ExtractedProfile) => void;
}) {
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
          typeof data.trade === 'string' && TRADES.some((t) => t.id === data.trade)
            ? (data.trade as Trade)
            : undefined,
        city: typeof data.city === 'string' ? data.city : undefined,
        experienceYears:
          typeof data.experienceYears === 'number'
            ? data.experienceYears
            : undefined,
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

  const showTypedInput = !speechSupported || micDenied || showTextFallback;

  return (
    <Card className="overflow-hidden border-slate-200 p-6 sm:p-8">
      <div className="text-center">
        <p className="text-base font-bold text-slate-900">
          {copy.onboard.voicePrompt}
        </p>

        {/* Large Mic Button */}
        <div className="relative mx-auto my-6 flex h-28 w-28 items-center justify-center">
          {voiceState === 'listening' && (
            <span className="absolute inset-0 animate-ping rounded-full bg-sky-400/40" />
          )}
          <button
            type="button"
            disabled={!speechSupported || voiceState === 'processing'}
            onClick={handleMicToggle}
            aria-label={
              voiceState === 'listening'
                ? copy.onboard.micListening
                : copy.onboard.micIdle
            }
            className={`relative flex h-24 w-24 items-center justify-center rounded-full text-white shadow-lg transition-all cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 ${
              voiceState === 'listening'
                ? 'bg-red-500 shadow-red-500/35'
                : voiceState === 'done'
                  ? 'bg-[#16A34A] shadow-green-500/35'
                  : 'bg-gradient-to-r from-[#2563EB] to-[#38BDF8] shadow-blue-500/35 hover:scale-105'
            }`}
          >
            {voiceState === 'processing' ? (
              <Loader2 className="h-9 w-9 animate-spin" />
            ) : voiceState === 'listening' ? (
              <Square className="h-8 w-8 fill-white" />
            ) : !speechSupported || micDenied ? (
              <MicOff className="h-9 w-9" />
            ) : (
              <Mic className="h-9 w-9" />
            )}
          </button>
        </div>

        {/* Voice State Label */}
        <p className="text-sm font-semibold text-slate-700">
          {voiceState === 'listening'
            ? copy.onboard.micListening
            : voiceState === 'processing'
              ? copy.onboard.micProcessing
              : voiceState === 'done'
                ? copy.onboard.micDone
                : !speechSupported
                  ? copy.onboard.micUnsupported
                  : micDenied
                    ? copy.onboard.micDenied
                    : copy.onboard.micIdle}
        </p>

        {voiceError && (
          <div className="mt-3 inline-flex items-center gap-2 rounded-2xl bg-red-50 px-4 py-2 text-xs font-medium text-red-700">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{voiceError}</span>
          </div>
        )}

        {/* Live Transcript Preview */}
        {transcript && (
          <div className="mt-4 rounded-2xl border border-sky-200 bg-sky-50/70 p-4 text-left text-sm text-slate-800">
            <p className="text-xs font-semibold text-blue-700 uppercase">
              Transcript ({SPEECH_LANG_MAP[language]})
            </p>
            <p className="mt-1">{transcript}</p>
          </div>
        )}

        {/* Example Sentences */}
        <div className="mt-5 rounded-2xl border border-slate-200 bg-slate-50/80 p-4 text-left">
          <p className="text-xs font-bold tracking-wide text-slate-500 uppercase">
            {copy.onboard.examplesLabel}
          </p>
          <ul className="mt-2 space-y-1.5 text-sm text-slate-600">
            <li>{copy.onboard.example1}</li>
            <li>{copy.onboard.example2}</li>
          </ul>
        </div>

        {/* Typed-text fallback + Manual link */}
        <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
          {!showTypedInput && (
            <button
              type="button"
              onClick={() => setShowTextFallback(true)}
              className="text-xs font-semibold text-blue-600 hover:underline cursor-pointer"
            >
              {copy.onboard.typeFallbackLabel}
            </button>
          )}
          {!showConfirmForm && (
            <button
              type="button"
              onClick={onShowManual}
              className="text-xs font-semibold text-slate-500 hover:text-slate-800 hover:underline cursor-pointer"
            >
              {copy.onboard.manualLink}
            </button>
          )}
        </div>
      </div>

      {showTypedInput && (
        <div className="mt-5 space-y-3 border-t border-slate-100 pt-5">
          <label
            htmlFor="voice-fallback-input"
            className="block text-sm font-semibold text-slate-800"
          >
            {copy.onboard.typeFallbackLabel}
          </label>
          <textarea
            id="voice-fallback-input"
            rows={3}
            maxLength={1000}
            value={transcript}
            onChange={(e) => setTranscript(e.target.value)}
            placeholder={copy.onboard.typeFallbackPlaceholder}
            className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-base outline-none focus:border-blue-500"
          />
          <PrimaryButton
            type="button"
            disabled={!transcript.trim() || voiceState === 'processing'}
            onClick={() => void parseTranscript(transcript)}
          >
            <Sparkles className="h-4 w-4" />
            {copy.onboard.extractBtn}
          </PrimaryButton>
        </div>
      )}
    </Card>
  );
}
