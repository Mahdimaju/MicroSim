import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { getGuestIdReadOnly, getSessionUserId } from "@/lib/auth";
import { evaluateTurn, stepDifficulty } from "@/lib/evaluator";
import { mutateDb, readDb } from "@/lib/store";
import type { InputMode, SessionTurnRecord } from "@/lib/types";

const MAX_TEXT_CHARS = 1000;
const MAX_AUDIO_BYTES = 10 * 1024 * 1024; // 10 MB safety cap for 90s WebM/MP4 audio
const MAX_AUDIO_SECONDS = 90;

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id: sessionId } = await context.params;
  const userId = await getSessionUserId();
  const guestId = await getGuestIdReadOnly();

  const db = readDb();
  const session = db.sessions.find((s) => s.id === sessionId);
  if (!session) {
    return NextResponse.json(
      { error: "Sesi simulasi tidak ditemukan." },
      { status: 404 }
    );
  }

  // Server-side ownership check (PRD Section 7)
  const ownsAsUser = Boolean(userId && session.user_id === userId);
  const ownsAsGuest = Boolean(guestId && session.guest_id === guestId);
  if (!ownsAsUser && !ownsAsGuest) {
    return NextResponse.json(
      { error: "Kamu tidak memiliki akses ke sesi simulasi ini." },
      { status: 403 }
    );
  }

  if (session.status === "COMPLETED") {
    return NextResponse.json(
      { error: "Sesi ini sudah selesai. Mulai sesi baru untuk berlatih lagi." },
      { status: 400 }
    );
  }

  const mod = db.modules.find((m) => m.id === session.module_id);
  if (!mod) {
    return NextResponse.json(
      { error: "Data modul untuk sesi ini tidak ditemukan." },
      { status: 404 }
    );
  }

  const existingTurns = db.session_turns.filter((t) => t.session_id === session.id);
  const turnNumber = existingTurns.length + 1;
  if (turnNumber > session.total_turns) {
    return NextResponse.json(
      { error: "Semua giliran dalam sesi ini sudah selesai. Tutup sesi untuk melihat ringkasan." },
      { status: 400 }
    );
  }

  let inputMode: InputMode = "TEXT";
  let userText = "";
  let audioBuffer: Buffer | undefined;
  let audioMimeType: string | undefined;

  const contentType = req.headers.get("content-type") ?? "";
  if (contentType.includes("multipart/form-data")) {
    const formData = await req.formData();
    const modeField = String(formData.get("input_mode") ?? "VOICE").toUpperCase();
    inputMode = modeField === "TEXT" ? "TEXT" : "VOICE";
    userText = String(formData.get("transcript") ?? formData.get("text") ?? "").trim();

    const durationSec = Number(formData.get("duration_seconds") ?? 0);
    if (Number.isFinite(durationSec) && durationSec > MAX_AUDIO_SECONDS + 2) {
      return NextResponse.json(
        { error: "Durasi rekaman melebihi batas maksimal 90 detik." },
        { status: 400 }
      );
    }

    const audioFile = formData.get("audio");
    if (audioFile instanceof File && audioFile.size > 0) {
      if (audioFile.size > MAX_AUDIO_BYTES) {
        return NextResponse.json(
          { error: "Ukuran file audio melebihi batas 10 MB." },
          { status: 400 }
        );
      }
      // Ephemeral in-memory buffer only; never written to disk (PRD Section 7)
      audioBuffer = Buffer.from(await audioFile.arrayBuffer());
      audioMimeType = audioFile.type || "audio/webm";
    }

    if (!audioBuffer && userText.length === 0) {
      return NextResponse.json(
        { error: "Rekaman suara atau teks jawaban tidak boleh kosong." },
        { status: 400 }
      );
    }
  } else {
    let body: { text?: string; input_mode?: InputMode };
    try {
      body = await req.json();
    } catch {
      return NextResponse.json(
        { error: "Format jawaban tidak valid." },
        { status: 400 }
      );
    }
    inputMode = body.input_mode === "VOICE" ? "VOICE" : "TEXT";
    userText = (body.text ?? "").trim();
  }

  if (userText.length > MAX_TEXT_CHARS) {
    return NextResponse.json(
      { error: `Jawaban teks melebihi batas maksimal ${MAX_TEXT_CHARS} karakter.` },
      { status: 400 }
    );
  }

  if (inputMode === "TEXT" && userText.length < 8) {
    return NextResponse.json(
      { error: "Tulis minimal beberapa kata (8 karakter) agar sistem dapat menilai struktur jawabanmu." },
      { status: 400 }
    );
  }

  const questionAtTurn = session.current_question;
  const { evaluation, tokensUsed } = await evaluateTurn({
    module: mod,
    questionText: questionAtTurn,
    currentDifficulty: session.current_difficulty,
    userText,
    inputMode,
    turnNumber,
    audioBuffer,
    audioMimeType,
  });

  // Explicitly drop audio reference right after evaluation completes
  audioBuffer = undefined;

  const nextDifficulty = stepDifficulty(
    session.current_difficulty,
    evaluation.next_difficulty_action
  );

  const saved = mutateDb((state) => {
    const liveSession = state.sessions.find((s) => s.id === session.id);
    if (!liveSession) return null;

    const turnRecord: SessionTurnRecord = {
      id: `turn-${crypto.randomUUID()}`,
      session_id: liveSession.id,
      turn_number: turnNumber,
      question_text: questionAtTurn,
      user_input_text: evaluation.transcript || userText,
      input_mode: inputMode,
      ai_evaluation: evaluation,
      tokens_used: tokensUsed,
      created_at: new Date().toISOString(),
    };

    state.session_turns.push(turnRecord);
    liveSession.current_difficulty = nextDifficulty;
    liveSession.current_question = evaluation.next_question;

    return {
      turn: turnRecord,
      session: liveSession,
    };
  });

  if (!saved) {
    return NextResponse.json(
      { error: "Gagal menyimpan hasil evaluasi giliran." },
      { status: 500 }
    );
  }

  return NextResponse.json({
    turn: saved.turn,
    evaluation,
    next_difficulty: nextDifficulty,
    turn_number: turnNumber,
    total_turns: saved.session.total_turns,
    is_last_turn: turnNumber >= saved.session.total_turns,
  });
}
