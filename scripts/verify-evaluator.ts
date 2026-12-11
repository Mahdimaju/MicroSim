import assert from "node:assert/strict";
import {
  computeAdaptiveAction,
  detectFillerWords,
  evaluateLocally,
  stepDifficulty,
} from "../lib/evaluator.ts";
import { SEED_MODULES } from "../lib/modules-seed.ts";

const hrdModule = SEED_MODULES[0];

// 1. Adaptive threshold boundaries
assert.equal(computeAdaptiveAction(80), "LEVEL_UP");
assert.equal(computeAdaptiveAction(95), "LEVEL_UP");
assert.equal(computeAdaptiveAction(79), "MAINTAIN");
assert.equal(computeAdaptiveAction(60), "MAINTAIN");
assert.equal(computeAdaptiveAction(59), "REINFORCE");
assert.equal(computeAdaptiveAction(20), "REINFORCE");

// 2. Difficulty ladder clamping
assert.equal(stepDifficulty("Pemula", "LEVEL_UP"), "Menengah");
assert.equal(stepDifficulty("Senior", "LEVEL_UP"), "Senior");
assert.equal(stepDifficulty("Pemula", "REINFORCE"), "Pemula");
assert.equal(stepDifficulty("Senior", "REINFORCE"), "Menengah");

// 3. Filler word detection
const fillers = detectFillerWords("Eee jadi kayaknya saya gitu sih, apa ya, anu.");
assert.ok(fillers.length >= 4, `Expected >=4 filler detections, got ${fillers.length}`);

// 4. Weak short answer triggers REINFORCE (<60)
const weakResult = evaluateLocally({
  module: hrdModule,
  questionText: hrdModule.initial_question,
  userText: "Eee saya fresh graduate gitu sih kayaknya belum ada pengalaman.",
  inputMode: "TEXT",
  turnNumber: 1,
});
assert.ok(
  weakResult.evaluation.scores.overall < 60,
  `Expected weak answer <60, got ${weakResult.evaluation.scores.overall}`
);
assert.equal(weakResult.evaluation.next_difficulty_action, "REINFORCE");

// 5. Structured STAR answer with metrics triggers LEVEL_UP (>=80)
const strongResult = evaluateLocally({
  module: hrdModule,
  questionText: hrdModule.initial_question,
  userText:
    "Saya lulusan Sistem Informasi dengan pengalaman magang 6 bulan sebagai analis operasional tim. Saat proyek rekap laporan mingguan melambat karena data 4 cabang tersebar, tanggung jawab saya memastikan laporan selesai sebelum rapat Senin. Saya membuat template validasi otomatis dan menyusun alur pengumpulan data bersama PIC cabang. Hasilnya waktu rekap turun dari 5 jam menjadi 90 menit dan akurasi target meningkat 30%. Kelemahan saya dulu terlalu panjang saat menjelaskan detail teknis, dan kini saya perbaiki dengan menyiapkan ringkasan 3 poin utama di awal agar mudah dipahami.",
  inputMode: "TEXT",
  turnNumber: 1,
});
assert.ok(
  strongResult.evaluation.scores.overall >= 80,
  `Expected strong STAR answer >=80, got ${strongResult.evaluation.scores.overall}`
);
assert.equal(strongResult.evaluation.next_difficulty_action, "LEVEL_UP");
assert.equal(strongResult.evaluation.filler_words_detected.length, 0);

console.log("OK: adaptive evaluator self-check passed", {
  weakScore: weakResult.evaluation.scores.overall,
  strongScore: strongResult.evaluation.scores.overall,
});
