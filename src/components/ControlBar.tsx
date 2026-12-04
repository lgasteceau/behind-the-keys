import { AudioLines, ListMusic, Repeat2, ScanLine, Square } from "lucide-react";
import type { Inversion, TriadQuality } from "@/lib/musicTheory";
import { formatFrenchLabel } from "@/lib/noteDisplay";
import { useMusicStore } from "@/store/useMusicStore";

const INVERSIONS = [
  { value: 0, label: "Fondamental", fullLabel: "État fondamental" },
  { value: 1, label: "1er renv.", fullLabel: "Premier renversement" },
  { value: 2, label: "2e renv.", fullLabel: "Deuxième renversement" },
] as const;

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
  const notation = useMusicStore((state) => state.notation);
  return (
    <footer className="lesson-footer">
      <div className="footer-controls">
        {"onLoop" in controls ? (
          <button
            type="button"
            className="segment"
            aria-pressed={controls.loopRunning}
            title={controls.loopLoading ? "Annuler le chargement" : controls.loopRunning ? "Arrêter la boucle" : "Lancer la boucle"}
            onClick={controls.onLoop}
          >
            {controls.loopRunning ? <Square aria-hidden size={15} /> : <Repeat2 aria-hidden size={15} />}
            Boucle d’accompagnement
          </button>
        ) : "degrees" in controls ? (
          <Selections label={formatFrenchLabel("Degrés de Do majeur", notation)} options={controls.degrees} />
        ) : "chords" in controls ? (
          <Selections label="Accords" options={controls.chords} />
        ) : "measures" in controls ? (
          <Selections label="Mesures du Prélude" options={controls.measures} />
        ) : "onInversion" in controls ? (
          <div className="control-group" role="group" aria-label={formatFrenchLabel("Renversement de Fa majeur", notation)}>
            {INVERSIONS.map(({ value, label, fullLabel }) => (
              <button
                key={value}
                type="button"
                className="segment"
                aria-label={`${label} ${value}, ${fullLabel}`}
                aria-pressed={controls.inversion === value}
                onClick={() => controls.onInversion(value)}
              >
                {label} <span className="control-data">{value}</span>
              </button>
            ))}
          </div>
        ) : "examples" in controls ? (
          <div className="control-group" role="group" aria-label="Exemples à écouter">
            {controls.examples.map(({ label, shortLabel, detail, active, onSelect }) => (
              <button key={label} type="button" className="segment" aria-label={detail ? `${label} ${detail}` : label} aria-pressed={active} onClick={onSelect}>
                {shortLabel ?? label} {detail && <span className="control-data">{detail}</span>}
              </button>
            ))}
          </div>
        ) : (
          <div className="control-group" role="group" aria-label="Qualité de la triade">
            {(["major", "minor"] as const).map((quality) => (
              <button key={quality} type="button" className="segment" aria-pressed={controls.quality === quality} onClick={() => controls.onQuality(quality)}>
                {quality === "major" ? "Majeur" : "Mineur"} <span className="control-data">{quality === "major" ? "4 + 3" : "3 + 4"}</span>
              </button>
            ))}
          </div>
        )}
        {!("onLoop" in controls) && <span className="action-divider" aria-hidden>·</span>}
        {"onCadence" in controls ? (
          <button type="button" className="segment" aria-pressed={controls.cadencePlaying} title={controls.cadencePlaying ? "Arrêter la cadence" : "Écouter la cadence"} onClick={controls.onCadence}>
            {controls.cadencePlaying ? <Square aria-hidden size={15} /> : <AudioLines aria-hidden size={15} />}
            {controls.cadenceLabel}
          </button>
        ) : "onPreludeArpeggio" in controls ? (
          <div className="control-group" role="group" aria-label="Écouter et analyser la mesure">
            <button type="button" className="segment" onClick={controls.onPreludeArpeggio}>
              <ListMusic aria-hidden size={15} /> Écouter note à note
            </button>
            <button type="button" className="segment" aria-pressed={controls.xRay} onClick={controls.onXRay}>
              <ScanLine aria-hidden size={15} /> Rayons X
            </button>
          </div>
        ) : "onLoop" in controls ? null : (
          <div className="control-group" role="group" aria-label="Écouter les notes">
            <button type="button" className="segment" disabled={!hasNotes} onClick={onPlayChord}>
              <AudioLines aria-hidden size={15} /> Écouter ensemble
            </button>
            <button type="button" className="segment" disabled={!hasNotes} onClick={onPlayArpeggio}>
              <ListMusic aria-hidden size={15} /> Écouter note à note
            </button>
          </div>
        )}
      </div>
      {audioFailed && <AudioFeedback />}
    </footer>
  );
}

export function AudioFeedback() {
  return <p role="alert" className="control-status">Audio indisponible. Réessaie en jouant une touche.</p>;
}
