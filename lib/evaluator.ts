import type {
  AdaptiveAction,
  AiEvaluation,
  Difficulty,
  InputMode,
  ModuleRecord,
} from "./types";

const FILLER_PATTERNS: Array<{ label: string; regex: RegExp }> = [
  { label: "eee", regex: /\b(e{2,}|ehh+)\b/gi },
  { label: "emm", regex: /\b(em+|umm+|hmm+)\b/gi },
  { label: "anu", regex: /\banu\b/gi },
  { label: "kayak", regex: /\bkayak(nya)?\b/gi },
  { label: "gitu", regex: /\b(gitu|begitu\s+sih)\b/gi },
  { label: "apa ya", regex: /\bapa\s+ya\b/gi },
  { label: "maksudnya", regex: /\bmaksudnya\b/gi },
  { label: "sebenernya", regex: /\bseben(e|a)rnya\b/gi },
  { label: "sih", regex: /\bsih\b/gi },
];

const SITUATION_RE =
  /\b(saat|ketika|waktu|kemarin|bulan|tahun|proyek|magang|kampus|kantor|divisi|tim|acara|semester)\b/i;
const TASK_RE =
  /\b(tugas|tanggung jawab|target|diminta|harus|tujuan|peran|masalah|hambatan|tenggat|fokus)\b/i;
const ACTION_RE =
  /\b(saya\s+(membuat|mengajak|menyusun|menguji|memperbaiki|melakukan|menginisiasi|membagi|mengecek|menyiapkan|menganalisis|berdiskusi|mengubah|memprioritaskan|menghubungi)|langkah|solusi|strategi|pendekatan|metode)\b/i;
const RESULT_RE =
  /\b(hasilnya|akhirnya|dampaknya|berhasil|turun|naik|meningkat|selesai|tepat waktu|lancar|tercapai|efisien|\d+\s*(%|persen|jam|menit|hari|minggu|bulan|juta|orang|peserta|cabang))\b/i;

export function computeAdaptiveAction(overallScore: number): AdaptiveAction {
  if (overallScore >= 80) return "LEVEL_UP";
  if (overallScore >= 60) return "MAINTAIN";
  return "REINFORCE";
}

export function stepDifficulty(
  current: Difficulty,
  action: AdaptiveAction
): Difficulty {
  const ladder: Difficulty[] = ["Pemula", "Menengah", "Senior"];
  const idx = ladder.indexOf(current);
  if (action === "LEVEL_UP") return ladder[Math.min(ladder.length - 1, idx + 1)];
  if (action === "REINFORCE") return ladder[Math.max(0, idx - 1)];
  return current;
}

export function detectFillerWords(text: string): string[] {
  const detected: string[] = [];
  for (const item of FILLER_PATTERNS) {
    const matches = text.match(item.regex);
    if (matches && matches.length > 0) {
      detected.push(matches.length > 1 ? `${item.label} (${matches.length}x)` : item.label);
    }
  }
  return detected;
}

function clampScore(value: number): number {
  return Math.max(15, Math.min(98, Math.round(value)));
}

function pickFollowupQuestion(
  mod: ModuleRecord,
  action: AdaptiveAction,
  turnNumber: number
): string {
  const pool = mod.rubric_schema.followups[action];
  if (!pool || pool.length === 0) {
    return "Bisa jelaskan satu dampak terukur paling penting dari langkah yang kamu sebutkan tadi?";
  }
  return pool[(turnNumber - 1) % pool.length];
}

