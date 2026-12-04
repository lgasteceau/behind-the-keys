import { translations } from "@/data/i18n";
import { AudioLines, Bookmark, Eraser } from "lucide-react";
import { useMemo } from "react";
import { stopAudioPlayback } from "@/lib/audioEngine";
import { identifyChord, inferProgressionDegrees, type IdentifiedChord } from "@/lib/musicTheory";
import { formatChordSymbol, formatPitchClass, formatMidi } from "@/lib/noteDisplay";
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
  const t = useMusicStore((state) => translations[state.locale]);
  const notation = useMusicStore((state) => state.notation);
  const hasSoundingNotes = useMusicStore((state) => state.soundingMidis.length > 0);
  const live = useLiveAnalyzerStore();
  const { key, degrees } = useMemo(() => inferProgressionDegrees(live.history), [live.history]);
  const visibleDegrees = degrees.slice(-4);
  const analysis = identifyChord([...live.pointerMidis, ...heldNotes]);
  const chord = analysis.kind === "chord" ? analysis : null;
  const noteNames = analysis.notes.map(({ midi }) => formatMidi(midi, notation)).join(" · ");
  const chordLabel = ({ root, quality, inversion }: IdentifiedChord) =>
    `${formatPitchClass(root, notation)} ${t.qualities[quality]} · ${t.inversions[inversion]}`;
  const currentLabel = chord ? chordLabel(chord) : (analysis.kind === "interval"
    ? `${noteNames} · ${t.semitones(analysis.semitones)}`
    : noteNames || t.playNote);

  return (
    <>
      <section aria-label={t.harmonyLab} className="lesson-lab">
        <LabToolbar
          view={live.view}
          setView={(view) => {
            if (view === live.view) return;
            stopAudioPlayback();
            live.setView(view);
          }}
          xRay={live.xRay}
          canXRay={chord !== null}
          toggleXRay={live.toggleXRay}
        />
        <div className="lab-stage live-stage">
          <div className="lab-readout live-readout" role="status">
            <h2 className="lab-chord">{currentLabel}</h2>
            <p className="control-status live-key">
              {t.estimatedKey} <strong>{key ? `${formatPitchClass(key.tonic, notation)} ${t.qualities[key.mode]}` : "—"}</strong>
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
              <p className="control-status">{t.playNotesForScore}</p>
            )}
          </div>
          <div className="live-progression">
            <div className="live-timeline-state" aria-live="polite">
              {live.history.length ? (
                <ol className="live-timeline font-mono" aria-label={t.recentChords}>
                  {live.history.slice(-4).map((recorded, index) => {
                    const degree = visibleDegrees[index];
                    return (
                      <li key={index} title={chordLabel(recorded)}>
                        <span className="live-degree" aria-label={degree ? undefined : t.unknownDegree}>{degree ?? "—"}</span>
                        <span aria-hidden>·</span>
                        <strong>{formatChordSymbol(recorded.symbol, notation)}</strong>
                      </li>
                    );
                  })}
                </ol>
              ) : (
                <p className="control-status">{t.emptyProgression}</p>
              )}
            </div>
            <button type="button" className="segment live-clear-history" disabled={!live.history.length} onClick={() => {
              stopAudioPlayback();
              live.clearHistory();
            }}>
              {t.clearProgression}
            </button>
          </div>
        </div>
      </section>
      <footer className="lesson-footer">
        <div className="footer-controls live-controls">
          <button type="button" className="segment" aria-pressed={live.sustain} onClick={live.toggleSustain} aria-label={t.sustain}>
            {t.sustain}
          </button>
          <button type="button" className="segment" aria-label={t.recordChord} disabled={!chord} onClick={() => { if (chord) live.saveChord(chord); }}>
            <Bookmark aria-hidden size={15} />
            <span className="live-action-full">{t.recordChord}</span><span className="live-action-short">{t.recordShort}</span>
          </button>
          <span className="action-divider" aria-hidden>·</span>
          <button type="button" className="segment" disabled={!analysis.notes.length} onClick={() => onPlayChord(analysis.notes.map(({ midi }) => midi))}>
            <AudioLines aria-hidden size={15} />
            {t.playChord}
          </button>
          <button type="button" className="segment" disabled={!live.pointerMidis.length && !hasSoundingNotes} onClick={() => {
            stopAudioPlayback();
            live.clearNotes();
          }}>
            <Eraser aria-hidden size={15} /> {t.clear}
          </button>
        </div>
        {audioFailed && <AudioFeedback />}
      </footer>
    </>
  );
}
