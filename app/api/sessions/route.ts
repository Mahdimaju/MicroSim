import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { getOrCreateGuestId, getSessionUserId } from "@/lib/auth";
import { canAccessModule, consumeDailyQuota, mutateDb } from "@/lib/store";
import type { Difficulty, SessionRecord } from "@/lib/types";

const VALID_DIFFICULTIES: Difficulty[] = ["Pemula", "Menengah", "Senior"];

export async function POST(req: Request) {
  let body: {
    module_id?: string;
    slug?: string;
    difficulty?: Difficulty;
    total_turns?: number;
  };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: "Payload sesi tidak valid." },
      { status: 400 }
    );
  }

  const userId = await getSessionUserId();
  const { guestId } = await getOrCreateGuestId();
  const forwardedIp =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const guestRateKey = `${guestId}:${forwardedIp}`;

  const result = mutateDb((db) => {
    const user = userId ? db.users.find((u) => u.id === userId) ?? null : null;
    const mod = db.modules.find(
      (m) =>
        (body.module_id && m.id === body.module_id) ||
        (body.slug && m.slug === body.slug)
    );
    if (!mod) {
      return { status: 404 as const, error: "Modul simulasi tidak ditemukan." };
    }
    if (mod.coming_soon) {
      return {
        status: 400 as const,
        error: "Modul ini dijadwalkan untuk rilis Fase 2 dan belum dapat dimulai.",
      };
    }
    if (!canAccessModule(user, mod)) {
      return {
        status: 403 as const,
        error:
          "Modul ini khusus pengguna Paket Siap Kerja (30-Day Pass) atau Pro Bulanan.",
        code: "UPGRADE_REQUIRED" as const,
      };
    }

    const quota = consumeDailyQuota(db, user, guestRateKey);
    if (!quota.allowed) {
      return {
        status: 429 as const,
        error: `Kuota latihan harian tercapai (${quota.used}/${quota.limit} sesi hari ini). Masuk atau tingkatkan paket untuk kuota lebih besar.`,
        code: "QUOTA_EXCEEDED" as const,
      };
    }

    const chosenDifficulty =
      body.difficulty && VALID_DIFFICULTIES.includes(body.difficulty)
        ? body.difficulty
        : mod.difficulty;

    const totalTurns =
      typeof body.total_turns === "number" && body.total_turns >= 1 && body.total_turns <= 5
        ? Math.floor(body.total_turns)
        : mod.total_turns;

    const session: SessionRecord = {
      id: `sess-${crypto.randomUUID()}`,
      user_id: user ? user.id : null,
      guest_id: user ? null : guestId,
      module_id: mod.id,
      module_slug: mod.slug,
      module_title: mod.title,
      status: "IN_PROGRESS",
      current_difficulty: chosenDifficulty,
      current_question: mod.initial_question,
      total_turns: totalTurns,
      total_score: null,
      aspect_averages: null,
      started_at: new Date().toISOString(),
      completed_at: null,
    };

    db.sessions.push(session);
    return {
      status: 201 as const,
      session,
      module: mod,
      quota,
    };
  });

  if ("error" in result) {
    return NextResponse.json(
      { error: result.error, code: "code" in result ? result.code : undefined },
      { status: result.status }
    );
  }

  return NextResponse.json(
    {
      session: result.session,
      module: {
        id: result.module.id,
        slug: result.module.slug,
        title: result.module.title,
        interviewer_role: result.module.interviewer_role,
        interviewer_initials: result.module.interviewer_initials,
        star_hint: result.module.rubric_schema.star_hint,
      },
      quota: result.quota,
    },
    { status: 201 }
  );
}