export function evaluateLocally(params: {
  module: ModuleRecord;
  questionText: string;
  userText: string;
  inputMode: InputMode;
  turnNumber: number;
}): { evaluation: AiEvaluation; tokensUsed: number } {
  const cleanText = params.userText.trim();
  const words = cleanText.split(/\s+/).filter(Boolean);
  const wordCount = words.length;
  const lower = cleanText.toLowerCase();

  // 1. Relevance score against module keywords + question overlap
  const keywords = params.module.rubric_schema.keywords;
  const keywordHits = keywords.filter((kw) => lower.includes(kw.toLowerCase())).length;
  const questionTerms = params.questionText
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, "")
    .split(/\s+/)
    .filter((w) => w.length >= 5);
  const questionHits = questionTerms.filter((w) => lower.includes(w)).length;

  let relevance = 42 + keywordHits * 10 + Math.min(18, questionHits * 4);
  if (wordCount < 10) relevance = Math.min(relevance, 44);
  else if (wordCount < 20) relevance = Math.min(relevance, 64);

  // 2. STAR structure score (Situation, Task, Action, Result + quantitative metric)
  const hasSituation = SITUATION_RE.test(cleanText);
  const hasTask = TASK_RE.test(cleanText);
  const hasAction = ACTION_RE.test(cleanText);
  const hasResult = RESULT_RE.test(cleanText);
  const hasNumbers = /\d+/.test(cleanText);

  let structureStar =
    26 +
    (hasSituation ? 16 : 0) +
    (hasTask ? 14 : 0) +
    (hasAction ? 20 : 0) +
    (hasResult ? 16 : 0) +
    (hasNumbers ? 6 : 0);
  if (wordCount < 12) structureStar = Math.min(structureStar, 40);

  // 3. Clarity & conciseness + filler word penalty
  const fillers = detectFillerWords(cleanText);
  const totalFillerPenalty = fillers.length * 6;
  const sentenceCount = cleanText
    .split(/[.!?]+/)
    .map((s) => s.trim())
    .filter(Boolean).length;

  let clarity = 72;
  if (wordCount < 12) clarity -= 24;
  else if (wordCount >= 28 && wordCount <= 160) clarity += 14;
  else if (wordCount > 190) clarity -= 10;
  if (sentenceCount >= 2) clarity += 6;
  clarity -= totalFillerPenalty;

  const scores = {
    relevance: clampScore(relevance),
    structure_star: clampScore(structureStar),
    clarity: clampScore(clarity),
    overall: 0,
  };
  scores.overall = clampScore(
    scores.relevance * 0.35 + scores.structure_star * 0.4 + scores.clarity * 0.25
  );

  const nextAction = computeAdaptiveAction(scores.overall);
  const nextQuestion = pickFollowupQuestion(params.module, nextAction, params.turnNumber);

  // Build single highest-impact improvement based on weakest dimension
  let topImprovement: string;
  if (wordCount < 15) {
    topImprovement =
      "Jawaban masih terlalu singkat untuk dinilai utuh. Kembangkan menjadi 3 sampai 4 kalimat dengan menyebutkan konteks kejadian, tindakan spesifikmu, dan hasil akhirnya.";
  } else if (!hasResult) {
    topImprovement =
      "Tutup jawaban dengan hasil yang terukur (misalnya persentase peningkatan, waktu yang dihemat, atau keputusan akhir tim). Penutup berbasis dampak membuat pewawancara langsung melihat nilaimu.";
  } else if (!hasAction) {
    topImprovement =
      "Perjelas tindakan spesifik yang kamu lakukan sendiri menggunakan kata kerja aktif, bukan hanya menjelaskan situasi secara umum. Pewawancara ingin mendengar kontribusi pribadimu.";
  } else if (fillers.length >= 2) {
    topImprovement = `Kurangi kata pengisi (${fillers.slice(0, 3).join(", ")}) dengan memberi jeda diam setengah detik sebelum kalimat berikutnya. Jeda singkat membuat penyampaian terdengar lebih tenang dan meyakinkan.`;
  } else if (scores.relevance < 75) {
    topImprovement =
      "Kaitkan jawaban lebih langsung ke inti pertanyaan dan peran yang dilamar. Mulai kalimat pertama dengan menjawab poin utama sebelum masuk ke cerita pendukung.";
  } else {
    topImprovement =
      "Struktur STAR dan kejelasan sudah kuat. Untuk mendorong ke level senior, tambahkan perbandingan kondisi sebelum dan sesudah aksimu serta pelajaran yang kamu terapkan ke proyek berikutnya.";
  }

  return {
    evaluation: {
      transcript: cleanText,
      scores,
      filler_words_detected: fillers,
      top_improvement: topImprovement,
      ideal_answer_example: params.module.rubric_schema.ideal_example,
      next_difficulty_action: nextAction,
      next_question: nextQuestion,
      evaluation_engine: "local_rubric",
    },
    tokensUsed: 0,
  };
}

