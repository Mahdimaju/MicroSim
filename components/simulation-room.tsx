"use client";

import Link from "next/link";
import { useState } from "react";
import type {
  AdaptiveAction,
  AiEvaluation,
  Difficulty,
  SessionRecord,
  SessionTurnRecord,
} from "@/lib/types";
import {
  BackIcon,
  CheckIcon,
  HintIcon,
  KeyboardIcon,
  LockIcon,
  MicIcon,
  StopIcon,
} from "./icons";
import {
  formatClock,
  MAX_VOICE_SECONDS,
  useVoiceRecorder,
} from "./use-voice-recorder";

interface RoomModuleProp {
  id: string;
  slug: string;
  title: string;
  summary: string;
  interviewer_role: string;
  interviewer_initials: string;
  difficulty: Difficulty;
  duration_minutes: number;
  total_turns: number;
  is_premium: boolean;
  coming_soon?: boolean;
  initial_question: string;
  star_hint: string;
}

const DIFFICULTIES: Difficulty[] = ["Pemula", "Menengah", "Senior"];

function getScoreMeta(score: number): { label: string; classes: string } {
  if (score >= 80) {
    return {
      label: "Kuat",
      classes: "bg-[#f0fdf4] text-[#166534] border-[#166534]",
    };
  }
  if (score >= 60) {
    return {
      label: "Cukup",
      classes: "bg-[#fffbeb] text-[#92400e] border-[#92400e]",
    };
  }
  return {
    label: "Perlu Latihan",
    classes: "bg-[#fef2f2] text-[#b91c1c] border-[#b91c1c]",
  };
}

function getAdaptiveCopy(action: AdaptiveAction): {
  title: string;
  detail: string;
  classes: string;
} {
  if (action === "LEVEL_UP") {
    return {
      title: "Adaptasi: Naik Level",
      detail:
        "Skor mencapai minimal 80. Pertanyaan berikutnya menggali metrik, dampak, atau skenario lanjutan yang lebih menantang.",
      classes: "bg-[#f0fdf4] text-[#166534] border-[#166534]",
    };
  }
  if (action === "MAINTAIN") {
    return {
      title: "Adaptasi: Level Dipertahankan",
      detail:
        "Skor berada di rentang 60 sampai 79. Pertanyaan berikutnya tetap di tingkat kesulitan saat ini untuk memantapkan konsistensi.",
      classes: "bg-[#fffbeb] text-[#92400e] border-[#92400e]",
    };
  }
  return {
    title: "Adaptasi: Latihan Penguatan",
    detail:
      "Skor di bawah 60. Pertanyaan berikutnya dibuat lebih terarah agar kamu bisa langsung mempraktikkan saran perbaikan.",
    classes: "bg-[#fef2f2] text-[#b91c1c] border-[#b91c1c]",
  };
}

