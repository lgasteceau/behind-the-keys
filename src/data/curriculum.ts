import { buildMajorScale, buildSeventhChord, buildTriad, getDiatonicTriad, getMajorPentatonicMidis, noteNameToMidi, transposeMidi } from "../lib/musicTheory";

export const DO_3 = noteNameToMidi("C3");
export const DO_4 = noteNameToMidi("C4");
export const FA_3 = noteNameToMidi("F3");
export const CLOSE_F_INVERSION = 2;

const SI_3 = noteNameToMidi("B3");
const E_4 = noteNameToMidi("E4");
const pair = (from: number, distance: number) => [from, transposeMidi(from, distance)];
const doMajor = buildMajorScale(DO_3);

export const cadenceDegrees = {
  1: { numeral: "I", notes: getDiatonicTriad(DO_3, 1) },
  4: { numeral: "IV", notes: getDiatonicTriad(DO_3, 4) },
  5: { numeral: "V", notes: getDiatonicTriad(DO_3, 5) },
} as const;

export const seventhExamples = [
  { id: "triad", notes: buildTriad(DO_4, "major") },
  { id: "maj7", notes: buildSeventhChord(DO_4, "maj7") },
  { id: "7", notes: buildSeventhChord(DO_4, "7") },
] as const;

export const seventhTargets: readonly number[] = [seventhExamples[1].notes[3].midi, seventhExamples[2].notes[3].midi];

const [d, f, a, c] = buildSeventhChord(noteNameToMidi("D3"), "m7");
const [g, b, d4, f4] = buildSeventhChord(noteNameToMidi("G3"), "7");
const [c3, e, fifth, seventh] = buildSeventhChord(DO_3, "maj7");

// Keep two common tones at each change, with the other voices moving by a semitone or a tone.
export const jazzChords = {
  ii: { degree: "ii7", symbol: "Dm7", notes: [f, a, c, { ...d, midi: transposeMidi(d.midi, 12) }] },
  V: { degree: "V7", symbol: "G7", notes: [{ ...f4, midi: transposeMidi(f4.midi, -12) }, g, b, d4] },
  I: { degree: "Imaj7", symbol: "Cmaj7", notes: [e, fifth, seventh, { ...c3, midi: DO_4 }] },
} as const;

export const jazzOrder = ["ii", "V", "I"] as const;
export type JazzDegree = (typeof jazzOrder)[number];

export const improvisationMidis = getMajorPentatonicMidis(DO_4);
export const improvisationGoal = 4;
const accompanimentVoicings = [
  ["Cmaj7", "C3", "maj7"],
  ["Am7", "A2", "m7"],
  ["Fmaj7", "F2", "maj7"],
  ["G7", "G2", "7"],
] as const;
export const accompaniment = accompanimentVoicings.map(([label, root, quality]) => ({
  label,
  midis: buildSeventhChord(noteNameToMidi(root), quality).map(({ midi }) => midi),
}));

export const primaryDegrees = [1, 4, 5] as const;
export const cadenceOrder = [...primaryDegrees, 1] as const;

// BWV 846, mesures 1 à 4, manuscrit autographe D-B Mus.ms. Bach P 415.
const preludeMotif = [0, 1, 2, 3, 4, 2, 3, 4] as const;
const cMajorVoicing = ["C4", "E4", "G4", "C5", "E5"] as const;

const preludeVoicings = [
  { number: 1, symbol: "C", degree: "I", voicing: cMajorVoicing, roles: ["root", "third", "fifth", "root", "third"] },
  { number: 2, symbol: "Dm7/C", degree: "ii7", voicing: ["C4", "D4", "A4", "D5", "F5"], roles: ["seventh", "root", "fifth", "root", "third"] },
  { number: 3, symbol: "G7/B", degree: "V7", voicing: ["B3", "D4", "G4", "D5", "F5"], roles: ["third", "fifth", "root", "fifth", "seventh"] },
  { number: 4, symbol: "C", degree: "I", voicing: cMajorVoicing, roles: ["root", "third", "fifth", "root", "third"] },
] as const;

export const preludeMeasures = preludeVoicings.map(({ voicing, roles, ...measure }) => {
  const notes = voicing.map((name, voice) => ({ midi: noteNameToMidi(name), role: roles[voice] }));
  return {
    ...measure,
    notes,
    attacks: [...preludeMotif, ...preludeMotif].map((voice) => notes[voice]),
  };
});
export type PreludeMeasure = (typeof preludeMeasures)[number];

export type Example = { id: string; detail?: string; midis: readonly number[] };
type Lesson = {
  id: string;
} & (
  | { kind: "cadence" | "prelude" | "seventh" | "jazz" | "improvisation" }
  | ({ targetMidis: readonly number[] } & (
    | { kind: "interval" | "scale"; initialMidis: readonly number[]; examples: readonly Example[] }
    | { kind: "triad" | "inversion" }
  ))
);

export const chapters = [
  {
    id: 1,
    lessons: [
      {
        id: "1.1",
        kind: "interval",
        initialMidis: [SI_3],
        examples: [
          { id: "e-f", detail: "+1", midis: pair(E_4, 1) },
          { id: "c-d", detail: "+2", midis: pair(DO_4, 2) },
          { id: "b-c", detail: "+1", midis: pair(SI_3, 1) },
        ],
        targetMidis: pair(SI_3, 1),
      },
      {
        id: "1.2",
        kind: "scale",
        initialMidis: [DO_3],
        examples: [
          { id: "c-scale", midis: doMajor },
          { id: "f-scale", midis: buildMajorScale(FA_3) },
        ],
        targetMidis: doMajor,
      },
      {
        id: "1.3",
        kind: "interval",
        initialMidis: [DO_4],
        examples: [
          { id: "major-third", detail: "+4", midis: pair(DO_4, 4) },
          { id: "minor-third", detail: "+3", midis: pair(DO_4, 3) },
          { id: "perfect-fifth", detail: "+7", midis: pair(DO_4, 7) },
        ],
        targetMidis: pair(DO_4, 7),
      },
    ],
  },
  {
    id: 2,
    lessons: [
      {
        id: "2.1",
        kind: "triad",
        targetMidis: buildTriad(DO_4, "minor").map(({ midi }) => midi),
      },
      {
        id: "2.2",
        kind: "inversion",
        targetMidis: buildTriad(FA_3, "major", CLOSE_F_INVERSION).map(({ midi }) => midi),
      },
    ],
  },
  {
    id: 3,
    lessons: [
      {
        id: "3.1",
        kind: "cadence",
      },
      {
        id: "3.2",
        kind: "prelude",
      },
    ],
  },
  {
    id: 4,
    lessons: [
      {
        id: "4.1",
        kind: "seventh",
      },
      {
        id: "4.2",
        kind: "jazz",
      },
      {
        id: "4.3",
        kind: "improvisation",
      },
    ],
  },
] as const satisfies readonly { id: number; lessons: readonly Lesson[] }[];

export const lessons = chapters.flatMap((chapter) =>
  [...chapter.lessons].map((lesson) => ({ ...lesson, chapterId: chapter.id })),
);

export type CourseLesson = (typeof lessons)[number];
export type LessonId = CourseLesson["id"];
