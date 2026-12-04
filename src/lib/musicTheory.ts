const PITCH_CLASSES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
const SEMITONES_PER_OCTAVE = PITCH_CLASSES.length;

function assertMidiNote(midi: number): void {
  if (!Number.isInteger(midi) || midi < 0 || midi > 127) {
    throw new RangeError(`Note MIDI hors domaine : ${midi}`);
  }
}

export function midiToNoteName(midi: number): string {
  assertMidiNote(midi);
  const pitchClass = PITCH_CLASSES[midi % SEMITONES_PER_OCTAVE];
  const octave = Math.floor(midi / SEMITONES_PER_OCTAVE) - 1;
  return `${pitchClass}${octave}`;
}

export function noteNameToMidi(name: string): number {
  const match = /^([A-G]#?)(-1|[0-9])$/.exec(name);
  if (!match || match[0] !== name) {
    throw new RangeError(`Nom de note invalide : ${name}`);
  }

  const [, pitchClass, octave] = match;
  const pitchOffset = PITCH_CLASSES.indexOf(pitchClass);
  if (pitchOffset === -1) {
    throw new RangeError(`Nom de note invalide : ${name}`);
  }

  const midi = (Number(octave) + 1) * SEMITONES_PER_OCTAVE + pitchOffset;
  assertMidiNote(midi);
  return midi;
}

export function semitonesBetween(from: number, to: number): number {
  assertMidiNote(from);
  assertMidiNote(to);
  return to - from;
}

export function transposeMidi(from: number, semitones: number): number {
  assertMidiNote(from);
  const to = from + semitones;
  assertMidiNote(to);
  return to;
}

export const DEFAULT_BPM = 90;
export const MIN_BPM = 50;
export const MAX_BPM = 160;

export function beatDurationMs(bpm: number, beats = 1): number {
  if (!Number.isFinite(bpm) || bpm <= 0) {
    throw new RangeError(`Tempo invalide : ${bpm}`);
  }
  return (60_000 / bpm) * beats;
}

type BilingualText = Readonly<{ fr: string; en: string }>;

export const INTERVALS = [
  ["Seconde mineure", "Minor second"],
  ["Seconde majeure", "Major second"],
  ["Tierce mineure", "Minor third"],
  ["Tierce majeure", "Major third"],
  ["Quarte juste", "Perfect fourth"],
  ["Triton", "Tritone"],
  ["Quinte juste", "Perfect fifth"],
  ["Sixte mineure", "Minor sixth"],
  ["Sixte majeure", "Major sixth"],
  ["Septième mineure", "Minor seventh"],
  ["Septième majeure", "Major seventh"],
  ["Octave", "Octave"],
].map(([fr, en], index) => ({
  id: index + 1,
  name: { fr, en },
  offsets: [0, index + 1] as const,
}));

const MAJOR_SCALE_OFFSETS = [0, 2, 4, 5, 7, 9, 11] as const;
const MAJOR_PENTATONIC_OFFSETS = [0, 2, 4, 7, 9] as const;

const SCALE_PATTERNS = [
  {
    id: "major", group: "tonal", offsets: MAJOR_SCALE_OFFSETS,
    name: { fr: "Majeure (Ionien)", en: "Major (Ionian)" },
    mood: { fr: "Lumineuse, avec un retour naturel à la tonique.", en: "Bright, with a natural pull back to the tonic." },
  },
  {
    id: "natural-minor", group: "tonal", offsets: [0, 2, 3, 5, 7, 8, 10],
    name: { fr: "Mineure naturelle (Éolien)", en: "Natural minor (Aeolian)" },
    mood: { fr: "Mélancolique, avec une tension douce.", en: "Melancholy, with gentle tension." },
  },
  {
    id: "harmonic-minor", group: "tonal", offsets: [0, 2, 3, 5, 7, 8, 11],
    name: { fr: "Mineure harmonique", en: "Harmonic minor" },
    mood: { fr: "Dramatique, avec une septième qui appelle la tonique.", en: "Dramatic, with a seventh that pulls toward the tonic." },
  },
  {
    id: "melodic-minor", group: "tonal", offsets: [0, 2, 3, 5, 7, 9, 11],
    name: { fr: "Mineure mélodique", en: "Melodic minor" },
    mood: { fr: "Une couleur mineure qui s’éclaircit en montant.", en: "A minor sound that brightens on the way up." },
  },
  {
    id: "major-pentatonic", group: "improvisation", offsets: MAJOR_PENTATONIC_OFFSETS,
    name: { fr: "Pentatonique majeure", en: "Major pentatonic" },
    mood: { fr: "Aérée et chantante, idéale pour des phrases simples.", en: "Open and lyrical, ideal for simple phrases." },
  },
  {
    id: "minor-pentatonic", group: "improvisation", offsets: [0, 3, 5, 7, 10],
    name: { fr: "Pentatonique mineure", en: "Minor pentatonic" },
    mood: { fr: "Directe et expressive, familière dans les riffs de rock.", en: "Direct and expressive, familiar from rock riffs." },
  },
  {
    id: "blues", group: "improvisation", offsets: [0, 3, 5, 6, 7, 10],
    name: { fr: "Blues", en: "Blues" },
    mood: { fr: "La quinte diminuée donne du mordant aux phrases.", en: "The flatted fifth gives your phrases a bite." },
  },
  {
    id: "dorian", group: "modal", offsets: [0, 2, 3, 5, 7, 9, 10],
    name: { fr: "Dorien", en: "Dorian" },
    mood: { fr: "Mineure et souple, éclairée par sa sixte majeure.", en: "A mellow minor sound lifted by its major sixth." },
  },
  {
    id: "phrygian", group: "modal", offsets: [0, 1, 3, 5, 7, 8, 10],
    name: { fr: "Phrygien", en: "Phrygian" },
    mood: { fr: "Sombre et tendue dès le premier demi-ton.", en: "Dark and tense from the first half step." },
  },
  {
    id: "lydian", group: "modal", offsets: [0, 2, 4, 6, 7, 9, 11],
    name: { fr: "Lydien", en: "Lydian" },
    mood: { fr: "Flottante et lumineuse grâce à sa quarte augmentée.", en: "Light and floating thanks to its raised fourth." },
  },
  {
    id: "mixolydian", group: "modal", offsets: [0, 2, 4, 5, 7, 9, 10],
    name: { fr: "Mixolydien", en: "Mixolydian" },
    mood: { fr: "Majeure et détendue, avec une couleur de dominante.", en: "A relaxed major sound with a dominant flavor." },
  },
] as const satisfies readonly {
  id: string;
  group: string;
  offsets: readonly number[];
  name: BilingualText;
  mood: BilingualText;
}[];

function resolveAtOctave(offsets: readonly number[]) {
  return [...offsets, SEMITONES_PER_OCTAVE];
}

export const SCALES = SCALE_PATTERNS.map((scale) => ({
  ...scale,
  offsets: resolveAtOctave(scale.offsets),
}));

export function getMajorPentatonicMidis(rootMidi: number): readonly number[] {
  return MAJOR_PENTATONIC_OFFSETS.map((offset) => transposeMidi(rootMidi, offset));
}

export function buildMajorScale(tonic: number): readonly number[] {
  return resolveAtOctave(MAJOR_SCALE_OFFSETS).map((offset) => transposeMidi(tonic, offset));
}

export type TriadQuality = "major" | "minor";
export type Inversion = 0 | 1 | 2;
export type HarmonicRole = "root" | "third" | "fifth" | "seventh";

export type ChordNote<Role extends HarmonicRole = HarmonicRole> = Readonly<{
  midi: number;
  role: Role;
}>;

export type TriadNote = ChordNote<Exclude<HarmonicRole, "seventh">>;
export type Triad = readonly [TriadNote, TriadNote, TriadNote];
type FourVoices = readonly [ChordNote, ChordNote, ChordNote, ChordNote];
export type ChordVoicing = Triad | FourVoices;
export type SeventhChord = readonly [...Triad, ChordNote<"seventh">];
export type SeventhQuality = "maj7" | "m7" | "7";

export function buildSeventhChord(root: number, quality: SeventhQuality): SeventhChord {
  const seventh = transposeMidi(root, quality === "maj7" ? 11 : 10);
  return [
    ...buildTriad(root, quality === "m7" ? "minor" : "major"),
    { midi: seventh, role: "seventh" },
  ];
}

export function buildTriad(
  root: number,
  quality: TriadQuality,
  inversion: Inversion = 0,
): Triad {
  assertMidiNote(root);

  const fundamental: TriadNote = { midi: root, role: "root" };
  const third: TriadNote = { midi: root + (quality === "major" ? 4 : 3), role: "third" };
  const fifth: TriadNote = { midi: root + 7, role: "fifth" };

  const triad = invertTriad(fundamental, third, fifth, inversion);
  assertMidiNote(triad[2].midi);
  return triad;
}

const PRIMARY_DEGREE_OFFSETS = { 1: 0, 4: 5, 5: 7 } as const;

export type PrimaryDegree = keyof typeof PRIMARY_DEGREE_OFFSETS;

export function getDiatonicTriad(rootMidi: number, degree: PrimaryDegree): Triad {
  return buildTriad(transposeMidi(rootMidi, PRIMARY_DEGREE_OFFSETS[degree]), "major");
}

function invertTriad(
  fundamental: TriadNote,
  third: TriadNote,
  fifth: TriadNote,
  inversion: Inversion,
): Triad {
  switch (inversion) {
    case 0:
      return [fundamental, third, fifth];
    case 1:
      return [third, fifth, raiseOctave(fundamental)];
    case 2:
      return [fifth, raiseOctave(fundamental), raiseOctave(third)];
  }
}

function raiseOctave(note: TriadNote): TriadNote {
  return { ...note, midi: note.midi + SEMITONES_PER_OCTAVE };
}

export function linkChordVoices(...[source, target]: [Triad, Triad] | [FourVoices, FourVoices]) {
  const targetByMidi = new Map(target.map((note) => [note.midi, note]));
  const remaining = target.filter((to) => !source.some(({ midi }) => midi === to.midi));
  let next = 0;

  // Both voicings are ordered. Pairing the remaining voices in order
  // minimizes their total travel after locking the common pitches in place.
  return source.map((from) => {
    const to = targetByMidi.get(from.midi) ?? remaining[next++];
    return { from, to, semitones: semitonesBetween(from.midi, to.midi) };
  });
}

export const linkTriadVoices = (source: Triad, target: Triad) => linkChordVoices(source, target);

export type RecognizedQuality = TriadQuality | SeventhQuality | "diminished";

export const CHORDS = {
  major: { name: { fr: "Majeur", en: "Major" }, offsets: [0, 4, 7] },
  minor: { name: { fr: "Mineur", en: "Minor" }, offsets: [0, 3, 7] },
  diminished: { name: { fr: "Diminué", en: "Diminished" }, offsets: [0, 3, 6] },
  augmented: { name: { fr: "Augmenté", en: "Augmented" }, offsets: [0, 4, 8] },
  sus2: { name: { fr: "Seconde suspendue (sus2)", en: "Suspended second (sus2)" }, offsets: [0, 2, 7] },
  sus4: { name: { fr: "Quarte suspendue (sus4)", en: "Suspended fourth (sus4)" }, offsets: [0, 5, 7] },
  maj7: { name: { fr: "Septième majeure (maj7)", en: "Major seventh (maj7)" }, offsets: [0, 4, 7, 11] },
  "7": { name: { fr: "Septième de dominante (7)", en: "Dominant seventh (7)" }, offsets: [0, 4, 7, 10] },
  m7: { name: { fr: "Mineur septième (m7)", en: "Minor seventh (m7)" }, offsets: [0, 3, 7, 10] },
} as const;

export type ChordQuality = keyof typeof CHORDS;

const CHORD_PATTERNS = [
  { quality: "major", offsets: CHORDS["major"].offsets, name: "majeur", suffix: "" },
  { quality: "minor", offsets: CHORDS["minor"].offsets, name: "mineur", suffix: "m" },
  { quality: "diminished", offsets: CHORDS["diminished"].offsets, name: "diminué", suffix: "°" },
  { quality: "maj7", offsets: CHORDS["maj7"].offsets, name: "maj7", suffix: "maj7" },
  { quality: "m7", offsets: CHORDS["m7"].offsets, name: "m7", suffix: "m7" },
  { quality: "7", offsets: CHORDS["7"].offsets, name: "7", suffix: "7" },
] as const satisfies readonly {
  quality: RecognizedQuality;
  offsets: readonly number[];
  name: string;
  suffix: string;
}[];

export function buildChord(root: number, quality: ChordQuality, inversion: Inversion | 3 = 0) {
  const { offsets } = CHORDS[quality];
  if (!Number.isInteger(inversion) || inversion < 0 || inversion >= offsets.length) {
    throw new RangeError(`Renversement hors domaine : ${inversion}`);
  }
  const suspended = quality === "sus2" || quality === "sus4";
  const notes = offsets.map((offset, index) => ({
    midi: transposeMidi(root, offset + (index < inversion ? SEMITONES_PER_OCTAVE : 0)),
    role: suspended && index === 1 ? undefined : CHORD_ROLES[index],
  }));
  return [...notes.slice(inversion), ...notes.slice(0, inversion)];
}

const NOTE_SYMBOLS = ["C", "D♭", "D", "E♭", "E", "F", "F♯", "G", "A♭", "A", "B♭", "B"];
const FRENCH_PITCHES = ["Do", "Ré♭", "Ré", "Mi♭", "Mi", "Fa", "Fa♯", "Sol", "La♭", "La", "Si♭", "Si"];
const CHORD_ROLES = ["root", "third", "fifth", "seventh"] as const satisfies readonly HarmonicRole[];
const INVERSION_NAMES = ["État fondamental", "1er renversement", "2e renversement", "3e renversement"] as const;

export type IdentifiedChord = {
  kind: "chord";
  root: number; // Pitch class, 0 = Do.
  quality: RecognizedQuality;
  inversion: Inversion | 3;
  label: string;
  symbol: string;
  notes: ChordNote[];
};

export type ChordAnalysis =
  | IdentifiedChord
  | { kind: "interval"; semitones: number; notes: { midi: number }[] }
  | { kind: "notes"; notes: { midi: number }[] };

function pitchClass(midi: number): number {
  return (midi + SEMITONES_PER_OCTAVE) % SEMITONES_PER_OCTAVE;
}

export function identifyChord(midis: readonly number[]): ChordAnalysis {
  midis.forEach(assertMidiNote);
  const ordered = [...new Set(midis)].sort((a, b) => a - b);
  const pitches = new Set(ordered.map(pitchClass));

  for (const root of pitches) {
    for (const { quality, offsets, name, suffix } of CHORD_PATTERNS) {
      if (pitches.size !== offsets.length || !offsets.every((offset) => pitches.has(pitchClass(root + offset)))) continue;
      const notes = ordered.map((midi) => {
        const offset = pitchClass(pitchClass(midi) - root);
        const position = offsets.findIndex((value) => value === offset);
        return { midi, role: CHORD_ROLES[position] };
      });
      const inversion = CHORD_ROLES.indexOf(notes[0].role) as IdentifiedChord["inversion"];

      return {
        kind: "chord", root, quality, inversion, notes,
        label: `${FRENCH_PITCHES[root]} ${name} · ${INVERSION_NAMES[inversion]}`,
        symbol: NOTE_SYMBOLS[root] + suffix,
      };
    }
  }

  const notes = ordered.map((midi) => ({ midi }));
  return ordered.length === 2
    ? { kind: "interval", semitones: semitonesBetween(ordered[0], ordered[1]), notes }
    : { kind: "notes", notes };
}

type KeyMode = "major" | "minor";
type SavedHarmony = Pick<IdentifiedChord, "root" | "quality">;
type DegreeRule = readonly [offset: number, numeral: string, ...qualities: RecognizedQuality[]];

const DEGREE_RULES: Record<KeyMode, readonly DegreeRule[]> = {
  major: [
    [0, "I", "major", "maj7"], [2, "ii", "minor", "m7"], [4, "iii", "minor", "m7"],
    [5, "IV", "major", "maj7"], [7, "V", "major"], [7, "V7", "7"],
    [9, "vi", "minor", "m7"], [11, "vii°", "diminished"],
  ],
  minor: [
    [0, "i", "minor", "m7"], [2, "ii°", "diminished"], [3, "III", "major", "maj7"],
    [5, "iv", "minor", "m7"], [7, "v", "minor", "m7"], [7, "V", "major"], [7, "V7", "7"],
    [8, "VI", "major", "maj7"], [10, "VII", "major"], [11, "vii°", "diminished"],
  ],
};

export type ProgressionAnalysis = {
  key: { tonic: number; mode: KeyMode; label: string } | null;
  degrees: (string | null)[];
};

export function inferProgressionDegrees(chordHistory: readonly SavedHarmony[]): ProgressionAnalysis {
  const history = chordHistory.slice(-6);
  const undetermined = { key: null, degrees: history.map(() => null) };
  if (history.length < 3 || new Set(history.map(({ root }) => root)).size < 2) return undetermined;

  const modes = ["major", "minor"] as const;
  const candidates = FRENCH_PITCHES.flatMap((pitch, tonic) => modes.map((mode) => {
    const tonicDegree = mode === "major" ? "I" : "i";
    const degrees = history.map(({ root, quality }) => {
      const offset = pitchClass(root - tonic);
      return DEGREE_RULES[mode].find(([degreeOffset, , ...qualities]) =>
        offset === degreeOffset && qualities.includes(quality),
      )?.[1] ?? null;
    });
    const matches = degrees.filter((degree) => degree !== null).length;
    // Fit the harmony first, then use the phrase boundaries and resolved dominants.
    const score = degrees.reduce((total, degree, index) => {
      if (!degree) return total;
      const isTonic = degree === tonicDegree;
      const resolves = (degree === "V" || degree === "V7") && degrees[index + 1] === tonicDegree;
      const boundary = index === 0 || index === degrees.length - 1;
      return total + 4 + (isTonic && boundary ? 2 : 0) + (resolves ? 6 : 0);
    }, 0);
    const label = `${pitch} ${mode === "major" ? "majeur" : "mineur"}`;
    return { key: { tonic, mode, label }, degrees, matches, score };
  }));

  // Prefer a major reading when the progression equally supports both modes.
  const [best, runnerUp] = candidates.sort((a, b) =>
    b.score - a.score || Number(b.key.mode === "major") - Number(a.key.mode === "major"),
  );
  const tied = best.score === runnerUp.score && best.key.mode === runnerUp.key.mode;
  if (best.matches < 2 || tied) return undetermined;
  return { key: best.key, degrees: best.degrees };
}
