import { translations } from "@/data/i18n";
import { AudioLines, ListMusic, Repeat2, ScanLine, Square } from "lucide-react";
import type { Inversion, TriadQuality } from "@/lib/musicTheory";
import { formatNoteText } from "@/lib/noteDisplay";
import { useMusicStore } from "@/store/useMusicStore";
import { TempoStepper } from "./TempoStepper";

export type LessonControls =
  | { quality?: TriadQuality; onQuality: (quality: TriadQuality) => void }
  | { inversion?: Inversion; onInversion: (inversion: Inversion) => void }
  | { onLoop: () => void; loopRunning: boolean; loopLoading: boolean }
  | { chords: readonly Selection[] }
  | { degrees: readonly Selection[]; onCadence: () => void; cadenceLabel: string; cadencePlaying: boolean }
  | { measures: readonly Selection[]; onPreludeArpeggio: () => void; onXRay: () => void; xRay: boolean }
  | { examples: readonly {
      label: string;
      shortLabel?: string;
      detail?: string;
      active: boolean;
      onSelect: () => void;
    }[] };

type Selection = { label: string; compactLabel?: string; active: boolean; onSelect: () => void };

function Selections({ label, options }: { label: string; options: readonly Selection[] }) {
  return (
    <div className="control-group" role="group" aria-label={label}>
      {options.map((option) => (
        <button key={option.label} type="button" className="segment" aria-label={option.compactLabel ? option.label : undefined} aria-pressed={option.active} onClick={option.onSelect}>
          {option.compactLabel ? (
            <><span className="selection-label">{option.label}</span><span className="selection-compact font-mono">{option.compactLabel}</span></>
          ) : option.label}
        </button>
      ))}
    </div>
  );
}

type ControlBarProps = {
  controls: LessonControls;
  hasNotes: boolean;
  onPlayChord: () => void;
  onPlayArpeggio: () => void;
  audioFailed: boolean;
};

export function ControlBar({ controls, hasNotes, onPlayChord, onPlayArpeggio, audioFailed }: ControlBarProps) {
  const t = useMusicStore((state) => translations[state.locale]);
  const notation = useMusicStore((state) => state.notation);
  return (
    <footer className="lesson-footer">
      <div className="footer-controls">
        {"onLoop" in controls ? (
          <>
            <button
              type="button"
              className="segment"
              aria-pressed={controls.loopRunning}
              title={controls.loopLoading ? t.cancelLoading : controls.loopRunning ? t.stopLoop : t.startLoop}
              onClick={controls.onLoop}
            >
              {controls.loopRunning ? <Square aria-hidden size={15} /> : <Repeat2 aria-hidden size={15} />}
              {t.loop}
            </button>
            <TempoStepper />
          </>
        ) : "degrees" in controls ? (
          <Selections label={formatNoteText(t.majorDegrees, notation)} options={controls.degrees} />
        ) : "chords" in controls ? (
          <Selections label={t.chords} options={controls.chords} />
        ) : "measures" in controls ? (
          <Selections label={t.preludeMeasures} options={controls.measures} />
        ) : "onInversion" in controls ? (
          <div className="control-group" role="group" aria-label={formatNoteText(t.fInversions, notation)}>
            {([0, 1, 2] as const).map((value) => (
              <button
                key={value}
                type="button"
                className="segment"
                aria-label={t.inversions[value]}
                aria-pressed={controls.inversion === value}
                onClick={() => controls.onInversion(value)}
              >
                {t.shortInversions[value]} <span className="control-data">{value}</span>
              </button>
            ))}
          </div>
        ) : "examples" in controls ? (
          <div className="control-group" role="group" aria-label={t.listenExamples}>
            {controls.examples.map(({ label, shortLabel, detail, active, onSelect }) => (
              <button key={label} type="button" className="segment" aria-label={detail ? `${label} ${detail}` : label} aria-pressed={active} onClick={onSelect}>
                {shortLabel ?? label} {detail && <span className="control-data">{detail}</span>}
              </button>
            ))}
          </div>
        ) : (
          <div className="control-group" role="group" aria-label={t.triadQuality}>
            {(["major", "minor"] as const).map((quality) => (
              <button key={quality} type="button" className="segment triad-quality" aria-pressed={controls.quality === quality} onClick={() => controls.onQuality(quality)}>
                {t.qualities[quality]} <span className="control-data">{quality === "major" ? "4 + 3" : "3 + 4"}</span>
              </button>
            ))}
          </div>
        )}
        {!("onLoop" in controls) && <span className="action-divider" aria-hidden>·</span>}
        {"onCadence" in controls ? (
          <button type="button" className="segment" aria-pressed={controls.cadencePlaying} title={controls.cadencePlaying ? t.stopCadence : t.playCadence} onClick={controls.onCadence}>
            {controls.cadencePlaying ? <Square aria-hidden size={15} /> : <AudioLines aria-hidden size={15} />}
            {controls.cadenceLabel}
          </button>
        ) : "onPreludeArpeggio" in controls ? (
          <div className="control-group" role="group" aria-label={t.listenAnalyze}>
            <button type="button" className="segment" onClick={controls.onPreludeArpeggio}>
              <ListMusic aria-hidden size={15} /> {t.playArpeggio}
            </button>
            <button type="button" className="segment" aria-pressed={controls.xRay} onClick={controls.onXRay}>
              <ScanLine aria-hidden size={15} /> {t.xRay}
            </button>
          </div>
        ) : "onLoop" in controls ? null : (
          <div className="control-group" role="group" aria-label={t.listenNotes}>
            <button type="button" className="segment" disabled={!hasNotes} onClick={onPlayChord}>
              <AudioLines aria-hidden size={15} /> {t.playChord}
            </button>
            <button type="button" className="segment" disabled={!hasNotes} onClick={onPlayArpeggio}>
              <ListMusic aria-hidden size={15} /> {t.playArpeggio}
            </button>
          </div>
        )}
      </div>
      {audioFailed && <AudioFeedback />}
    </footer>
  );
}

export function AudioFeedback() {
  const t = useMusicStore((state) => translations[state.locale]);
  return <p role="alert" className="control-status">{t.audioError}</p>;
}
