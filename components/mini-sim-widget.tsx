"use client";

import Link from "next/link";
import { useState } from "react";
import type { AiEvaluation } from "@/lib/types";
import { HintIcon, KeyboardIcon, MicIcon, StopIcon } from "./icons";
import { formatClock, MAX_VOICE_SECONDS, useVoiceRecorder } from "./use-voice-recorder";

interface MiniSimProps {
  moduleSlug: string;
  interviewerRole: string;
  interviewerInitials: string;
  question: string;
  starHint: string;
}

function scoreTone(score: number): string {
  if (score >= 80) return "bg-[#f0fdf4] text-[#166534] border-[#166534]";
  if (score >= 60) return "bg-[#fffbeb] text-[#92400e] border-[#92400e]";
  return "bg-[#fef2f2] text-[#b91c1c] border-[#b91c1c]";
}

export function MiniSimWidget({
  moduleSlug,
  interviewerRole,
  interviewerInitials,
  question,
  starHint,
}: MiniSimProps) {
  const [mode, setMode] = useState<"TEXT" | "VOICE">("TEXT");
  const [answerText, setAnswerText] = useState("");
  const [showHint, setShowHint] = useState(false);
  const [status, setStatus] = useState<"idle" | "submitting" | "done" | "error">("idle");
  const [loadingStep, setLoadingStep] = useState("Memulai sesi mini...");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [evaluation, setEvaluation] = useState<AiEvaluation | null>(null);

  const voice = useVoiceRecorder();

  async function handleStartMic() {
    setErrorMsg(null);
    const started = await voice.startRecording();
    if (!started) {
      setMode("TEXT");
    }
  }

  async function submitMiniAnswer(overrideBlob?: Blob | null) {
    setErrorMsg(null);
    const activeBlob = overrideBlob ?? voice.recordedBlob;
    const textPayload =
      mode === "VOICE" ? voice.liveTranscript.trim() || answerText.trim() : answerText.trim();

    if (mode === "TEXT" && textPayload.length < 8) {
      setErrorMsg("Tulis minimal 8 karakter agar rubrik dapat menilai struktur jawabanmu.");
      return;
    }
    if (mode === "VOICE" && !activeBlob && textPayload.length < 8) {
      setErrorMsg("Rekam suaramu dulu atau beralih ke mode teks untuk mencoba.");
      return;
    }

    setStatus("submitting");
    setLoadingStep("Menyiapkan giliran simulasi...");

    try {
      const startRes = await fetch("/api/sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug: moduleSlug,
          difficulty: "Pemula",
          total_turns: 1,
        }),
      });
      const startData = await startRes.json();
      if (!startRes.ok) {
        throw new Error(startData.error || "Gagal memulai sesi mini.");
      }

      setLoadingStep(
        mode === "VOICE"
          ? "Mengirim audio sementara dan menilai rubrik STAR..."
          : "Menganalisis relevansi, struktur STAR, dan kata pengisi..."
      );

      let turnRes: Response;
      if (mode === "VOICE" && activeBlob) {
        const fd = new FormData();
        fd.append("input_mode", "VOICE");
        fd.append("audio", activeBlob, "mini-sim.webm");
        fd.append("transcript", textPayload);
        fd.append("duration_seconds", String(voice.elapsedSeconds));
        turnRes = await fetch(`/api/sessions/${startData.session.id}/turn`, {
          method: "POST",
          body: fd,
        });
      } else {
        turnRes = await fetch(`/api/sessions/${startData.session.id}/turn`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            input_mode: "TEXT",
            text: textPayload,
          }),
        });
      }

      const turnData = await turnRes.json();
      if (!turnRes.ok) {
        throw new Error(turnData.error || "Gagal mengevaluasi jawaban.");
      }

      await fetch(`/api/sessions/${startData.session.id}/complete`, {
        method: "POST",
      });

      setEvaluation(turnData.evaluation);
      setStatus("done");
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Terjadi gangguan saat menilai jawaban. Coba kirim ulang."
      );
      setStatus("error");
    }
  }

  function handleReset() {
    setEvaluation(null);
    setAnswerText("");
    setErrorMsg(null);
    setStatus("idle");
    voice.resetVoice();
  }

  return (
    <section
      aria-label="Simulasi mini wawancara tanpa login"
      className="studio-panel-lifted overflow-hidden"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 sm:px-5 py-3 bg-surface-tint border-b-[1.5px] border-ink">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex items-center justify-center w-8 h-8 rounded-[6px] border-[1.5px] border-ink bg-surface font-numeric text-xs font-bold text-ink">
            {interviewerInitials}
          </span>
          <div>
            <p className="text-sm font-bold text-ink leading-tight">
              {interviewerRole}
            </p>
            <p className="text-xs text-ink-muted">
              Coba 1 giliran langsung, tanpa daftar
            </p>
          </div>
        </div>

        <div
          role="group"
          aria-label="Pilih mode jawaban simulasi mini"
          className="inline-flex rounded-[6px] border-[1.5px] border-ink bg-surface p-0.5"
        >
          <button
            type="button"
            onClick={() => {
              if (voice.isRecording) voice.stopRecording();
              setMode("TEXT");
            }}
            aria-pressed={mode === "TEXT"}
            className={`min-h-[38px] px-3 inline-flex items-center gap-1.5 rounded-[4px] text-xs font-semibold transition-colors ${
              mode === "TEXT"
                ? "bg-ink text-paper"
                : "text-ink hover:bg-surface-tint"
            }`}
          >
            <KeyboardIcon className="w-4 h-4" />
            <span>Teks</span>
          </button>
          <button
            type="button"
            onClick={() => setMode("VOICE")}
            aria-pressed={mode === "VOICE"}
            className={`min-h-[38px] px-3 inline-flex items-center gap-1.5 rounded-[4px] text-xs font-semibold transition-colors ${
              mode === "VOICE"
                ? "bg-ink text-paper"
                : "text-ink hover:bg-surface-tint"
            }`}
          >
            <MicIcon className="w-4 h-4" />
            <span>Suara</span>
          </button>
        </div>
      </div>

      <div className="p-4 sm:p-5 space-y-4">
        <div className="space-y-2.5">
          <p className="font-display text-lg sm:text-[1.15rem] font-semibold text-ink leading-snug">
            &ldquo;{question}&rdquo;
          </p>
          <div>
            <button
              type="button"
              onClick={() => setShowHint((v) => !v)}
              aria-expanded={showHint}
              className="min-h-[44px] inline-flex items-center gap-1.5 text-xs font-semibold text-accent hover:underline underline-offset-4"
            >
              <HintIcon className="w-4 h-4" />
              <span>{showHint ? "Sembunyikan panduan STAR" : "Lihat panduan STAR"}</span>
            </button>
            {showHint && (
              <p className="mt-1 p-3 rounded-[8px] border border-ink bg-paper text-xs sm:text-sm text-ink leading-relaxed">
                {starHint}
              </p>
            )}
          </div>
        </div>

        {status === "submitting" && (
          <div
            role="status"
            aria-live="polite"
            className="p-4 rounded-[8px] border-[1.5px] border-ink bg-paper space-y-3"
          >
            <p className="text-sm font-semibold text-ink">{loadingStep}</p>
            <div className="grid grid-cols-3 gap-2">
              <div className="h-14 rounded-[6px] bg-surface-tint border border-[#d6d2c7]" />
              <div className="h-14 rounded-[6px] bg-surface-tint border border-[#d6d2c7]" />
              <div className="h-14 rounded-[6px] bg-surface-tint border border-[#d6d2c7]" />
            </div>
            <div className="h-12 rounded-[6px] bg-surface-tint border border-[#d6d2c7]" />
          </div>
        )}

        {status !== "submitting" && !evaluation && (
          <div className="space-y-3">
            {mode === "TEXT" ? (
              <div className="space-y-1.5">
                <label
                  htmlFor="mini-sim-textarea"
                  className="block text-xs font-semibold text-ink"
                >
                  Jawabanmu (maksimal 1.000 karakter)
                </label>
                <textarea
                  id="mini-sim-textarea"
                  rows={4}
                  maxLength={1000}
                  value={answerText}
                  onChange={(e) => setAnswerText(e.target.value)}
                  placeholder="Contoh alur: perkenalkan latar belakang singkat, sebutkan 1 proyek nyata beserta hasilnya, lalu jelaskan kelemahan dan cara memperbaikinya."
                  className="studio-input text-sm leading-relaxed resize-y"
                />
                <div className="flex items-center justify-between text-xs text-ink-muted">
                  <span>Tip: sertakan angka hasil kerja agar skor STAR lebih tinggi.</span>
                  <span className="font-numeric">{answerText.length}/1000</span>
                </div>
              </div>
            ) : (
              <div className="p-4 rounded-[8px] border-[1.5px] border-ink bg-paper space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-ink">
                    {voice.isRecording
                      ? "Sedang merekam audio"
                      : voice.recordedBlob
                      ? "Rekaman siap dinilai"
                      : "Siap merekam lewat mikrofon"}
                  </span>
                  <span className="font-numeric text-xs font-bold text-ink">
                    {formatClock(voice.elapsedSeconds)} / {formatClock(MAX_VOICE_SECONDS)}
                  </span>
                </div>

                <div
                  aria-hidden="true"
                  className="h-12 flex items-end gap-1.5 px-2 py-2 rounded-[6px] bg-surface border border-ink"
                >
                  {voice.levels.map((level, idx) => (
                    <span
                      key={idx}
                      className={`flex-1 rounded-[2px] transition-[height] duration-75 ${
                        voice.isRecording ? "bg-record" : "bg-[#b8b4a8]"
                      }`}
                      style={{ height: `${level}%` }}
                    />
                  ))}
                </div>

                {voice.liveTranscript && (
                  <p className="text-xs text-ink bg-surface p-2.5 rounded-[6px] border border-[#6e6b63]">
                    <span className="font-semibold">Transkrip sementara: </span>
                    {voice.liveTranscript}
                  </p>
                )}

                {voice.micError && (
                  <p role="alert" className="text-xs font-medium text-[#b91c1c]">
                    {voice.micError}
                  </p>
                )}

                <div className="flex flex-wrap gap-2">
                  {!voice.isRecording ? (
                    <button
                      type="button"
                      onClick={handleStartMic}
                      className="studio-btn-primary flex-1 text-sm"
                    >
                      <MicIcon className="w-4 h-4" />
                      <span>
                        {voice.recordedBlob ? "Rekam Ulang" : "Mulai Rekam Suara"}
                      </span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={voice.stopRecording}
                      className="studio-btn-record flex-1 text-sm"
                    >
                      <StopIcon className="w-4 h-4" />
                      <span>Hentikan Rekaman</span>
                    </button>
                  )}

                  {voice.recordedBlob && !voice.isRecording && (
                    <button
                      type="button"
                      onClick={() => submitMiniAnswer()}
                      className="studio-btn-secondary text-sm"
                    >
                      Nilai Rekaman
                    </button>
                  )}
                </div>
              </div>
            )}

            {errorMsg && (
              <div
                role="alert"
                className="p-3 rounded-[8px] border-[1.5px] border-[#b91c1c] bg-[#fef2f2] text-xs sm:text-sm text-[#b91c1c] font-medium"
              >
                {errorMsg}
              </div>
            )}

            {mode === "TEXT" && (
              <button
                type="button"
                onClick={() => submitMiniAnswer()}
                className="studio-btn-primary w-full text-sm"
              >
                Nilai Jawaban Sekarang
              </button>
            )}
          </div>
        )}

        {evaluation && status === "done" && (
          <div className="space-y-4 animate-studio-enter">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[
                { label: "Total", value: evaluation.scores.overall },
                { label: "Relevansi", value: evaluation.scores.relevance },
                { label: "Struktur STAR", value: evaluation.scores.structure_star },
                { label: "Kejelasan", value: evaluation.scores.clarity },
              ].map((item) => (
                <div
                  key={item.label}
                  className={`p-2.5 rounded-[8px] border-[1.5px] ${scoreTone(item.value)}`}
                >
                  <p className="text-[11px] font-semibold">{item.label}</p>
                  <p className="font-numeric text-xl font-bold mt-0.5">
                    {item.value}
                  </p>
                </div>
              ))}
            </div>

            <div className="p-3.5 rounded-[8px] border-[1.5px] border-ink bg-paper space-y-2">
              <p className="text-xs font-bold text-ink">
                1 Perbaikan Paling Berdampak
              </p>
              <p className="text-sm text-ink leading-relaxed">
                {evaluation.top_improvement}
              </p>
              {evaluation.filler_words_detected.length > 0 && (
                <p className="text-xs text-[#92400e] font-semibold">
                  Kata pengisi terdeteksi: {evaluation.filler_words_detected.join(", ")}
                </p>
              )}
            </div>

            <div className="flex flex-wrap gap-2.5">
              <Link
                href={`/play/${moduleSlug}`}
                className="studio-btn-primary flex-1 text-sm"
              >
                Lanjut Sesi Penuh (4 Giliran)
              </Link>
              <button
                type="button"
                onClick={handleReset}
                className="studio-btn-secondary text-sm"
              >
                Coba Lagi
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
