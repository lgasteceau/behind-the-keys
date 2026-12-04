import { AudioLines, ListMusic } from "lucide-react";
import { useEffect, useRef, useState, type Ref } from "react";
import { translations } from "@/data/i18n";
import { playArpeggio, playChord, playNote } from "@/lib/audioEngine";
import { buildChord, CHORDS, INTERVALS, SCALES, transposeMidi, type ChordQuality, type HarmonicRole, type Inversion } from "@/lib/musicTheory";
import { formatMidi, type NoteNotation } from "@/lib/noteDisplay";
import { useMusicStore } from "@/store/useMusicStore";
import { AudioFeedback } from "./ControlBar";
import { PianoKeyboard } from "./PianoKeyboard";
import { TempoStepper } from "./TempoStepper";
import { pianoKeys } from "./pianoGeometry";

const CHORD_QUALITIES = ["major", "minor", "diminished", "augmented", "sus2", "sus4", "maj7", "7", "m7"] as const satisfies readonly ChordQuality[];
const SCALE_GROUPS = ["tonal", "improvisation", "modal"] as const;
const FIRST_MIDI = pianoKeys[0].midi;
const LAST_MIDI = pianoKeys[pianoKeys.length - 1].midi;

const intervals = INTERVALS.map((entry) => ({ ...entry, category: "intervals" as const }));
const chords = CHORD_QUALITIES.map((id) => ({ ...CHORDS[id], id, category: "chords" as const }));
const scales = SCALES.map((entry) => ({ ...entry, category: "scales" as const }));
const catalog = { intervals, chords, scales };
type Entry = (typeof catalog)[keyof typeof catalog][number];
type ChordInversion = Inversion | 3;

const ROOTS = Array.from({ length: 12 }, (_, pitchClass) => pitchClass);

function rootName(pitchClass: number, notation: NoteNotation): string {
  return formatMidi(FIRST_MIDI + pitchClass, notation).replace(/\d+$/, "");
}

function getNotes(pitchClass: number, entry: Entry, inversion: ChordInversion): readonly { midi: number; role?: HarmonicRole }[] {
  const root = FIRST_MIDI + pitchClass;
  if (entry.category === "chords") {
    const notes = buildChord(root, entry.id, inversion);
    // Keep the entire voicing inside the shared two-octave keyboard.
    return notes[notes.length - 1].midi > LAST_MIDI
      ? buildChord(root - 12, entry.id, inversion)
      : notes;
  }
  return entry.offsets.map((offset) => ({
    midi: transposeMidi(root, offset),
    role: offset === 0 || offset === 12 ? "root" : undefined,
  }));
}

