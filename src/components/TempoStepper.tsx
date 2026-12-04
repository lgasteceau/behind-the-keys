import { Minus, Plus } from "lucide-react";
import { translations } from "@/data/i18n";
import { MAX_BPM, MIN_BPM } from "@/lib/musicTheory";
import { useMusicStore } from "@/store/useMusicStore";

const QUICK_TEMPO_STEP = 5;

export function TempoStepper() {
  const t = useMusicStore((state) => translations[state.locale]);
  const bpm = useMusicStore((state) => state.bpm);
  const setBpm = useMusicStore((state) => state.setBpm);

  return (
    <div className="tempo-stepper" role="group" aria-label={t.tempo}>
      <button type="button" className="segment" aria-label={t.decreaseTempo} disabled={bpm === MIN_BPM} onClick={() => setBpm(bpm - QUICK_TEMPO_STEP)}>
        <Minus aria-hidden size={14} />
      </button>
      <output className="font-mono">{bpm} BPM</output>
      <button type="button" className="segment" aria-label={t.increaseTempo} disabled={bpm === MAX_BPM} onClick={() => setBpm(bpm + QUICK_TEMPO_STEP)}>
        <Plus aria-hidden size={14} />
      </button>
    </div>
  );
}
