import { NextResponse } from "next/server";
import { getGuestIdReadOnly, getSessionUserId } from "@/lib/auth";
import { canAccessModule, getEffectiveTier, getQuotaStatus, readDb } from "@/lib/store";

export async function GET(req: Request) {
  const userId = await getSessionUserId();
  const guestId = await getGuestIdReadOnly();
  const forwardedIp =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const guestKey = `${guestId ?? "guest-anon"}:${forwardedIp}`;

  const db = readDb();
  const user = userId ? db.users.find((u) => u.id === userId) ?? null : null;
  const effectiveTier = getEffectiveTier(user);
  const quota = getQuotaStatus(db, user, guestKey);

  const ownCompleted = db.sessions
    .filter((s) => {
      if (s.status !== "COMPLETED") return false;
      if (user) return s.user_id === user.id;
      if (guestId) return s.guest_id === guestId;
      return false;
    })
    .sort((a, b) =>
      (b.completed_at ?? b.started_at).localeCompare(a.completed_at ?? a.started_at)
    );

  // Free tier sees 3 most recent sessions in history list per PRD Section 10
  const historyLimit =
    user && (effectiveTier !== "FREE" || user.role === "ADMIN") ? 50 : 3;
  const visibleHistory = ownCompleted.slice(0, historyLimit).map((sess) => {
    const turns = db.session_turns
      .filter((t) => t.session_id === sess.id)
      .sort((a, b) => a.turn_number - b.turn_number);
    return {
      ...sess,
      turns_count: turns.length,
      last_improvement: turns.at(-1)?.ai_evaluation.top_improvement ?? "",
    };
  });

  const avg = (nums: number[]) =>
    nums.length === 0
      ? null
      : Math.round(nums.reduce((sum, n) => sum + n, 0) / nums.length);

  const validAspectSessions = ownCompleted.filter((s) => s.aspect_averages);
  const competency =
    validAspectSessions.length === 0
      ? null
      : {
          relevance: avg(validAspectSessions.map((s) => s.aspect_averages!.relevance))!,
          structure_star: avg(
            validAspectSessions.map((s) => s.aspect_averages!.structure_star)
          )!,
          clarity: avg(validAspectSessions.map((s) => s.aspect_averages!.clarity))!,
          filler_control: avg(
            validAspectSessions.map((s) => s.aspect_averages!.filler_control)
          )!,
        };

  const modules = db.modules.map((m) => ({
    id: m.id,
    slug: m.slug,
    title: m.title,
    summary: m.summary,
    interviewer_role: m.interviewer_role,
    interviewer_initials: m.interviewer_initials,
    category: m.category,
    difficulty: m.difficulty,
    duration_minutes: m.duration_minutes,
    total_turns: m.total_turns,
    is_premium: m.is_premium,
    coming_soon: Boolean(m.coming_soon),
    accessible: canAccessModule(user, m),
  }));

  const adminMetrics =
    user?.role === "ADMIN"
      ? {
          total_users: db.users.length,
          total_sessions: db.sessions.length,
          completed_sessions: db.sessions.filter((s) => s.status === "COMPLETED").length,
          total_turns: db.session_turns.length,
          total_tokens_used: db.session_turns.reduce((sum, t) => sum + t.tokens_used, 0),
          paid_transactions: db.transactions.filter((t) => t.status === "PAID").length,
        }
      : null;

  return NextResponse.json({
    user: user
      ? {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
          tier: effectiveTier,
          pass_expires_at: user.pass_expires_at,
        }
      : null,
    quota,
    summary: {
      total_completed_sessions: ownCompleted.length,
      average_score: avg(
        ownCompleted
          .map((s) => s.total_score)
          .filter((n): n is number => typeof n === "number")
      ),
      history_truncated: ownCompleted.length > visibleHistory.length,
    },
    competency,
    history: visibleHistory,
    modules,
    admin_metrics: adminMetrics,
  });
}