export function RepertoireView({ titleRef, heldNotes, audioFailed, onAudio }: {
  titleRef: Ref<HTMLHeadingElement>;
  heldNotes: readonly number[];
  audioFailed: boolean;
  onAudio: (result: Promise<void>) => void;
}) {
  const locale = useMusicStore((state) => state.locale);
  const notation = useMusicStore((state) => state.notation);
  const t = translations[locale];
  const [root, setRoot] = useState(0);
  const [entry, setEntry] = useState<Entry>(intervals[0]);
  const [inversion, setInversion] = useState<ChordInversion>(0);
  const playback = useRef<AbortController | null>(null);
  const notes = getNotes(root, entry, inversion);

  useEffect(() => () => playback.current?.abort(), []);

  const labels = {
    intervals: t.repertoireIntervals,
    chords: t.chords,
    scales: t.repertoireScales,
  };

  function listen(notesToPlay: typeof notes, together: boolean) {
    playback.current?.abort();
    const run = new AbortController();
    playback.current = run;
    const midis = notesToPlay.map(({ midi }) => midi);
    onAudio((together ? playChord : playArpeggio)(midis, run.signal));
  }

  function selectEntry(nextEntry: Entry, audition: boolean) {
    setEntry(nextEntry);
    setInversion(0);
    if (audition) listen(getNotes(root, nextEntry, 0), nextEntry.category === "chords");
    else playback.current?.abort();
  }

  function renderCards(entries: readonly Entry[]) {
    return (
      <ul className="repertoire-cards">
        {entries.map((item) => (
          <li key={item.id}>
            <button type="button" className="segment repertoire-card" aria-pressed={item.id === entry.id} onClick={() => selectEntry(item, true)}>
              <span>{item.name[locale]}</span>
              <span className="repertoire-formula font-mono">
                <span className="sr-only">{t.repertoireOffsets} </span>
                {item.category === "intervals" ? `+${item.id}` : item.offsets.join(" · ")}
              </span>
              {item.category === "scales" && <span className="repertoire-mood">{item.mood[locale]}</span>}
            </button>
          </li>
        ))}
      </ul>
    );
  }

  return (
    <section className="repertoire" aria-labelledby="repertoire-title">
      <div className="lesson-intro">
        <h1 id="repertoire-title" className="lesson-title" ref={titleRef} tabIndex={-1}>{t.repertoire}</h1>
      </div>
      <div className="repertoire-toolbar">
        <div className="control-group" role="group" aria-label={t.repertoireCategories}>
          {(Object.keys(catalog) as (keyof typeof catalog)[]).map((category) => (
            <button
              key={category}
              type="button"
              className="segment"
              aria-pressed={category === entry.category}
              onClick={() => { if (category !== entry.category) selectEntry(catalog[category][0], false); }}
            >
              {labels[category]}
            </button>
          ))}
        </div>
        <label className="repertoire-field">
          {t.repertoireRoot}
          <select value={root} onChange={(event) => {
            const nextRoot = Number(event.target.value);
            setRoot(nextRoot);
            listen(getNotes(nextRoot, entry, inversion), entry.category === "chords");
          }}>
            {ROOTS.map((pitchClass) => <option key={pitchClass} value={pitchClass}>{rootName(pitchClass, notation)}</option>)}
          </select>
        </label>
      </div>

      <div className="grid-board repertoire-board">
        <p className="repertoire-readout" role="status">
          <strong>{rootName(root, notation)} · {entry.name[locale]}</strong>
          <span className="font-mono">{notes.map(({ midi }) => formatMidi(midi, notation)).join(" · ")}</span>
        </p>
        <div className="repertoire-piano">
          <PianoKeyboard
            notes={notes}
            heldNotes={heldNotes}
            showArcs
            onPlayNote={(midi) => onAudio(playNote(midi))}
          />
        </div>
        <div className="repertoire-actions">
          <div className="control-group" role="group" aria-label={t.listenNotes}>
            <button type="button" className="segment" onClick={() => listen(notes, true)}>
              <AudioLines aria-hidden size={15} /> {t.playChord}
            </button>
            <button type="button" className="segment" onClick={() => listen(notes, false)}>
              <ListMusic aria-hidden size={15} /> {t.playArpeggio}
            </button>
          </div>
          {entry.category === "chords" && (
            <label className="repertoire-field">
              {t.repertoireInversion}
              <select value={inversion} onChange={(event) => {
                const nextInversion = Number(event.target.value) as ChordInversion;
                setInversion(nextInversion);
                listen(getNotes(root, entry, nextInversion), true);
              }}>
                {t.inversions.slice(0, entry.offsets.length).map((label, index) => (
                  <option key={label} value={index}>{label}</option>
                ))}
              </select>
            </label>
          )}
          <TempoStepper />
        </div>
      </div>
      {audioFailed && <AudioFeedback />}

      {entry.category === "scales" ? (
        <div className="repertoire-scale-groups">
          {SCALE_GROUPS.map((group) => (
            <section key={group} aria-labelledby={`repertoire-${group}`}>
              <h2 id={`repertoire-${group}`}>{t.repertoireScaleGroups[group]}</h2>
              {renderCards(scales.filter((scale) => scale.group === group))}
            </section>
          ))}
        </div>
      ) : renderCards(catalog[entry.category])}
    </section>
  );
}
