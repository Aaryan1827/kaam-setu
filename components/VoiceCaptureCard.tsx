'use client';

import React from 'react';
import { AlertCircle, Loader2, Mic, MicOff, Sparkles, Square } from 'lucide-react';
import { tCopy } from '@/data/i18n';
import type { Language } from '@/types';
import { Card } from '@/components/ui/Card';
import { PrimaryButton } from '@/components/ui/Button';
import {
  SPEECH_LANG_MAP,
  useVoiceCapture,
  type ExtractedProfile,
} from '@/hooks/useVoiceCapture';

export type { ExtractedProfile };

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
  const {
    voiceState,
    transcript,
    setTranscript,
    speechSupported,
    micDenied,
    voiceError,
    showTypedInput,
    setShowTextFallback,
    parseTranscript,
    handleMicToggle,
  } = useVoiceCapture(language, onExtracted);

  return (
    <Card className="overflow-hidden border-slate-200 p-6 sm:p-8">
      <div className="text-center">
        <p className="text-base font-bold text-slate-900">{copy.onboard.voicePrompt}</p>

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

        {transcript && (
          <div className="mt-4 rounded-2xl border border-sky-200 bg-sky-50/70 p-4 text-left text-sm text-slate-800">
            <p className="text-xs font-semibold text-blue-700 uppercase">
              Transcript ({SPEECH_LANG_MAP[language]})
            </p>
            <p className="mt-1">{transcript}</p>
          </div>
        )}

        <div className="mt-5 rounded-2xl border border-slate-200 bg-slate-50/80 p-4 text-left">
          <p className="text-xs font-bold tracking-wide text-slate-500 uppercase">
            {copy.onboard.examplesLabel}
          </p>
          <ul className="mt-2 space-y-1.5 text-sm text-slate-600">
            <li>{copy.onboard.example1}</li>
            <li>{copy.onboard.example2}</li>
          </ul>
        </div>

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
