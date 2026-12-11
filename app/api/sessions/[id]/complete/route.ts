import { NextResponse } from "next/server";
import { getGuestIdReadOnly, getSessionUserId } from "@/lib/auth";
import { mutateDb } from "@/lib/store";

export async function POST(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id: sessionId } = await context.params;
  const userId = await getSessionUserId();
  const guestId = await getGuestIdReadOnly();

  const result = mutateDb((db) => {
    const session = db.sessions.find((s) => s.id === sessionId);
    if (!session) {
      return { status: 404 as const, error: "Sesi tidak ditemukan." };
    }

    const ownsAsUser = Boolean(userId && session.user_id === userId);
    const ownsAsGuest = Boolean(guestId && session.guest_id === guestId);
    if (!ownsAsUser && !ownsAsGuest) {
      return {
        status: 403 as const,
        error: "Kamu tidak memiliki akses ke sesi ini.",
      };
    }

    const turns = db.session_turns
      .filter((t) => t.session_id === session.id)
      .sort((a, b) => a.turn_number - b.turn_number);

    if (turns.length === 0) {
      return {
        status: 400 as const,
        error: "Belum ada jawaban yang dikirim pada sesi ini.",
      };
    }

    const avg = (nums: number[]) =>
      Math.round(nums.reduce((sum, n) => sum + n, 0) / nums.length);

    const relevance = avg(turns.map((t) => t.ai_evaluation.scores.relevance));
    const structureStar = avg(
      turns.map((t) => t.ai_evaluation.scores.structure_star)
    );
    const clarity = avg(turns.map((t) => t.ai_evaluation.scores.clarity));
    // Minim Filler Words score derived directly from detected filler count per turn
    const fillerControl = avg(
      turns.map((t) =>
        Math.max(25, 100 - t.ai_evaluation.filler_words_detected.length * 14)
      )
    );
    const totalScore = avg(turns.map((t) => t.ai_evaluation.scores.overall));

    session.status = "COMPLETED";
    session.total_score = totalScore;
    session.aspect_averages = {
      relevance,
      structure_star: structureStar,
      clarity,
      filler_control: fillerControl,
    };
    session.completed_at = session.completed_at ?? new Date().toISOString();

    return {
      status: 200 as const,
      session,
      turns,
    };
  });

  if ("error" in result) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }

  return NextResponse.json({
    session: result.session,
    turns: result.turns,
  });
}
