"use client";

import Link from "next/link";

export interface CompetencyScores {
  relevance: number;
  structure_star: number;
  clarity: number;
  filler_control: number;
}

const AXES: Array<{
  key: keyof CompetencyScores;
  label: string;
  advice: string;
}> = [
  {
    key: "relevance",
    label: "Relevansi",
    advice:
      "Jawab inti pertanyaan di kalimat pertama sebelum masuk ke latar belakang cerita.",
  },
  {
    key: "structure_star",
    label: "Struktur STAR",
    advice:
      "Pastikan setiap cerita memuat Situasi, Tugas, Aksi pribadi, dan Hasil terukur.",
  },
  {
    key: "clarity",
    label: "Kejelasan",
    advice:
      "Pecah jawaban menjadi 3 sampai 5 kalimat ringkas agar alurnya mudah diikuti.",
  },
  {
    key: "filler_control",
    label: "Minim Filler Words",
    advice:
      "Ganti kata pengisi (eee, kayak, gitu) dengan jeda diam singkat saat berpikir.",
  },
];

function barColor(score: number): { fill: string; text: string; tag: string } {
  if (score >= 80) return { fill: "#166534", text: "text-[#166534]", tag: "Kuat" };
  if (score >= 60) return { fill: "#92400e", text: "text-[#92400e]", tag: "Cukup" };
  return { fill: "#b91c1c", text: "text-[#b91c1c]", tag: "Prioritas" };
}

export function CompetencyChart({
  competency,
}: {
  competency: CompetencyScores | null;
}) {
  if (!competency) {
    return (
      <div className="studio-panel p-6 space-y-4">
        <div className="space-y-1">
          <p className="font-numeric text-xs font-bold text-ink-muted">
            GRAFIK KOMPETENSI
          </p>
          <h2 className="text-xl font-bold text-ink">
            Aspek wawancara mana yang perlu kamu latih lebih dulu?
          </h2>
        </div>
        <div className="p-5 rounded-[8px] border-[1.5px] border-dashed border-ink bg-paper space-y-3">
          <p className="text-sm text-ink leading-relaxed">
            Belum ada sesi simulasi yang selesai. Selesaikan minimal 1 sesi untuk melihat pemetaan skor Relevansi, Struktur STAR, Kejelasan, dan Minim Filler Words.
          </p>
          <Link
            href="/play/wawancara-hrd-perkenalan"
            className="studio-btn-primary text-sm"
          >
            Mulai Sesi Pertama (Gratis)
          </Link>
        </div>
      </div>
    );
  }

  // Find lowest aspect to give a concrete next-step recommendation
  const weakest = AXES.reduce((min, cur) =>
    competency[cur.key] < competency[min.key] ? cur : min
  );

  // Build 4-axis radar polygon coordinates (center 110,110, max radius 76)
  const cx = 110;
  const cy = 110;
  const maxR = 76;
  const angles = [-Math.PI / 2, 0, Math.PI / 2, Math.PI];
  const radarPoints = AXES.map((axis, idx) => {
    const ratio = Math.max(0.15, competency[axis.key] / 100);
    const x = cx + Math.cos(angles[idx]) * maxR * ratio;
    const y = cy + Math.sin(angles[idx]) * maxR * ratio;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(" ");

  return (
    <section className="studio-panel-lifted p-5 sm:p-6 space-y-5">
      <div className="space-y-1">
        <p className="font-numeric text-xs font-bold text-ink-muted">
          PETA KOMPETENSI DARI SESI SELESAI
        </p>
        <h2 className="text-xl font-bold text-ink">
          Aspek wawancara mana yang skornya paling perlu diperbaiki?
        </h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        {/* Radar SVG visualization (zero-dependency, WCAG 3:1 verified strokes) */}
        <div className="lg:col-span-5 flex justify-center">
          <svg
            viewBox="0 0 220 220"
            width="220"
            height="220"
            role="img"
            aria-label={`Grafik radar kompetensi: Relevansi ${competency.relevance}, Struktur STAR ${competency.structure_star}, Kejelasan ${competency.clarity}, Minim Filler Words ${competency.filler_control}`}
            className="w-52 h-52 sm:w-56 sm:h-56 overflow-visible"
          >
            {[0.25, 0.5, 0.75, 1].map((ring) => {
              const pts = angles
                .map((a) => {
                  const x = cx + Math.cos(a) * maxR * ring;
                  const y = cy + Math.sin(a) * maxR * ring;
                  return `${x.toFixed(1)},${y.toFixed(1)}`;
                })
                .join(" ");
              return (
                <polygon
                  key={ring}
                  points={pts}
                  fill="none"
                  stroke="#6e6b63"
                  strokeWidth="1"
                />
              );
            })}

            {angles.map((a, idx) => (
              <line
                key={idx}
                x1={cx}
                y1={cy}
                x2={cx + Math.cos(a) * maxR}
                y2={cy + Math.sin(a) * maxR}
                stroke="#6e6b63"
                strokeWidth="1"
              />
            ))}

            <polygon
              points={radarPoints}
              fill="rgba(29, 78, 216, 0.22)"
              stroke="#1d4ed8"
              strokeWidth="2.5"
            />

            {AXES.map((axis, idx) => {
              const ratio = Math.max(0.15, competency[axis.key] / 100);
              const x = cx + Math.cos(angles[idx]) * maxR * ratio;
              const y = cy + Math.sin(angles[idx]) * maxR * ratio;
              return (
                <circle
                  key={axis.key}
                  cx={x}
                  cy={y}
                  r="4.5"
                  fill="#1d4ed8"
                  stroke="#141413"
                  strokeWidth="1.5"
                />
              );
            })}

            <text x="110" y="20" textAnchor="middle" fontSize="11" fontWeight="700" fill="#141413">
              Relevansi
            </text>
            <text x="200" y="114" textAnchor="middle" fontSize="11" fontWeight="700" fill="#141413">
              STAR
            </text>
            <text x="110" y="208" textAnchor="middle" fontSize="11" fontWeight="700" fill="#141413">
              Kejelasan
            </text>
            <text x="18" y="114" textAnchor="middle" fontSize="11" fontWeight="700" fill="#141413">
              Filler
            </text>
          </svg>
        </div>

        {/* Accessible numeric bars */}
        <div className="lg:col-span-7 space-y-3.5">
          {AXES.map((axis) => {
            const val = competency[axis.key];
            const style = barColor(val);
            return (
              <div key={axis.key} className="space-y-1">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-semibold text-ink">{axis.label}</span>
                  <span className={`font-numeric font-bold ${style.text}`}>
                    {val}/100 ({style.tag})
                  </span>
                </div>
                <div className="h-3 w-full rounded-[4px] border border-ink bg-paper overflow-hidden">
                  <div
                    className="h-full"
                    style={{
                      width: `${val}%`,
                      backgroundColor: style.fill,
                    }}
                  />
                </div>
              </div>
            );
          })}

          <div className="pt-2 p-3.5 rounded-[8px] border-[1.5px] border-ink bg-paper">
            <p className="font-numeric text-xs font-bold text-accent">
              FOKUS LATIHAN BERIKUTNYA: {weakest.label.toUpperCase()} (
              {competency[weakest.key]}/100)
            </p>
            <p className="text-sm text-ink mt-1 leading-relaxed">
              {weakest.advice}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