export function SimulationRoom({ module }: { module: RoomModuleProp }) {
  const [phase, setPhase] = useState<
    "calibrate" | "playing" | "processing" | "evaluated" | "summary"
  >("calibrate");
  const [selectedDifficulty, setSelectedDifficulty] = useState<Difficulty>(
    module.difficulty
  );
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [currentDifficulty, setCurrentDifficulty] = useState<Difficulty>(
    module.difficulty
  );
  const [currentQuestion, setCurrentQuestion] = useState(
    module.initial_question
  );
  const [turnNumber, setTurnNumber] = useState(1);
  const [totalTurns, setTotalTurns] = useState(module.total_turns);

  const [inputMode, setInputMode] = useState<"VOICE" | "TEXT">("VOICE");
  const [textAnswer, setTextAnswer] = useState("");
  const [showHint, setShowHint] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState("Mengirim jawaban...");
  const [errorState, setErrorState] = useState<{
    message: string;
    code?: string;
  } | null>(null);

  const [latestEvaluation, setLatestEvaluation] = useState<AiEvaluation | null>(
    null
  );
  const [nextQuestionBuffer, setNextQuestionBuffer] = useState<string>("");
  const [nextDifficultyBuffer, setNextDifficultyBuffer] =
    useState<Difficulty>(module.difficulty);
  const [isLastTurn, setIsLastTurn] = useState(false);

  const [completedSession, setCompletedSession] =
    useState<SessionRecord | null>(null);
  const [completedTurns, setCompletedTurns] = useState<SessionTurnRecord[]>([]);
  const [showIdealExample, setShowIdealExample] = useState(false);

  const voice = useVoiceRecorder();

  async function handleStartSession() {
    setErrorState(null);
    setLoadingMessage("Mempersiapkan ruang simulasi...");
    setPhase("processing");

    try {
      const res = await fetch("/api/sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug: module.slug,
          difficulty: selectedDifficulty,
          total_turns: module.total_turns,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorState({
          message: data.error || "Gagal memulai sesi simulasi.",
          code: data.code,
        });
        setPhase("calibrate");
        return;
      }

      setSessionId(data.session.id);
      setCurrentDifficulty(data.session.current_difficulty);
      setCurrentQuestion(data.session.current_question);
      setTotalTurns(data.session.total_turns);
      setTurnNumber(1);
      setLatestEvaluation(null);
      setTextAnswer("");
      voice.resetVoice();
      setPhase("playing");
    } catch {
      setErrorState({
        message: "Koneksi terputus saat memulai sesi. Silakan coba lagi.",
      });
      setPhase("calibrate");
    }
  }

  async function handleStartMic() {
    setErrorState(null);
    const ok = await voice.startRecording();
    if (!ok) {
      setInputMode("TEXT");
    }
  }

  async function handleSubmitTurn() {
    if (!sessionId) return;
    setErrorState(null);

    const activeText =
      inputMode === "VOICE"
        ? voice.liveTranscript.trim() || textAnswer.trim()
        : textAnswer.trim();

    if (inputMode === "TEXT" && activeText.length < 8) {
      setErrorState({
        message:
          "Jawaban terlalu singkat (minimal 8 karakter). Jelaskan situasi dan langkah yang kamu ambil.",
      });
      return;
    }

    if (inputMode === "VOICE" && !voice.recordedBlob && activeText.length < 8) {
      setErrorState({
        message:
          "Rekam jawaban suaramu terlebih dahulu, atau beralih ke mode teks.",
      });
      return;
    }

    setPhase("processing");
    setLoadingMessage(
      inputMode === "VOICE"
        ? "Mengirim audio sementara (tidak disimpan permanen)..."
        : "Mengirim jawaban teks ke mesin evaluasi..."
    );

    const progressTimer = setTimeout(() => {
      setLoadingMessage(
        "Menganalisis relevansi, struktur STAR, kejelasan, dan kata pengisi..."
      );
    }, 600);

    try {
      let res: Response;
      if (inputMode === "VOICE" && voice.recordedBlob) {
        const fd = new FormData();
        fd.append("input_mode", "VOICE");
        fd.append("audio", voice.recordedBlob, `turn-${turnNumber}.webm`);
        fd.append("transcript", activeText);
        fd.append("duration_seconds", String(voice.elapsedSeconds));
        res = await fetch(`/api/sessions/${sessionId}/turn`, {
          method: "POST",
          body: fd,
        });
      } else {
        res = await fetch(`/api/sessions/${sessionId}/turn`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            input_mode: "TEXT",
            text: activeText,
          }),
        });
      }

      clearTimeout(progressTimer);
      const data = await res.json();
      if (!res.ok) {
        setErrorState({
          message: data.error || "Gagal mengevaluasi jawaban giliran ini.",
        });
        setPhase("playing");
        return;
      }

      setLatestEvaluation(data.evaluation);
      setNextQuestionBuffer(data.evaluation.next_question);
      setNextDifficultyBuffer(data.next_difficulty);
      setIsLastTurn(Boolean(data.is_last_turn));
      setShowIdealExample(false);
      setPhase("evaluated");
    } catch {
      clearTimeout(progressTimer);
      setErrorState({
        message:
          "Terjadi gangguan jaringan saat menilai jawaban. Jawabanmu masih tersimpan di layar, silakan kirim ulang.",
      });
      setPhase("playing");
    }
  }

  async function handleNextOrFinish() {
    if (!sessionId) return;
    if (!isLastTurn) {
      setTurnNumber((n) => n + 1);
      setCurrentQuestion(nextQuestionBuffer);
      setCurrentDifficulty(nextDifficultyBuffer);
      setLatestEvaluation(null);
      setTextAnswer("");
      setShowHint(false);
      voice.resetVoice();
      setPhase("playing");
      return;
    }

    setPhase("processing");
    setLoadingMessage("Menyusun ringkasan skor akhir sesi...");
    try {
      const res = await fetch(`/api/sessions/${sessionId}/complete`, {
        method: "POST",
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorState({
          message: data.error || "Gagal menutup sesi simulasi.",
        });
        setPhase("evaluated");
        return;
      }
      setCompletedSession(data.session);
      setCompletedTurns(data.turns);
      setPhase("summary");
    } catch {
      setErrorState({
        message: "Gagal memuat ringkasan akhir. Silakan coba klik ulang.",
      });
      setPhase("evaluated");
    }
  }

  function handleRestart() {
    setSessionId(null);
    setCompletedSession(null);
    setCompletedTurns([]);
    setLatestEvaluation(null);
    setTextAnswer("");
    setErrorState(null);
    voice.resetVoice();
    setPhase("calibrate");
  }

  return (
    <div className="min-h-dvh flex flex-col bg-paper text-ink">
      {/* Distraction-free compact top bar (design.md 1.2 & 2.2) */}
      <header className="sticky top-0 z-30 bg-paper/95 border-b-[1.5px] border-ink">
        <div className="max-w-3xl mx-auto px-4 h-16 flex items-center justify-between gap-3">
          <Link
            href="/"
            className="min-h-[44px] px-2.5 -ml-2 inline-flex items-center gap-1.5 rounded-[6px] text-sm font-semibold text-ink hover:bg-surface-tint"
          >
            <BackIcon />
            <span>Keluar</span>
          </Link>

          <div className="flex flex-col items-center gap-1 min-w-0">
            <span className="font-numeric text-xs font-bold text-ink truncate">
              {phase === "calibrate"
                ? "Kalibrasi Sesi"
                : phase === "summary"
                ? "Ringkasan Akhir"
                : `Giliran ${turnNumber} dari ${totalTurns}`}
            </span>
            <div
              aria-hidden="true"
              className="flex items-center gap-1 w-28 sm:w-36"
            >
              {Array.from({ length: totalTurns }).map((_, i) => {
                const filled =
                  phase === "summary" ||
                  (phase !== "calibrate" && i < turnNumber);
                return (
                  <span
                    key={i}
                    className={`h-2 flex-1 rounded-[2px] border border-ink ${
                      filled ? "bg-accent" : "bg-surface"
                    }`}
                  />
                );
              })}
            </div>
          </div>

          {phase === "playing" ? (
            <button
              type="button"
              onClick={() => {
                if (voice.isRecording) voice.stopRecording();
                setInputMode((m) => (m === "VOICE" ? "TEXT" : "VOICE"));
              }}
              aria-label={
                inputMode === "VOICE"
                  ? "Beralih ke mode ketik teks"
                  : "Beralih ke mode rekam suara"
              }
              className="min-h-[44px] px-3 inline-flex items-center gap-1.5 rounded-[6px] border-[1.5px] border-ink bg-surface text-xs font-semibold text-ink hover:bg-surface-tint"
            >
              {inputMode === "VOICE" ? (
                <>
                  <KeyboardIcon className="w-4 h-4" />
                  <span className="hidden sm:inline">Mode Teks</span>
                </>
              ) : (
                <>
                  <MicIcon className="w-4 h-4" />
                  <span className="hidden sm:inline">Mode Suara</span>
                </>
              )}
            </button>
          ) : (
            <span className="font-numeric text-xs font-semibold px-2.5 py-1 rounded-[4px] border border-ink bg-surface">
              {currentDifficulty}
            </span>
          )}
        </div>
      </header>

      <main
        id="main-content"
        tabIndex={-1}
        className={`flex-1 w-full max-w-3xl mx-auto px-4 pt-6 space-y-5 ${
          phase === "playing" ? "pb-40 sm:pb-36" : "pb-14"
        }`}
      >
        {module.coming_soon ? (
          <section className="studio-panel-lifted p-6 sm:p-8 space-y-4">
            <p className="font-numeric text-xs font-bold text-ink-muted">
              FASE 2 / SEGERA HADIR
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold text-ink">
              {module.title}
            </h1>
            <p className="text-sm sm:text-base text-ink-muted leading-relaxed">
              {module.summary} Modul ini dijadwalkan untuk rilis Fase 2 dan belum dibuka untuk simulasi.
            </p>
            <Link href="/#katalog" className="studio-btn-primary text-sm">
              Kembali ke Katalog Wawancara
            </Link>
          </section>
        ) : phase === "calibrate" ? (
          <section className="studio-panel-lifted p-6 sm:p-8 space-y-6 animate-studio-enter">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                <span className="inline-flex items-center justify-center w-7 h-7 rounded-[4px] border-[1.5px] border-ink bg-paper font-numeric font-bold">
                  {module.interviewer_initials}
                </span>
                <span className="text-ink-muted">{module.interviewer_role}</span>
                <span className="font-numeric text-ink-muted">
                  / {module.duration_minutes} menit / {module.total_turns} giliran
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold text-ink leading-tight">
                {module.title}
              </h1>
              <p className="text-sm sm:text-base text-ink-muted leading-relaxed">
                {module.summary}
              </p>
            </div>

            <fieldset className="space-y-2.5">
              <legend className="text-sm font-bold text-ink">
                Pilih tingkat kesulitan awal
              </legend>
              <div className="grid grid-cols-3 gap-2.5">
                {DIFFICULTIES.map((level) => (
                  <button
                    key={level}
                    type="button"
                    onClick={() => setSelectedDifficulty(level)}
                    aria-pressed={selectedDifficulty === level}
                    className={`min-h-[48px] px-3 rounded-[8px] border-[1.5px] text-sm font-semibold transition-colors ${
                      selectedDifficulty === level
                        ? "border-ink bg-ink text-paper"
                        : "border-ink bg-surface text-ink hover:bg-surface-tint"
                    }`}
                  >
                    {level}
                  </button>
                ))}
              </div>
              <p className="text-xs text-ink-muted">
                Tingkat kesulitan akan menyesuaikan otomatis di setiap giliran berdasarkan skor rubrikmu.
              </p>
            </fieldset>

            <fieldset className="space-y-2.5">
              <legend className="text-sm font-bold text-ink">
                Mode input utama (bisa diganti kapan saja di tengah sesi)
              </legend>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setInputMode("VOICE")}
                  aria-pressed={inputMode === "VOICE"}
                  className={`min-h-[48px] px-4 rounded-[8px] border-[1.5px] inline-flex items-center justify-center gap-2 text-sm font-semibold ${
                    inputMode === "VOICE"
                      ? "border-ink bg-accent text-white"
                      : "border-ink bg-surface text-ink hover:bg-surface-tint"
                  }`}
                >
                  <MicIcon className="w-4 h-4" />
                  <span>Suara (Mikrofon)</span>
                </button>
                <button
                  type="button"
                  onClick={() => setInputMode("TEXT")}
                  aria-pressed={inputMode === "TEXT"}
                  className={`min-h-[48px] px-4 rounded-[8px] border-[1.5px] inline-flex items-center justify-center gap-2 text-sm font-semibold ${
                    inputMode === "TEXT"
                      ? "border-ink bg-accent text-white"
                      : "border-ink bg-surface text-ink hover:bg-surface-tint"
                  }`}
                >
                  <KeyboardIcon className="w-4 h-4" />
                  <span>Ketik Teks</span>
                </button>
              </div>
            </fieldset>

            {errorState && (
              <div
                role="alert"
                className="p-4 rounded-[8px] border-[1.5px] border-[#b91c1c] bg-[#fef2f2] space-y-3"
              >
                <p className="text-sm font-semibold text-[#b91c1c]">
                  {errorState.message}
                </p>
                {(errorState.code === "UPGRADE_REQUIRED" ||
                  errorState.code === "QUOTA_EXCEEDED") && (
                  <div className="flex flex-wrap gap-2.5">
                    <Link href="/pricing" className="studio-btn-primary text-sm">
                      <LockIcon className="w-4 h-4" />
                      <span>Lihat Paket 30-Day Pass</span>
                    </Link>
                    <Link href="/masuk" className="studio-btn-secondary text-sm">
                      Masuk Akun
                    </Link>
                  </div>
                )}
              </div>
            )}

            <button
              type="button"
              onClick={handleStartSession}
              className="studio-btn-primary w-full text-base"
            >
              Mulai Sesi Simulasi
            </button>
          </section>
        ) : phase === "summary" && completedSession ? (
          <section className="space-y-5 animate-studio-enter">
            <div className="studio-panel-lifted p-6 sm:p-8 space-y-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-1">
                  <p className="font-numeric text-xs font-bold text-ink-muted">
                    SESI SELESAI / {completedTurns.length} GILIRAN
                  </p>
                  <h1 className="text-2xl sm:text-3xl font-bold text-ink">
                    {completedSession.module_title}
                  </h1>
                </div>

                {typeof completedSession.total_score === "number" && (
                  <div
                    className={`px-4 py-3 rounded-[8px] border-[1.5px] text-center ${
                      getScoreMeta(completedSession.total_score).classes
                    }`}
                  >
                    <p className="text-xs font-semibold">Skor Akhir</p>
                    <p className="font-numeric text-3xl font-extrabold">
                      {completedSession.total_score}
                    </p>
                    <p className="text-xs font-bold">
                      {getScoreMeta(completedSession.total_score).label}
                    </p>
                  </div>
                )}
              </div>

              {completedSession.aspect_averages && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {[
                    {
                      label: "Relevansi",
                      val: completedSession.aspect_averages.relevance,
                    },
                    {
                      label: "Struktur STAR",
                      val: completedSession.aspect_averages.structure_star,
                    },
                    {
                      label: "Kejelasan",
                      val: completedSession.aspect_averages.clarity,
                    },
                    {
                      label: "Minim Filler",
                      val: completedSession.aspect_averages.filler_control,
                    },
                  ].map((item) => {
                    const meta = getScoreMeta(item.val);
                    return (
                      <div
                        key={item.label}
                        className={`p-3 rounded-[8px] border-[1.5px] ${meta.classes}`}
                      >
                        <p className="text-xs font-semibold">{item.label}</p>
                        <p className="font-numeric text-2xl font-bold mt-1">
                          {item.val}
                        </p>
                        <p className="text-[11px] font-semibold">{meta.label}</p>
                      </div>
                    );
                  })}
                </div>
              )}

              <div className="flex flex-wrap gap-3 pt-2">
                <Link href="/dashboard" className="studio-btn-primary text-sm">
                  Lihat Dashboard Progres
                </Link>
                <button
                  type="button"
                  onClick={handleRestart}
                  className="studio-btn-secondary text-sm"
                >
                  Ulangi Skenario
                </button>
                <Link href="/pricing" className="studio-btn-secondary text-sm">
                  Buka Semua Skenario Pro
                </Link>
              </div>
            </div>

            <div className="studio-panel p-5 sm:p-6 space-y-4">
              <h2 className="text-lg font-bold text-ink">
                Catatan Evaluasi per Giliran
              </h2>
              <div className="divide-y-[1.5px] divide-[#d6d2c7]">
                {completedTurns.map((turn) => (
                  <details key={turn.id} className="py-3.5 group" open={turn.turn_number === 1}>
                    <summary className="flex items-center justify-between gap-3 list-none font-semibold text-sm text-ink">
                      <span>
                        Giliran {turn.turn_number}: {turn.question_text.slice(0, 72)}
                        {turn.question_text.length > 72 ? "..." : ""}
                      </span>
                      <span className="font-numeric text-xs font-bold px-2 py-0.5 rounded-[4px] border border-ink bg-paper shrink-0">
                        Skor {turn.ai_evaluation.scores.overall}
                      </span>
                    </summary>
                    <div className="mt-3 space-y-2.5 text-sm">
                      <p className="text-ink-muted">
                        <strong className="text-ink">Jawabanmu:</strong>{" "}
                        {turn.user_input_text}
                      </p>
                      <p className="p-3 rounded-[6px] border border-ink bg-paper text-ink">
                        <strong>Perbaikan utama:</strong>{" "}
                        {turn.ai_evaluation.top_improvement}
                      </p>
                    </div>
                  </details>
                ))}
              </div>
            </div>
          </section>
        ) : (
          <>
            {/* Question & Interviewer Card */}
            <section className="studio-panel-lifted p-5 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="inline-flex items-center justify-center w-9 h-9 rounded-[6px] border-[1.5px] border-ink bg-paper font-numeric text-xs font-bold text-ink">
                    {module.interviewer_initials}
                  </span>
                  <div>
                    <p className="text-sm font-bold text-ink">
                      {module.interviewer_role}
                    </p>
                    <p className="font-numeric text-xs text-ink-muted">
                      Level aktif: {currentDifficulty}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setShowHint((h) => !h)}
                  aria-expanded={showHint}
                  className="min-h-[44px] px-3 inline-flex items-center gap-1.5 rounded-[6px] border border-ink bg-paper text-xs font-semibold text-ink hover:bg-surface-tint"
                >
                  <HintIcon className="w-4 h-4 text-accent" />
                  <span>{showHint ? "Tutup Hint" : "Lihat Hint STAR"}</span>
                </button>
              </div>

              <h1 className="text-xl sm:text-2xl font-bold text-ink leading-snug">
                &ldquo;{currentQuestion}&rdquo;
              </h1>

              {showHint && (
                <div className="p-3.5 rounded-[8px] border-[1.5px] border-ink bg-paper text-sm text-ink leading-relaxed">
                  <p className="font-bold text-xs text-accent mb-1">
                    PANDUAN STRUKTUR STAR
                  </p>
                  {module.star_hint}
                </div>
              )}
            </section>

            {/* Dynamic Center Zone */}
            {phase === "processing" && (
              <section
                role="status"
                aria-live="polite"
                className="studio-panel p-6 space-y-4"
              >
                <p className="text-sm font-bold text-ink">{loadingMessage}</p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {[1, 2, 3, 4].map((n) => (
                    <div
                      key={n}
                      className="h-20 rounded-[8px] bg-surface-tint border border-[#d6d2c7]"
                    />
                  ))}
                </div>
                <div className="h-20 rounded-[8px] bg-surface-tint border border-[#d6d2c7]" />
              </section>
            )}

            {phase === "playing" && (
              <section className="studio-panel p-5 sm:p-6 space-y-4">
                {inputMode === "VOICE" ? (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        {voice.isRecording && (
                          <span
                            aria-hidden="true"
                            className="inline-block w-2.5 h-2.5 rounded-full bg-record"
                          />
                        )}
                        <span className="text-sm font-bold text-ink">
                          {voice.isRecording
                            ? "Merekam jawaban suara..."
                            : voice.recordedBlob
                            ? "Rekaman selesai dan siap dinilai"
                            : "Tekan tombol di bawah untuk mulai berbicara"}
                        </span>
                      </div>
                      <span className="font-numeric text-sm font-bold text-ink">
                        {formatClock(voice.elapsedSeconds)} /{" "}
                        {formatClock(MAX_VOICE_SECONDS)}
                      </span>
                    </div>

                    <div
                      aria-hidden="true"
                      className="h-20 flex items-end gap-1.5 px-3 py-3 rounded-[8px] border-[1.5px] border-ink bg-paper"
                    >
                      {voice.levels.map((lvl, idx) => (
                        <span
                          key={idx}
                          className={`flex-1 rounded-[2px] transition-[height] duration-75 ${
                            voice.isRecording ? "bg-record" : "bg-[#b8b4a8]"
                          }`}
                          style={{ height: `${lvl}%` }}
                        />
                      ))}
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor="voice-transcript-note"
                        className="block text-xs font-semibold text-ink-muted"
                      >
                        Transkrip langsung (opsional: kamu bisa mengoreksi teks sebelum dinilai)
                      </label>
                      <textarea
                        id="voice-transcript-note"
                        rows={3}
                        maxLength={1000}
                        value={voice.liveTranscript}
                        onChange={(e) => voice.setLiveTranscript(e.target.value)}
                        placeholder="Transkrip otomatis muncul di sini saat browser mendukung Speech Recognition, atau ketik ringkasan lisanmu jika ingin membantu koreksi."
                        className="studio-input text-sm leading-relaxed"
                      />
                    </div>

                    {voice.micError && (
                      <p
                        role="alert"
                        className="p-3 rounded-[8px] border border-[#b91c1c] bg-[#fef2f2] text-sm font-medium text-[#b91c1c]"
                      >
                        {voice.micError}
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="space-y-2">
                    <label
                      htmlFor="sim-text-answer"
                      className="block text-sm font-bold text-ink"
                    >
                      Jawaban tertulis (maksimal 1.000 karakter)
                    </label>
                    <textarea
                      id="sim-text-answer"
                      rows={6}
                      maxLength={1000}
                      value={textAnswer}
                      onChange={(e) => setTextAnswer(e.target.value)}
                      placeholder="Ceritakan situasi, peranmu, langkah spesifik yang diambil, dan hasil terukurnya..."
                      className="studio-input text-sm sm:text-base leading-relaxed resize-y"
                    />
                    <div className="flex items-center justify-between text-xs text-ink-muted">
                      <span>
                        Gunakan kalimat aktif dan sertakan hasil terukur bila ada.
                      </span>
                      <span className="font-numeric font-semibold">
                        {textAnswer.length}/1000
                      </span>
                    </div>
                  </div>
                )}

                {errorState && (
                  <div
                    role="alert"
                    className="p-3.5 rounded-[8px] border-[1.5px] border-[#b91c1c] bg-[#fef2f2] flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                  >
                    <p className="text-sm font-semibold text-[#b91c1c]">
                      {errorState.message}
                    </p>
                    {inputMode === "VOICE" && (
                      <button
                        type="button"
                        onClick={() => setInputMode("TEXT")}
                        className="studio-btn-secondary text-xs shrink-0"
                      >
                        Pindah ke Mode Teks
                      </button>
                    )}
                  </div>
                )}
              </section>
            )}

            {phase === "evaluated" && latestEvaluation && (
              <section className="space-y-4 animate-studio-enter">
                <div className="studio-panel p-5 sm:p-6 space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-lg font-bold text-ink">
                      Hasil Evaluasi Giliran {turnNumber}
                    </h2>
                    <span className="font-numeric text-xs font-semibold px-2.5 py-1 rounded-[4px] border border-ink bg-paper text-ink-muted">
                      Mesin:{" "}
                      {latestEvaluation.evaluation_engine === "gemini"
                        ? "Gemini 2.5 Flash"
                        : "Rubrik STAR Lokal"}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {[
                      { label: "Total", val: latestEvaluation.scores.overall },
                      {
                        label: "Relevansi",
                        val: latestEvaluation.scores.relevance,
                      },
                      {
                        label: "Struktur STAR",
                        val: latestEvaluation.scores.structure_star,
                      },
                      {
                        label: "Kejelasan",
                        val: latestEvaluation.scores.clarity,
                      },
                    ].map((s) => {
                      const meta = getScoreMeta(s.val);
                      return (
                        <div
                          key={s.label}
                          className={`p-3 rounded-[8px] border-[1.5px] ${meta.classes}`}
                        >
                          <p className="text-xs font-semibold">{s.label}</p>
                          <p className="font-numeric text-2xl font-extrabold mt-0.5">
                            {s.val}
                          </p>
                          <p className="text-[11px] font-bold">{meta.label}</p>
                        </div>
                      );
                    })}
                  </div>

                  {(() => {
                    const adapt = getAdaptiveCopy(
                      latestEvaluation.next_difficulty_action
                    );
                    return (
                      <div
                        className={`p-3.5 rounded-[8px] border-[1.5px] ${adapt.classes}`}
                      >
                        <p className="text-xs font-bold">{adapt.title}</p>
                        <p className="text-sm mt-1 leading-relaxed">
                          {adapt.detail}
                        </p>
                      </div>
                    );
                  })()}

                  <div className="p-4 rounded-[8px] border-[1.5px] border-ink bg-paper space-y-1.5">
                    <p className="font-numeric text-xs font-bold text-accent">
                      1 PERBAIKAN PALING BERDAMPAK
                    </p>
                    <p className="text-sm sm:text-base text-ink leading-relaxed">
                      {latestEvaluation.top_improvement}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-bold text-ink">Kata pengisi:</span>
                    {latestEvaluation.filler_words_detected.length === 0 ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[4px] border border-[#166534] bg-[#f0fdf4] text-[#166534] font-semibold">
                        <CheckIcon className="w-3.5 h-3.5" />
                        <span>Tidak ada kata pengisi terdeteksi</span>
                      </span>
                    ) : (
                      latestEvaluation.filler_words_detected.map((fw) => (
                        <span
                          key={fw}
                          className="px-2.5 py-1 rounded-[4px] border border-[#92400e] bg-[#fffbeb] text-[#92400e] font-numeric font-semibold"
                        >
                          {fw}
                        </span>
                      ))
                    )}
                  </div>

                  <div>
                    <button
                      type="button"
                      onClick={() => setShowIdealExample((v) => !v)}
                      aria-expanded={showIdealExample}
                      className="min-h-[44px] text-sm font-semibold text-accent hover:underline underline-offset-4"
                    >
                      {showIdealExample
                        ? "Sembunyikan contoh jawaban ideal (STAR)"
                        : "Lihat contoh jawaban ideal (STAR)"}
                    </button>
                    {showIdealExample && (
                      <p className="mt-2 p-4 rounded-[8px] border border-ink bg-surface-tint text-sm text-ink leading-relaxed">
                        {latestEvaluation.ideal_answer_example}
                      </p>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={handleNextOrFinish}
                    className="studio-btn-primary w-full text-base"
                  >
                    {isLastTurn
                      ? "Selesaikan & Lihat Ringkasan Sesi"
                      : `Lanjut ke Giliran ${turnNumber + 1} (${nextDifficultyBuffer})`}
                  </button>
                </div>
              </section>
            )}
          </>
        )}
      </main>

      {/* Sticky Thumb-Zone Controls during active turn (design.md 1.1 #4) */}
      {phase === "playing" && (
        <div
          className="fixed bottom-0 inset-x-0 z-30 bg-surface border-t-[1.5px] border-ink px-4 pt-3"
          style={{ paddingBottom: "max(12px, env(safe-area-inset-bottom))" }}
        >
          <div className="max-w-3xl mx-auto flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            {inputMode === "VOICE" ? (
              <>
                {!voice.isRecording ? (
                  <button
                    type="button"
                    onClick={handleStartMic}
                    className="studio-btn-primary flex-1 text-sm sm:text-base"
                  >
                    <MicIcon />
                    <span>
                      {voice.recordedBlob ? "Rekam Ulang" : "Mulai Menjawab"}
                    </span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={voice.stopRecording}
                    className="studio-btn-record flex-1 text-sm sm:text-base"
                  >
                    <StopIcon />
                    <span>Selesai Bicara ({formatClock(voice.elapsedSeconds)})</span>
                  </button>
                )}

                {!voice.isRecording &&
                  (voice.recordedBlob || voice.liveTranscript.trim().length >= 8) && (
                    <button
                      type="button"
                      onClick={handleSubmitTurn}
                      className="studio-btn-secondary text-sm sm:text-base"
                    >
                      Kirim untuk Dinilai
                    </button>
                  )}

                <button
                  type="button"
                  onClick={() => {
                    if (voice.isRecording) voice.stopRecording();
                    setInputMode("TEXT");
                  }}
                  className="min-h-[44px] px-3 text-xs font-semibold text-ink-muted hover:text-ink underline underline-offset-4"
                >
                  Beralih ke mode ketik
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={handleSubmitTurn}
                  disabled={textAnswer.trim().length < 8}
                  className="studio-btn-primary flex-1 text-sm sm:text-base"
                >
                  Kirim Jawaban Giliran {turnNumber}
                </button>
                <button
                  type="button"
                  onClick={() => setInputMode("VOICE")}
                  className="studio-btn-secondary text-sm"
                >
                  <MicIcon className="w-4 h-4" />
                  <span>Gunakan Suara</span>
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