// Optional live Gemini 2.5 Flash evaluator when GEMINI_API_KEY is configured
export async function evaluateTurn(params: {
  module: ModuleRecord;
  questionText: string;
  currentDifficulty: Difficulty;
  userText: string;
  inputMode: InputMode;
  turnNumber: number;
  audioBuffer?: Buffer;
  audioMimeType?: string;
}): Promise<{ evaluation: AiEvaluation; tokensUsed: number }> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    const fallbackText =
      params.userText.trim() ||
      "Saya sudah mencoba menjawab pertanyaan sesuai pengalaman saya sebelumnya.";
    return evaluateLocally({
      module: params.module,
      questionText: params.questionText,
      userText: fallbackText,
      inputMode: params.inputMode,
      turnNumber: params.turnNumber,
    });
  }

  try {
    const parts: Array<Record<string, unknown>> = [
      {
        text: [
          params.module.system_prompt,
          `Level saat ini: ${params.currentDifficulty}.`,
          `Giliran ke-${params.turnNumber} dari ${params.module.total_turns}.`,
          `Pertanyaan pewawancara: "${params.questionText}"`,
          params.userText
            ? `Jawaban kandidat (teks/transkrip awal): "${params.userText}"`
            : "Transkripkan audio kandidat dalam Bahasa Indonesia lalu evaluasi.",
          "Nilai jujur 0-100 untuk relevance, structure_star, clarity, dan overall.",
          "Aturan adaptif wajib: overall >= 80 -> LEVEL_UP, 60-79 -> MAINTAIN, < 60 -> REINFORCE.",
          "Balas hanya JSON valid tanpa em dash.",
        ].join("\n"),
      },
    ];

    if (params.audioBuffer && params.audioMimeType) {
      parts.push({
        inlineData: {
          mimeType: params.audioMimeType,
          data: params.audioBuffer.toString("base64"),
        },
      });
    }

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ role: "user", parts }],
          generationConfig: {
            responseMimeType: "application/json",
            responseSchema: {
              type: "OBJECT",
              properties: {
                transcript: { type: "STRING" },
                scores: {
                  type: "OBJECT",
                  properties: {
                    relevance: { type: "INTEGER" },
                    structure_star: { type: "INTEGER" },
                    clarity: { type: "INTEGER" },
                    overall: { type: "INTEGER" },
                  },
                  required: ["relevance", "structure_star", "clarity", "overall"],
                },
                filler_words_detected: {
                  type: "ARRAY",
                  items: { type: "STRING" },
                },
                top_improvement: { type: "STRING" },
                ideal_answer_example: { type: "STRING" },
                next_difficulty_action: {
                  type: "STRING",
                  enum: ["LEVEL_UP", "MAINTAIN", "REINFORCE"],
                },
                next_question: { type: "STRING" },
              },
              required: [
                "transcript",
                "scores",
                "filler_words_detected",
                "top_improvement",
                "ideal_answer_example",
                "next_difficulty_action",
                "next_question",
              ],
            },
          },
        }),
      }
    );

    if (!res.ok) {
      throw new Error(`Gemini HTTP ${res.status}`);
    }

    const payload = (await res.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
      usageMetadata?: { totalTokenCount?: number };
    };
    const rawJson = payload.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawJson) throw new Error("Empty Gemini JSON");

    const parsed = JSON.parse(rawJson) as Omit<AiEvaluation, "evaluation_engine">;
    const normalizedOverall = clampScore(parsed.scores.overall);
    const enforcedAction = computeAdaptiveAction(normalizedOverall);

    return {
      evaluation: {
        transcript: parsed.transcript || params.userText,
        scores: {
          relevance: clampScore(parsed.scores.relevance),
          structure_star: clampScore(parsed.scores.structure_star),
          clarity: clampScore(parsed.scores.clarity),
          overall: normalizedOverall,
        },
        filler_words_detected: Array.isArray(parsed.filler_words_detected)
          ? parsed.filler_words_detected
          : [],
        top_improvement: parsed.top_improvement.replace(/—/g, ","),
        ideal_answer_example: parsed.ideal_answer_example.replace(/—/g, ","),
        next_difficulty_action: enforcedAction,
        next_question: parsed.next_question.replace(/—/g, ","),
        evaluation_engine: "gemini",
      },
      tokensUsed: payload.usageMetadata?.totalTokenCount ?? 0,
    };
  } catch {
    // Graceful fallback so users never lose a turn if Gemini times out or key is invalid
    const fallbackText =
      params.userText.trim() ||
      "Rekaman audio diterima tetapi layanan AI eksternal tidak merespons; silakan coba mode teks.";
    return evaluateLocally({
      module: params.module,
      questionText: params.questionText,
      userText: fallbackText,
      inputMode: params.inputMode,
      turnNumber: params.turnNumber,
    });
  }
}
