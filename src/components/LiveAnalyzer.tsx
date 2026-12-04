import { AudioLines, Bookmark, Eraser } from "lucide-react";
import { useMemo } from "react";
import { identifyChord, inferProgressionDegrees } from "@/lib/musicTheory";
import { formatChordSymbol, formatFrenchLabel, formatMidi } from "@/lib/noteDisplay";
import { useMusicStore } from "@/store/useMusicStore";
import { useLiveAnalyzerStore } from "@/store/useLiveAnalyzerStore";
import { AudioFeedback } from "./ControlBar";
import { LabToolbar } from "./LabToolbar";
import { PianoKeyboard } from "./PianoKeyboard";
import { Score } from "./Score";
import { keyByMidi } from "./pianoGeometry";

export function LiveAnalyzer({ heldNotes, audioFailed, onPlayNote, onPlayChord }: {
  heldNotes: readonly number[];
  audioFailed: boolean;
  onPlayNote: (midi: number) => void;
  onPlayChord: (midis: readonly number[]) => void;
}) {
  const notation = useMusicStore((state) => state.notation);
  const live = useLiveAnalyzerStore();
  const { key, degrees } = useMemo(() => inferProgressionDegrees(live.history), [live.history]);
  const visibleDegrees = degrees.slice(-4);
  const analysis = identifyChord([...live.pointerMidis, ...heldNotes]);
  const chord = analysis.kind === "chord" ? analysis : null;
  const noteNames = analysis.notes.map(({ midi }) => formatMidi(midi, notation)).join(" · ");
  const currentLabel = chord ? formatFrenchLabel(chord.label, notation) : (analysis.kind === "interval"
    ? `${noteNames} · ${analysis.semitones} demi-ton${analysis.semitones === 1 ? "" : "s"}`
    : noteNames || "Joue une note");

  return (
    <>
      <section aria-label="Laboratoire d’analyse harmonique" className="lesson-lab">
        <LabToolbar view={live.view} setView={live.setView} xRay={live.xRay} canXRay={chord !== null} toggleXRay={live.toggleXRay} />
        <div className="lab-stage live-stage">
          <div className="lab-readout live-readout" role="status">
            <h2 className="lab-chord">{currentLabel}</h2>
            <p className="control-status live-key">
              Tonalité estimée <strong>{key ? formatFrenchLabel(key.label, notation) : "—"}</strong>
            </p>
          </div>
          <div className="lab-visual" data-view={live.view}>
            {live.view === "keyboard" ? (
              <PianoKeyboard
                notes={analysis.notes.filter(({ midi }) => keyByMidi.has(midi))}
                heldNotes={live.sustain ? heldNotes : [...heldNotes, ...live.pointerMidis]}
                showArcs
                onPlayNote={(midi) => {
                  live.selectNote(midi);
                  onPlayNote(midi);
                }}
                momentary={live.sustain ? undefined : {
                  press: (midi) => {
                    live.holdNote(midi);
                    onPlayNote(midi);
                  },
                  release: live.releaseNote,
                }}
              />
            ) : analysis.notes.length ? (
              <Score notes={analysis.notes} xRay={live.xRay && chord !== null} harmony={chord ?? undefined} />
            ) : (
              <p className="control-status">Joue des notes pour les afficher sur la portée.</p>
            )}
          </div>
          <div className="live-progression">
            <div className="live-timeline-state" aria-live="polite">
              {live.history.length ? (
                <ol className="live-timeline font-mono" aria-label="Derniers accords enregistrés">
                  {live.history.slice(-4).map(({ label, symbol }, index) => {
                    const degree = visibleDegrees[index];
                    return (
                      <li key={index} title={formatFrenchLabel(label, notation)}>
                        <span className="live-degree" aria-label={degree ? undefined : "Degré indéterminé"}>{degree ?? "—"}</span>
                        <span aria-hidden>·</span>
                        <strong>{formatChordSymbol(symbol, notation)}</strong>
                      </li>
                    );
                  })}
                </ol>
              ) : (
                <p className="control-status">Les accords enregistrés apparaissent ici.</p>
              )}
            </div>
            <button type="button" className="segment live-clear-history" disabled={!live.history.length} onClick={live.clearHistory}>
              Vider la frise
            </button>
          </div>
        </div>
      </section>
      <footer className="lesson-footer">
        <div className="footer-controls live-controls">
          <button type="button" className="segment" aria-pressed={live.sustain} onClick={live.toggleSustain} aria-label="Maintenir (Sustain)">
            <span className="live-action-full">Maintenir (Sustain)</span><span className="live-action-short">Maintenir</span>
          </button>
          <button type="button" className="segment" aria-label="Enregistrer l’accord" disabled={!chord} onClick={() => { if (chord) live.saveChord(chord); }}>
            <Bookmark aria-hidden size={15} />
            <span className="live-action-full">Enregistrer l’accord</span><span className="live-action-short">Enregistrer</span>
          </button>
          <span className="action-divider" aria-hidden>·</span>
          <button type="button" className="segment" disabled={!analysis.notes.length} onClick={() => onPlayChord(analysis.notes.map(({ midi }) => midi))}>
            <AudioLines aria-hidden size={15} />
            Écouter ensemble
          </button>
          <button type="button" className="segment" disabled={!live.pointerMidis.length} onClick={live.clearNotes}>
            <Eraser aria-hidden size={15} /> Effacer
          </button>
        </div>
        {audioFailed && <AudioFeedback />}
      </footer>
    </>
  );
}
