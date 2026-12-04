import { motion } from "framer-motion";
import type { HarmonicRole, IdentifiedChord } from "@/lib/musicTheory";
import { formatPitch } from "@/lib/noteDisplay";
import { useReducedMotion } from "@/lib/useReducedMotion";
import { useMusicStore } from "@/store/useMusicStore";
import { HARMONIC_COLORS } from "./harmonicColors";

const PITCHES = [
  ["C", 0, "1"], ["D♭", 1, "♭2"], ["D", 1, "2"], ["E♭", 2, "♭3"],
  ["E", 2, "3"], ["F", 3, "4"], ["G♭", 4, "♭5"], ["G", 4, "5"],
  ["A♭", 5, "♭6"], ["A", 5, "6"], ["B♭", 6, "♭7"], ["B", 6, "7"],
] as const;
const LETTERS = ["C", "D", "E", "F", "G", "A", "B"];
const NATURALS = [0, 2, 4, 5, 7, 9, 11];
const ACCIDENTALS = ["♭♭", "♭", "", "♯", "♯♯"];
const ROLE_STEPS = { root: 0, third: 2, fifth: 4, seventh: 6 };
const LIVE_ROLES = {
  root: ["Fondamentale", "Fond."],
  third: ["Tierce", "Tierce"],
  fifth: ["Quinte", "Quinte"],
  seventh: ["Septième", "Sept."],
} as const;
const ROLE_LABELS = { root: "Root", third: "3rd", fifth: "5th", seventh: "7th" } as const;
const STAFF_LINES = [0, 2, 4, 6, 8];
const CLEFS = {
  treble: { bottom: 30, glyph: "𝄞", label: "clé de Sol", x: 28, y: 150, size: 78 },
  bass: { bottom: 18, glyph: "𝄢", label: "clé de Fa", x: 30, y: 136, size: 75 },
} as const;

function staffY(step: number) {
  return 150 - 8 * step;
}

function ledgerSteps(step: number) {
  const count = Math.max(0, Math.floor(-step / 2), Math.floor((step - 8) / 2));
  return Array.from({ length: count }, (_, index) => step < 0 ? -2 * (index + 1) : 10 + 2 * index);
}

type ScoreNote = { midi: number; role?: HarmonicRole };

type ScoreHarmony = Pick<IdentifiedChord, "root" | "symbol">;

function spellPitch({ midi, role }: ScoreNote, harmony?: ScoreHarmony) {
  const pitchClass = midi % 12;
  if (harmony && role) {
    // Thirds, fifths and sevenths keep their staff letter across accidentals.
    const letter = (LETTERS.indexOf(harmony.symbol[0]) + ROLE_STEPS[role]) % LETTERS.length;
    const natural = NATURALS[letter];
    const accidental = (pitchClass - natural + 18) % 12 - 6;
    const octave = (midi - natural - accidental) / 12 - 1;
    return { name: LETTERS[letter], accidental: ACCIDENTALS[accidental + 2], letter, octave };
  }

  const [name, letter] = PITCHES[pitchClass];
  return { name, accidental: name.endsWith("♭") ? "♭" : "", letter, octave: Math.floor(midi / 12) - 1 };
}

