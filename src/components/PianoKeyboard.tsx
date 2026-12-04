"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { HarmonicRole, ChordNote } from "@/lib/musicTheory";
import { formatMidi, formatPitch } from "@/lib/noteDisplay";
import { useMusicStore } from "@/store/useMusicStore";
import { HARMONIC_COLORS } from "./harmonicColors";
import { IntervalArcs } from "./IntervalArcs";
import { BLACK_HEIGHT, KEY_TOP, KEYBOARD_WIDTH, keyByMidi, pianoKeys, WHITE_HEIGHT } from "./pianoGeometry";

const ROLE_STYLE: Record<HarmonicRole, { fill: string; label: string; symbol: string }> = {
  root: { fill: HARMONIC_COLORS.root, label: "fondamentale", symbol: "R" },
  third: { fill: HARMONIC_COLORS.third, label: "tierce", symbol: "3" },
  seventh: { fill: HARMONIC_COLORS.seventh, label: "septième", symbol: "7" },
  fifth: { fill: HARMONIC_COLORS.fifth, label: "quinte", symbol: "5" },
};

type PianoKeyboardProps = {
  notes: readonly { midi: number; role?: ChordNote["role"] }[];
  heldNotes: readonly number[];
  showArcs: boolean;
  spellBFlat?: boolean;
  showSeventhSpan?: boolean;
  targetMidis?: readonly number[];
  onPlayNote: (midi: number) => void;
  momentary?: { press: (midi: number) => void; release: (midi: number) => void };
};

