"use client";

import { AnimatePresence, motion } from "framer-motion";
import { semitonesBetween, type HarmonicRole } from "@/lib/musicTheory";
import { useReducedMotion } from "@/lib/useReducedMotion";
import { HARMONIC_COLORS } from "./harmonicColors";
import { KEY_TOP, keyByMidi } from "./pianoGeometry";

type ArcNote = { midi: number; role?: HarmonicRole };

export function IntervalArcs({ notes, showSeventhSpan }: {
  notes: readonly ArcNote[];
  showSeventhSpan?: boolean;
}) {
  const reducedMotion = useReducedMotion();
  const orderedNotes = [...notes].sort((a, b) => a.midi - b.midi);
  const root = notes.find(({ role }) => role === "root");
  const seventh = notes.find(({ role }) => role === "seventh");
  const arcs = orderedNotes.slice(1).map((toNote, index) => ({ fromNote: orderedNotes[index], toNote, span: false }));
  if (showSeventhSpan && root && seventh) arcs.unshift({ fromNote: root, toNote: seventh, span: true });

  const transition = { duration: reducedMotion ? 0 : 0.24, ease: [0.16, 1, 0.3, 1] as const };

  return (
    <g pointerEvents="none" className="font-mono">
      <AnimatePresence initial={false}>
        {arcs.map(({ fromNote, toNote, span }) => {
          const from = keyByMidi.get(fromNote.midi);
          const to = keyByMidi.get(toNote.midi);
          if (!from || !to || from.midi === to.midi) return null;

          const middle = (from.center + to.center) / 2;
          const rise = span ? 106 : Math.min(87, 42 + (to.center - from.center) * 0.14);
          const line = span ? HARMONIC_COLORS.seventh : "var(--key-line)";
          const top = KEY_TOP - rise;
          const path = `M ${from.center} ${KEY_TOP} C ${from.center} ${top - 20}, ${to.center} ${top - 20}, ${to.center} ${KEY_TOP}`;
          const badgeY = KEY_TOP - (rise + 20) * 0.75;
          const interval = semitonesBetween(fromNote.midi, toNote.midi);

          return (
            <motion.g
              key={`${fromNote.role ?? fromNote.midi}-${toNote.role ?? toNote.midi}`}
              initial={reducedMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={reducedMotion ? undefined : { opacity: 0 }}
              transition={transition}
            >
              <motion.path
                initial={false}
                animate={{ d: path }}
                transition={transition}
                fill="none"
                stroke={line}
                strokeWidth={1}
                vectorEffect="non-scaling-stroke"
              />
              <motion.g initial={false} animate={{ x: middle, y: badgeY }} transition={transition}>
                <rect x={-21} y={-13} width={42} height={26} fill="var(--canvas)" stroke={line} vectorEffect="non-scaling-stroke" />
                <text y={1} dominantBaseline="middle" textAnchor="middle" fontSize={18} fontWeight={600} fill="var(--ink)">
                  +{interval}
                </text>
              </motion.g>
            </motion.g>
          );
        })}
      </AnimatePresence>
    </g>
  );
}
