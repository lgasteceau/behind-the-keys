import { ArrowDown, ArrowRight, ArrowUp } from "lucide-react";
import type { linkChordVoices } from "@/lib/musicTheory";
import { formatFrenchLabel, formatMidi } from "@/lib/noteDisplay";
import { useMusicStore } from "@/store/useMusicStore";

export function VoiceLeading({ movements, caption }: {
  movements: ReturnType<typeof linkChordVoices>;
  caption?: string;
}) {
  const notation = useMusicStore((state) => state.notation);

  return (
    <figure className="voice-movements">
      <figcaption className="voice-caption">{caption ?? formatFrenchLabel("Do majeur → Fa majeur au 2e renversement", notation)}</figcaption>
      <ul className={movements.length === 4 ? "grid grid-cols-4" : "grid grid-cols-3"}>
        {movements.map(({ from, to, semitones }) => {
          const Arrow = semitones < 0 ? ArrowDown : semitones > 0 ? ArrowUp : ArrowRight;
          return (
            <li key={from.midi} className="flex flex-wrap items-center justify-center gap-x-2 px-1 py-2 text-xs text-[var(--muted)]">
              <span className="inline-flex items-center gap-1 font-mono">
                {formatMidi(from.midi, notation)} <Arrow aria-hidden size={12} /> {formatMidi(to.midi, notation)}
              </span>
              <span className={semitones === 0 ? "font-medium" : "font-mono"}>
                {semitones === 0 ? "Note commune" : `${semitones > 0 ? "+" : "−"}${Math.abs(semitones)}`}
              </span>
            </li>
          );
        })}
      </ul>
    </figure>
  );
}
