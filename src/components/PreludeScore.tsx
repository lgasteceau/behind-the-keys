import { motion } from "framer-motion";
import type { PreludeMeasure } from "@/data/curriculum";
import { formatChordSymbol, formatMidi } from "@/lib/noteDisplay";
import { useReducedMotion } from "@/lib/useReducedMotion";
import { useMusicStore } from "@/store/useMusicStore";
import { HARMONIC_COLORS } from "./harmonicColors";

const STAFF_BOTTOM = 124;
const NATURAL_STEPS = [0, 0, 1, 1, 2, 3, 3, 4, 4, 5, 5, 6];
const staffY = (step: number) => STAFF_BOTTOM - step * 6;
const staffStep = (midi: number) => (Math.floor(midi / 12) - 5) * 7 + NATURAL_STEPS[midi % 12] - 2;
const roleLabels = { root: "Fondamentale", third: "Tierce", fifth: "Quinte", seventh: "Septième" } as const;

export function PreludeScore({ measure, previous, xRay }: {
  measure: PreludeMeasure;
  previous: PreludeMeasure | undefined;
  xRay: boolean;
}) {
  const notation = useMusicStore((state) => state.notation);
  const reducedMotion = useReducedMotion();
  const common = measure.notes.filter(({ midi }) => previous?.notes.some((note) => note.midi === midi));
  const commonMidis = new Set(common.map(({ midi }) => midi));
  const staffEnd = xRay ? 207 : 526;
  const transition = { duration: reducedMotion ? 0 : 0.24 };
  const notes = xRay ? measure.notes : measure.attacks;

  return (
    <div className="prelude-visual">
      <svg viewBox="0 0 550 178" role="img" aria-label={xRay
        ? `Accord plaqué ${measure.degree} · ${formatChordSymbol(measure.symbol, notation)} · ${measure.notes.map(({ midi }) => formatMidi(midi, notation)).join(", ")}`
        : `Attaques de l’arpège de la mesure ${measure.number}`}>
        <g stroke="var(--key-line)" vectorEffect="non-scaling-stroke">
          {[0, 2, 4, 6, 8].map((step) => (
            <line key={step} x1={24} x2={staffEnd} y1={staffY(step)} y2={staffY(step)} vectorEffect="non-scaling-stroke" />
          ))}
          <line x1={staffEnd} x2={staffEnd} y1={staffY(8)} y2={STAFF_BOTTOM} vectorEffect="non-scaling-stroke" />
        </g>
        <text x={31} y={124} fontSize={62} fill="var(--ink)" fontFamily="Apple Symbols, Noto Music, Segoe UI Symbol, serif">𝄞</text>
        {notes.map(({ midi, role }, index) => {
          const step = staffStep(midi);
          const y = staffY(step);
          const x = xRay ? 142 + (index > 0 && step - staffStep(notes[index - 1].midi) === 1 ? 12 : 0)
            : 96 + 26 * index + (index >= 8 ? 12 : 0);
          const color = xRay ? HARMONIC_COLORS[role] : "var(--ink)";
          const labelY = 148 - index * 28;
          const sourceIndex = xRay ? measure.attacks.findIndex((note) => note.midi === midi) : index;
          return (
            <motion.g key={sourceIndex} initial={false} animate={{ x, y }} transition={transition}>
              {xRay && (
                <>
                  <path d={`M 12 0 H ${209 - x} L ${247 - x} ${labelY - y} H ${273 - x}`}
                    fill="none" stroke={color} vectorEffect="non-scaling-stroke" />
                  <text x={285 - x} y={labelY - y} dominantBaseline="central" fill="var(--ink)" fontSize={17} className="font-mono">
                    {formatMidi(midi, notation)} · {roleLabels[role]}{commonMidis.has(midi) ? " · fixe" : ""}
                  </text>
                </>
              )}
              {step <= -2 && <line x1={-12} x2={12} y1={staffY(-2) - y} y2={staffY(-2) - y} stroke={color} vectorEffect="non-scaling-stroke" />}
              {xRay && commonMidis.has(midi) && <rect x={-10} y={-7} width={20} height={14} fill="var(--key-face)" stroke={color} vectorEffect="non-scaling-stroke" />}
              <ellipse rx={7} ry={4.5} transform="rotate(-16)" fill={color} />
              {!xRay && <line x1={6} x2={6} y1={-1} y2={-21} stroke={color} vectorEffect="non-scaling-stroke" />}
            </motion.g>
          );
        })}
      </svg>
      {xRay && (
        <p className="prelude-common">
          {previous ? `Notes immobiles depuis la mesure ${previous.number} · ${common.map(({ midi }) => formatMidi(midi, notation)).join(", ") || "Aucune"}`
            : "Mesure 1 · point de départ"}
        </p>
      )}
    </div>
  );
}
