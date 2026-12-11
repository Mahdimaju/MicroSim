"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export const MAX_VOICE_SECONDS = 90;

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

interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((ev: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

export function formatClock(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function useVoiceRecorder(onAutoStop?: (blob: Blob | null, transcript: string, duration: number) => void) {
  const [isRecording, setIsRecording] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [levels, setLevels] = useState<number[]>(() => Array(12).fill(8));
  const [liveTranscript, setLiveTranscript] = useState("");
  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null);
  const [micError, setMicError] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const rafRef = useRef<number | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const transcriptRef = useRef("");
  const elapsedRef = useRef(0);
  const autoStopCallbackRef = useRef(onAutoStop);

  useEffect(() => {
    autoStopCallbackRef.current = onAutoStop;
  }, [onAutoStop]);

  const cleanupMedia = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (timerRef.current !== null) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore stop errors when already stopped
      }
      recognitionRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => undefined);
      audioCtxRef.current = null;
    }
    setLevels(Array(12).fill(8));
  }, []);

  useEffect(() => cleanupMedia, [cleanupMedia]);

  const stopRecording = useCallback(() => {
    const recorder = mediaRecorderRef.current;
    if (recorder && recorder.state !== "inactive") {
      recorder.stop();
    } else {
      cleanupMedia();
      setIsRecording(false);
    }
  }, [cleanupMedia]);

  const startRecording = useCallback(async (): Promise<boolean> => {
    setMicError(null);
    setRecordedBlob(null);
    setLiveTranscript("");
    transcriptRef.current = "";
    elapsedRef.current = 0;
    setElapsedSeconds(0);

    if (
      typeof window === "undefined" ||
      !navigator.mediaDevices?.getUserMedia ||
      typeof MediaRecorder === "undefined"
    ) {
      setMicError(
        "Browser ini belum mendukung rekaman mikrofon langsung. Kamu bisa langsung menjawab lewat mode teks."
      );
      return false;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const preferredType = MediaRecorder.isTypeSupported("audio/webm")
        ? "audio/webm"
        : MediaRecorder.isTypeSupported("audio/mp4")
        ? "audio/mp4"
        : "";

      const recorder = preferredType
        ? new MediaRecorder(stream, { mimeType: preferredType })
        : new MediaRecorder(stream);

      chunksRef.current = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };
      recorder.onstop = () => {
        const blob =
          chunksRef.current.length > 0
            ? new Blob(chunksRef.current, {
                type: recorder.mimeType || "audio/webm",
              })
            : null;
        setRecordedBlob(blob);
        setIsRecording(false);
        cleanupMedia();
        autoStopCallbackRef.current?.(blob, transcriptRef.current.trim(), elapsedRef.current);
      };

      mediaRecorderRef.current = recorder;
      recorder.start(250);
      setIsRecording(true);

      // Web Audio API VU-meter waveform bars
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (AudioCtx) {
        const ctx = new AudioCtx();
        audioCtxRef.current = ctx;
        const source = ctx.createMediaStreamSource(stream);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 64;
        source.connect(analyser);
        const data = new Uint8Array(analyser.frequencyBinCount);

        const tick = () => {
          analyser.getByteFrequencyData(data);
          const bars: number[] = [];
          for (let i = 0; i < 12; i += 1) {
            const sample = data[i * 2] ?? 0;
            bars.push(Math.max(10, Math.min(100, Math.round((sample / 255) * 100))));
          }
          setLevels(bars);
          rafRef.current = requestAnimationFrame(tick);
        };
        rafRef.current = requestAnimationFrame(tick);
      }

      // Optional browser SpeechRecognition for instant Indonesian transcript preview
      const SpeechCtor =
        (window as unknown as { SpeechRecognition?: SpeechRecognitionCtor }).SpeechRecognition ||
        (window as unknown as { webkitSpeechRecognition?: SpeechRecognitionCtor })
          .webkitSpeechRecognition;

      if (SpeechCtor) {
        try {
          const recognition = new SpeechCtor();
          recognition.lang = "id-ID";
          recognition.continuous = true;
          recognition.interimResults = true;
          recognition.onresult = (event) => {
            let full = "";
            for (let i = 0; i < event.results.length; i += 1) {
              full += `${event.results[i][0].transcript} `;
            }
            transcriptRef.current = full.trim();
            setLiveTranscript(full.trim());
          };
          recognition.onerror = () => {
            // Audio blob still uploads even when browser speech recognition is unavailable
          };
          recognition.start();
          recognitionRef.current = recognition;
        } catch {
          // ignore if speech API refuses to start
        }
      }

      timerRef.current = setInterval(() => {
        elapsedRef.current += 1;
        setElapsedSeconds(elapsedRef.current);
        if (elapsedRef.current >= MAX_VOICE_SECONDS) {
          stopRecording();
        }
      }, 1000);

      return true;
    } catch {
      setMicError(
        "Izin mikrofon ditolak atau perangkat tidak ditemukan. Sesi dialihkan ke mode teks agar kamu tetap bisa berlatih."
      );
      cleanupMedia();
      return false;
    }
  }, [cleanupMedia, stopRecording]);

  const resetVoice = useCallback(() => {
    setRecordedBlob(null);
    setLiveTranscript("");
    transcriptRef.current = "";
    setElapsedSeconds(0);
    elapsedRef.current = 0;
    setMicError(null);
  }, []);

  return {
    isRecording,
    elapsedSeconds,
    levels,
    liveTranscript,
    setLiveTranscript,
    recordedBlob,
    micError,
    startRecording,
    stopRecording,
    resetVoice,
  };
}
