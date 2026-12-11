import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { getSessionUserId } from "@/lib/auth";
import { canAccessModule, mutateDb, readDb } from "@/lib/store";
import type { Difficulty, ModuleCategory, ModuleRecord } from "@/lib/types";

export async function GET() {
  const db = readDb();
  const userId = await getSessionUserId();
  const user = userId ? db.users.find((u) => u.id === userId) ?? null : null;

  const modules = db.modules.map((mod) => ({
    ...mod,
    accessible: canAccessModule(user, mod),
  }));

  return NextResponse.json({ modules });
}

export async function POST(req: Request) {
  const userId = await getSessionUserId();
  const db = readDb();
  const user = userId ? db.users.find((u) => u.id === userId) ?? null : null;

  if (!user || user.role !== "ADMIN") {
    return NextResponse.json(
      { error: "Akses ditolak. Hanya akun admin yang dapat mengubah modul." },
      { status: 403 }
    );
  }

  let body: {
    id?: string;
    slug?: string;
    title?: string;
    summary?: string;
    interviewer_role?: string;
    category?: ModuleCategory;
    difficulty?: Difficulty;
    is_premium?: boolean;
    system_prompt?: string;
    initial_question?: string;
    star_hint?: string;
    keywords?: string[];
  };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Payload JSON tidak valid." }, { status: 400 });
  }

  // Update existing module if id is supplied
  if (body.id) {
    const updated = mutateDb((state) => {
      const target = state.modules.find((m) => m.id === body.id);
      if (!target) return null;
      if (typeof body.title === "string" && body.title.trim()) {
        target.title = body.title.trim();
      }
      if (typeof body.summary === "string" && body.summary.trim()) {
        target.summary = body.summary.trim();
      }
      if (typeof body.is_premium === "boolean") {
        target.is_premium = body.is_premium;
      }
      if (typeof body.system_prompt === "string" && body.system_prompt.trim()) {
        target.system_prompt = body.system_prompt.trim();
      }
      if (typeof body.initial_question === "string" && body.initial_question.trim()) {
        target.initial_question = body.initial_question.trim();
      }
      if (typeof body.star_hint === "string" && body.star_hint.trim()) {
        target.rubric_schema.star_hint = body.star_hint.trim();
      }
      if (body.difficulty) {
        target.difficulty = body.difficulty;
      }
      return target;
    });

    if (!updated) {
      return NextResponse.json({ error: "Modul tidak ditemukan." }, { status: 404 });
    }
    return NextResponse.json({ module: updated });
  }

  // Create new module
  const title = (body.title ?? "").trim();
  const initialQuestion = (body.initial_question ?? "").trim();
  if (title.length < 4 || initialQuestion.length < 12) {
    return NextResponse.json(
      { error: "Judul (min. 4 karakter) dan pertanyaan pembuka (min. 12 karakter) wajib diisi." },
      { status: 400 }
    );
  }

  const slug =
    (body.slug ?? "")
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, "-")
      .replace(/^-|-$/g, "") ||
    title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");

  const roleText = (body.interviewer_role ?? "Pewawancara").trim();
  const initials = roleText
    .split(/\s+/)
    .map((w) => w[0] ?? "")
    .join("")
    .slice(0, 2)
    .toUpperCase() || "PW";

  const created = mutateDb((state) => {
    if (state.modules.some((m) => m.slug === slug)) return null;
    const mod: ModuleRecord = {
      id: `mod-${crypto.randomUUID().slice(0, 8)}`,
      slug,
      title,
      summary:
        (body.summary ?? "").trim() ||
        "Latihan simulasi adaptif dengan penilaian rubrik STAR otomatis.",
      interviewer_role: roleText,
      interviewer_initials: initials,
      category: body.category ?? "INTERVIEW",
      difficulty: body.difficulty ?? "Pemula",
      duration_minutes: 6,
      total_turns: 4,
      is_premium: Boolean(body.is_premium),
      system_prompt:
        (body.system_prompt ?? "").trim() ||
        `Kamu adalah ${roleText} yang menilai relevansi, struktur STAR, dan kejelasan kandidat.`,
      initial_question: initialQuestion,
      rubric_schema: {
        keywords:
          Array.isArray(body.keywords) && body.keywords.length > 0
            ? body.keywords
            : ["pengalaman", "tindakan", "hasil", "tim", "target"],
        star_hint:
          (body.star_hint ?? "").trim() ||
          "Gunakan urutan Situasi, Tugas, Aksi spesifik, dan Hasil terukur.",
        ideal_example:
          "Jelaskan konteks singkat, peran spesifikmu, tindakan konkret yang dilakukan, lalu tutup dengan hasil terukur.",
        followups: {
          LEVEL_UP: [
            "Hasil terukur apa yang membuktikan tindakanmu berhasil, dan bagaimana jika kondisinya dua kali lebih kompleks?",
          ],
          MAINTAIN: [
            "Bisa ceritakan tantangan paling sulit saat menjalankan langkah tersebut?",
          ],
          REINFORCE: [
            "Coba ringkas ulang jawabanmu dalam 3 kalimat: situasi awal, tindakan utamamu, dan hasil akhirnya.",
          ],
        },
      },
      created_at: new Date().toISOString(),
    };
    state.modules.push(mod);
    return mod;
  });

  if (!created) {
    return NextResponse.json(
      { error: "Slug modul sudah dipakai. Gunakan judul atau slug lain." },
      { status: 409 }
    );
  }

  return NextResponse.json({ module: created }, { status: 201 });
}