export function Score({ notes, xRay, harmony }: {
  notes: readonly ScoreNote[];
  xRay: boolean;
  harmony?: ScoreHarmony;
}) {
  const notation = useMusicStore((state) => state.notation);
  const reducedMotion = useReducedMotion();
  if (notes.length === 0) return null;

  const pitches = notes.map((note) => {
    const { midi, role } = note;
    const { name, accidental, letter, octave } = spellPitch(note, harmony);
    const degree = PITCHES[(midi % 12 - (harmony?.root ?? 0) + 12) % 12][2];
    const fullName = harmony ? name + accidental : name;
    return { midi, role, name: formatPitch(fullName + octave, notation), degree, accidental, step: octave * 7 + letter };
  });
  const referenceLabel = harmony ? "depuis la fondamentale" : `par rapport à ${formatPitch("C", notation)}`;

  const ledgerCount = (bottom: number) =>
    pitches.reduce((total, pitch) => total + ledgerSteps(pitch.step - bottom).length, 0);
  const clef = ledgerCount(CLEFS.bass.bottom) < ledgerCount(CLEFS.treble.bottom) ? CLEFS.bass : CLEFS.treble;
  const stemUp = (pitches[1] ?? pitches[0]).step < clef.bottom + 4;
  const headX = xRay ? 154 : 224;
  const staffEnd = xRay ? 201 : 424;
  const stemX = headX + (stemUp ? 9 : -9);
  const firstY = staffY(pitches[0].step - clef.bottom);
  const lastY = staffY(pitches[pitches.length - 1].step - clef.bottom);
  const transition = { duration: reducedMotion ? 0 : 0.24, ease: [0.16, 1, 0.3, 1] as const };
  const noteLabels = pitches.map(({ name, role, degree }) =>
    xRay && role ? `${name}, ${harmony ? LIVE_ROLES[role][0] : ROLE_LABELS[role]}, degré ${degree} ${referenceLabel}` : name,
  );
  const label = `Portée en ${clef.label} : ${noteLabels.join(", ")}`;
  const minY = Math.min(0, lastY - (stemUp ? 42 : 16));
  const maxY = Math.max(218, firstY + (stemUp ? 16 : 42));
  const badges = [...new Set(pitches.flatMap(({ role }) => role ? [role] : []))];

  return (
    <svg viewBox={`0 ${minY} 448 ${maxY - minY}`} className="block size-full" role="img" aria-label={label}>
      <g stroke="var(--key-line)" strokeWidth="1">
        {STAFF_LINES.map((step) => <line key={step} x1={24} x2={staffEnd} y1={staffY(step)} y2={staffY(step)} />)}
        <line x1={24} x2={24} y1={staffY(8)} y2={staffY(0)} />
        <line x1={staffEnd} x2={staffEnd} y1={staffY(8)} y2={staffY(0)} />
      </g>
      <text x={clef.x} y={clef.y} fontSize={clef.size} fill="var(--ink)" fontFamily="Apple Symbols, Noto Music, Segoe UI Symbol, serif">
        {clef.glyph}
      </text>
      <motion.line
        initial={false}
        animate={{ x1: stemX, x2: stemX, y1: stemUp ? lastY - 38 : lastY, y2: stemUp ? firstY : firstY + 38 }}
        transition={transition}
        stroke="var(--ink)"
        strokeWidth={2}
      />
      {xRay && (
        <text x={266} y={201} fill="var(--muted)" fontSize={12} className="font-mono">{harmony ? "Degrés de l’accord" : `Degrés ${referenceLabel}`}</text>
      )}
      {pitches.map((pitch, index) => {
        const step = pitch.step - clef.bottom;
        const y = staffY(step);
        const color = xRay && pitch.role ? HARMONIC_COLORS[pitch.role] : "var(--ink)";
        const badgeY = pitch.role ? 160 - badges.indexOf(pitch.role) * 45 : 160;
        const showBadge = xRay && pitch.role && pitches.findIndex(({ role }) => role === pitch.role) === index;
        const adjacent = index > 0 && pitch.step - pitches[index - 1].step <= 1;
        const noteX = headX + (adjacent ? 18 : 0);
        return (
          <g key={pitch.midi}>
            {showBadge && pitch.role && (
              <g className="font-mono">
                <motion.path
                  initial={false}
                  animate={{ d: `M ${noteX + 16} ${y} H 187 L 248 ${badgeY} H 266` }}
                  transition={transition}
                  stroke={color}
                  fill="none"
                  strokeWidth={1.5}
                />
                <rect x={266} y={badgeY - 16} width={168} height={32} fill="var(--key-face)" stroke="var(--line)" vectorEffect="non-scaling-stroke" />
                <rect x={266} y={badgeY - 16} width={3} height={32} fill={color} />
                <text x={280} y={badgeY} dominantBaseline="central" fontSize={14} fill="var(--ink)">{harmony ? LIVE_ROLES[pitch.role][1] : ROLE_LABELS[pitch.role]} · {pitch.degree}</text>
                <text x={424} y={badgeY} dominantBaseline="central" textAnchor="end" fontSize={13} fill="var(--muted)">{pitch.name}</text>
              </g>
            )}
            {ledgerSteps(step).map((ledgerStep) => (
              <line key={ledgerStep} x1={noteX - 16} x2={noteX + 16} y1={staffY(ledgerStep)} y2={staffY(ledgerStep)} stroke="var(--ink)" strokeWidth={1.5} />
            ))}
            <motion.g initial={false} animate={{ x: noteX, y }} transition={transition}>
              {xRay && <rect x={-15} y={-7} width={30} height={14} fill={color} fillOpacity={0.13} stroke={color} />}
              <ellipse rx={10} ry={6} transform="rotate(-16)" fill={color} />
              {pitch.accidental && <text x={-20} y={1} dominantBaseline="middle" textAnchor="end" fontSize={25} fill={color}>{pitch.accidental}</text>}
            </motion.g>
          </g>
        );
      })}
    </svg>
  );
}