export function PianoKeyboard({ notes, heldNotes, showArcs, spellBFlat, showSeventhSpan, targetMidis, onPlayNote, momentary }: PianoKeyboardProps) {
  const notation = useMusicStore((state) => state.notation);
  const selected = new Map(notes.map(({ midi, role }) => [midi, role && ROLE_STYLE[role]]));
  const held = new Set(heldNotes);
  const [landscape, setLandscape] = useState(false);
  const firstMidi = pianoKeys[0].midi;
  const lastMidi = pianoKeys[pianoKeys.length - 1].midi;
  const [focusedMidi, setFocusedMidi] = useState(firstMidi);
  const keyboardHelp = useId();
  const viewTop = showSeventhSpan ? 4 : 26;
  const viewHeight = KEY_TOP + WHITE_HEIGHT + (landscape ? 2 - viewTop : showSeventhSpan ? 34 : 12);

  const viewport = useRef<HTMLDivElement>(null);
  const initialNotes = useRef(targetMidis ?? notes.map(({ midi }) => midi));

  function showOctave(octave: number) {
    const frame = viewport.current;
    if (frame) frame.scrollLeft = octave === 3 ? 0 : frame.scrollWidth - frame.clientWidth;
  }

  useEffect(() => {
    const frame = viewport.current;
    const narrow = window.matchMedia("(max-width: 36rem)");
    const shortLandscape = window.matchMedia("(orientation: landscape) and (max-height: 500px)");
    function frameOctave() {
      setLandscape(shortLandscape.matches);
      if (!frame || !narrow.matches || shortLandscape.matches) return;
      const first = keyByMidi.get(Math.min(...initialNotes.current));
      const last = keyByMidi.get(Math.max(...initialNotes.current));
      const scale = frame.scrollWidth / (KEYBOARD_WIDTH + 4);
      if (first && last && first.midi < 60 && last.midi >= 60 && (last.x + last.width - first.x) * scale <= frame.clientWidth) {
        frame.scrollLeft = ((first.center + last.center) * scale - frame.clientWidth) / 2;
      } else {
        showOctave((first?.midi ?? 60) < 60 ? 3 : 4);
      }
    }
    frameOctave();
    narrow.addEventListener("change", frameOctave);
    shortLandscape.addEventListener("change", frameOctave);
    return () => {
      narrow.removeEventListener("change", frameOctave);
      shortLandscape.removeEventListener("change", frameOctave);
    };
  }, []);

  function renderKey(key: (typeof pianoKeys)[number]) {
    const { midi, x, center, width, isBlack } = key;
    const height = isBlack ? BLACK_HEIGHT : WHITE_HEIGHT;
    const name = midi === 70 && spellBFlat ? formatPitch("B♭4", notation) : formatMidi(midi, notation);
    const fontSize = isBlack ? 13 : 17;
    const reduceLabelWidth = name.length * fontSize * 0.62 > width - 3;
    const role = selected.get(midi);
    const isSelected = selected.has(midi);
    const isHeld = held.has(midi);
    const edge = KEY_TOP + height;
    const base = isBlack ? "var(--ink)" : "var(--key-face)";
    const fill = isSelected
      ? `color-mix(in srgb, ${role?.fill ?? "var(--key-line)"} ${isBlack ? 55 : 22}%, var(--key-face))`
      : isHeld ? "var(--hover)" : base;
    const ink = isBlack && !isSelected && !isHeld ? "var(--key-face)" : "var(--ink)";

    return (
      <g
        key={midi}
        role="button"
        tabIndex={focusedMidi === midi ? 0 : -1}
        aria-label={role ? `${name}, ${role.label}` : name}
        aria-pressed={momentary ? undefined : isSelected}
        data-piano-midi={midi}
        data-note-held={isHeld || undefined}
        className="piano-key group cursor-pointer"
        onFocus={() => setFocusedMidi(midi)}
        onClick={(event) => {
          if (event.detail === 0 || (!momentary && !landscape)) onPlayNote(midi);
        }}
        onPointerDown={(momentary || landscape) ? (event) => {
          if (event.button !== 0) return;
          if (landscape && event.pointerType === "touch") event.preventDefault();
          if (!momentary) {
            onPlayNote(midi);
            return;
          }
          event.currentTarget.setPointerCapture(event.pointerId);
          momentary.press(midi);
        } : undefined}
        onLostPointerCapture={momentary && (() => momentary.release(midi))}
        onBlur={momentary && (() => momentary.release(midi))}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            if (!event.repeat) (momentary?.press ?? onPlayNote)(midi);
            return;
          }

          const destinations: Record<string, number> = {
            ArrowLeft: Math.max(midi - 1, firstMidi),
            ArrowRight: Math.min(midi + 1, lastMidi),
            Home: firstMidi,
            End: lastMidi,
          };
          if (!Object.hasOwn(destinations, event.key)) return;
          event.preventDefault();
          viewport.current?.querySelector<SVGGElement>(`[data-piano-midi="${destinations[event.key]}"]`)?.focus();
        }}
        onKeyUp={momentary && ((event) => {
          if (event.key === "Enter" || event.key === " ") momentary.release(midi);
        })}
      >
        <rect
          x={x + 0.75}
          y={KEY_TOP + 0.75}
          width={width - 1.5}
          height={height - 1.5}
          rx={isBlack ? 1 : 0}
          fill={fill}
          stroke={role?.fill ?? (isBlack ? "var(--ink)" : "var(--key-line)")}
          strokeWidth={1}
          vectorEffect="non-scaling-stroke"
          className="piano-face group-hover:brightness-95 group-active:brightness-85"
        />
        {isSelected && <rect x={x + 1} y={edge - 5} width={width - 2} height={4} fill={role?.fill ?? "var(--key-line)"} pointerEvents="none" />}
        <rect
          x={x + 4}
          y={KEY_TOP + 4}
          width={width - 8}
          height={height - 8}
          vectorEffect="non-scaling-stroke"
          fill="none"
          stroke={ink}
          strokeWidth={2}
          pointerEvents="none"
          className="piano-key-outline"
        />
        <text
          x={center}
          y={edge - 16}
          textAnchor="middle"
          fontSize={fontSize}
          textLength={reduceLabelWidth ? width - 3 : undefined}
          lengthAdjust={reduceLabelWidth ? "spacingAndGlyphs" : undefined}
          fontWeight={isSelected ? 600 : 400}
          fill={ink}
          pointerEvents="none"
        >
          {name}
        </text>
        {role && (
          <text
            x={center}
            y={edge - 40}
            textAnchor="middle"
            fontSize={15}
            fontWeight={600}
            fill={ink}
            pointerEvents="none"
          >
            {role.symbol}
          </text>
        )}
      </g>
    );
  }

  return (
    <div className="piano">
      <div className="piano-viewport" ref={viewport}>
        <svg
          viewBox={`-2 ${viewTop} ${KEYBOARD_WIDTH + 4} ${viewHeight}`}
          preserveAspectRatio={landscape ? "none" : undefined}
          role="group"
          aria-label={`Clavier de ${formatMidi(firstMidi, notation)} à ${formatMidi(lastMidi, notation)}`}
          aria-describedby={keyboardHelp}
          className="piano-svg block size-full touch-manipulation select-none font-mono"
        >
          <desc id={keyboardHelp}>Flèches gauche et droite pour parcourir les notes. Entrée ou Espace pour jouer.</desc>
          {pianoKeys.filter((key) => !key.isBlack).map(renderKey)}
          {pianoKeys.filter((key) => key.isBlack).map(renderKey)}
          <IntervalArcs notes={showArcs ? notes : []} showSeventhSpan={showSeventhSpan} />
          <g className="piano-range-labels" aria-hidden="true" fill="var(--muted)" stroke="var(--key-line)" fontSize={12}>
            {[0, 1].map((octave) => {
              const half = KEYBOARD_WIDTH / 2;
              const start = octave * half + 1;
              const end = start + half - 2;
              const center = (start + end) / 2;
              const rail = KEY_TOP + WHITE_HEIGHT + 21;

              return (
                <g key={octave}>
                  <path
                    d={`M ${start} ${rail - 4} v 4 H ${center - 44} M ${center + 44} ${rail} H ${end} v -4`}
                    vectorEffect="non-scaling-stroke"
                    fill="none"
                  />
                  <text x={center} y={rail} dy="0.35em" textAnchor="middle" stroke="none">{formatMidi(48 + octave * 12, notation)} – {formatMidi(59 + octave * 12, notation)}</text>
                </g>
              );
            })}
          </g>
        </svg>
      </div>
      <div className="piano-octaves" role="group" aria-label="Cadrer le clavier par octave">
        {[3, 4].map((octave) => (
          <button key={octave} type="button" className="segment font-mono" onClick={() => showOctave(octave)}>
            {formatMidi(12 * (octave + 1), notation)} – {formatMidi(12 * (octave + 1) + 11, notation)}
          </button>
        ))}
      </div>
    </div>
  );
}
