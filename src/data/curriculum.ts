import { buildMajorScale, buildSeventhChord, buildTriad, getDiatonicTriad, getMajorPentatonicMidis, noteNameToMidi, transposeMidi } from "@/lib/musicTheory";

export const DO_3 = noteNameToMidi("C3");
export const DO_4 = noteNameToMidi("C4");
export const FA_3 = noteNameToMidi("F3");
export const CLOSE_F_INVERSION = 2;

const SI_3 = noteNameToMidi("B3");
const E_4 = noteNameToMidi("E4");
const pair = (from: number, distance: number) => [from, transposeMidi(from, distance)];
const doMajor = buildMajorScale(DO_3);

export const cadenceDegrees = {
  1: { numeral: "I", name: "Do majeur", function: "Maison / Repos", notes: getDiatonicTriad(DO_3, 1) },
  4: { numeral: "IV", name: "Fa majeur", function: "Voyage / Ouverture", notes: getDiatonicTriad(DO_3, 4) },
  5: { numeral: "V", name: "Sol majeur", function: "Tension / Aimant", notes: getDiatonicTriad(DO_3, 5) },
} as const;

export const seventhExamples = [
  { label: "Do majeur (Triade)", shortLabel: "Triade", name: "Do majeur", notes: buildTriad(DO_4, "major") },
  { label: "Do maj7 (Rêveur)", shortLabel: "Do maj7", name: "Do maj7", notes: buildSeventhChord(DO_4, "maj7") },
  { label: "Do 7 (Tension Blues/Jazz)", shortLabel: "Do 7", name: "Do 7", notes: buildSeventhChord(DO_4, "7") },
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
  { symbol: "C", degree: "I", name: "Do majeur", voicing: cMajorVoicing, roles: ["root", "third", "fifth", "root", "third"] },
  { symbol: "Dm7/C", degree: "ii7", name: "Ré mineur 7 sur basse Do", voicing: ["C4", "D4", "A4", "D5", "F5"], roles: ["seventh", "root", "fifth", "root", "third"] },
  { symbol: "G7/B", degree: "V7", name: "Sol 7 sur basse Si", voicing: ["B3", "D4", "G4", "D5", "F5"], roles: ["third", "fifth", "root", "fifth", "seventh"] },
  { symbol: "C", degree: "I", name: "Retour à Do majeur", voicing: cMajorVoicing, roles: ["root", "third", "fifth", "root", "third"] },
] as const;

export const preludeMeasures = preludeVoicings.map(({ voicing, roles, ...measure }, index) => {
  const notes = voicing.map((name, voice) => ({ midi: noteNameToMidi(name), role: roles[voice] }));
  return {
    ...measure,
    number: index + 1,
    notes,
    attacks: [...preludeMotif, ...preludeMotif].map((voice) => notes[voice]),
  };
});
export type PreludeMeasure = (typeof preludeMeasures)[number];

export type Example = { label: string; shortLabel?: string; detail?: string; midis: readonly number[] };
type Lesson = {
  id: string;
  title: string;
  summary: string;
  explanation: string;
  challenge: { instruction: string };
} & (
  | { kind: "cadence" | "prelude" | "seventh" | "jazz" | "improvisation" }
  | ({ challenge: { targetMidis: readonly number[] } } & (
    | { kind: "interval" | "scale"; initialMidis: readonly number[]; examples: readonly Example[] }
    | { kind: "triad" | "inversion" }
  ))
);

export const chapters = [
  {
    title: "Les briques du son",
    lessons: [
      {
        id: "1.1",
        kind: "interval",
        title: "Le demi-ton et le ton",
        summary: "Deux touches voisines sont toujours à un demi-ton.",
        explanation: "Pour mesurer un écart, compte chaque pas vers la touche voisine, blanche ou noire. Entre Mi et Fa, comme entre Si et Do, les deux touches blanches se suivent directement. Deux demi-tons font un ton, comme de Do à Ré en passant par Do dièse.",
        initialMidis: [SI_3],
        examples: [
          { label: "Mi–Fa", detail: "+1", midis: pair(E_4, 1) },
          { label: "Do–Ré", detail: "+2", midis: pair(DO_4, 2) },
          { label: "Si–Do", detail: "+1", midis: pair(SI_3, 1) },
        ],
        challenge: {
          instruction: "Ajoute Do (C4) au Si (B3) allumé pour former un demi-ton.",
          targetMidis: pair(SI_3, 1),
        },
      },
      {
        id: "1.2",
        kind: "scale",
        title: "La gamme majeure",
        summary: "La même suite de pas permet de construire une gamme majeure à partir de n’importe quelle note.",
        explanation: "Une octave offre douze hauteurs différentes. La formule 2 – 2 – 1 – 2 – 2 – 2 – 1 demi-tons en choisit sept avant de retrouver la note de départ à l’octave. En partant de Do, ces pas tombent tous sur des touches blanches.",
        initialMidis: [DO_3],
        examples: [
          { label: "Gamme de Do", midis: doMajor },
          { label: "Gamme de Fa", midis: buildMajorScale(FA_3) },
        ],
        challenge: {
          instruction: "Complète la gamme de Do en choisissant les touches blanches de C3 à C4.",
          targetMidis: doMajor,
        },
      },
      {
        id: "1.3",
        kind: "interval",
        title: "Les intervalles fondamentaux",
        summary: "La quinte donne un appui stable et la tierce change la couleur.",
        explanation: "À sept demi-tons de Do, Sol forme une quinte juste qui sonne stable. Compare ensuite Do–Mi et Do–Mi bémol : ces tierces à quatre et trois demi-tons donnent les couleurs majeure et mineure.",
        initialMidis: [DO_4],
        examples: [
          { label: "Tierce majeure", shortLabel: "Tierce maj.", detail: "+4", midis: pair(DO_4, 4) },
          { label: "Tierce mineure", shortLabel: "Tierce min.", detail: "+3", midis: pair(DO_4, 3) },
          { label: "Quinte juste", shortLabel: "Quinte", detail: "+7", midis: pair(DO_4, 7) },
        ],
        challenge: {
          instruction: "Ajoute Sol (G4) au Do (C4) allumé pour construire la quinte juste.",
          targetMidis: pair(DO_4, 7),
        },
      },
    ],
  },
  {
    title: "L’anatomie des accords",
    lessons: [
      {
        id: "2.1",
        kind: "triad",
        title: "La recette 4 + 3",
        summary: "Un demi-ton suffit à faire passer un accord du majeur au mineur.",
        explanation: "Une triade réunit trois notes : la fondamentale, la tierce et la quinte. De Do à Mi puis à Sol, compte quatre puis trois demi-tons. En baissant Mi d’un demi-ton, la fondamentale et la quinte restent en place, tandis que la tierce donne à l’accord sa couleur mineure.",
        challenge: {
          instruction: "Clique sur la tierce Mi (E4) ou choisis Mineur pour la baisser d’un demi-ton.",
          targetMidis: buildTriad(DO_4, "minor").map(({ midi }) => midi),
        },
      },
      {
        id: "2.2",
        kind: "inversion",
        title: "L’économie de mouvement",
        summary: "Un renversement rapproche deux accords et réduit le déplacement de la main.",
        explanation: "Un renversement conserve les trois notes d’un accord et change celle qui est à la basse. En passant de Do majeur à Fa majeur avec Do à la basse, tu gardes ce Do sous le doigt. Mi monte alors d’un demi-ton vers Fa et Sol d’un ton vers La.",
        challenge: {
          instruction: "Joue Fa majeur avec Do à la basse (C4, F4, A4) ou choisis le deuxième renversement.",
          targetMidis: buildTriad(FA_3, "major", CLOSE_F_INVERSION).map(({ midi }) => midi),
        },
      },
    ],
  },
  {
    title: "Le moteur de la musique",
    lessons: [
      {
        id: "3.1",
        kind: "cadence",
        title: "Les 3 piliers",
        summary: "I, IV et V suffisent à faire entendre le départ, la tension et le retour.",
        explanation: "I installe le repos, IV ouvre le voyage et V appelle le retour à I. Ces trois accords couvrent les sept notes de la gamme et structurent de nombreux morceaux.",
        challenge: {
          instruction: "Explore I, IV et V, puis enchaîne V → I pour retrouver le repos.",
        },
      },
      {
        id: "3.2",
        kind: "prelude",
        title: "Le Prélude en Do majeur de Bach décodé",
        summary: "Sous les arpèges du BWV 846, quatre accords dessinent un départ et un retour.",
        explanation: "Bach reprend le même motif sur quatre accords. En Rayons X, les notes de chaque mesure se superposent et tu peux suivre celles qui gardent la même hauteur.",
        challenge: {
          instruction: "Observe les quatre mesures en Rayons X et repère les notes immobiles.",
        },
      },
    ],
  },
  {
    title: "Couleurs & Improvisation",
    lessons: [
      {
        id: "4.1",
        kind: "seventh",
        title: "La couleur des septièmes",
        summary: "Une quatrième note change la couleur de la triade de Do.",
        explanation: "Ajoute Si pour la couleur rêveuse de Do maj7. Abaisse-le en Si bémol pour la tension blues de Do 7.",
        challenge: {
          instruction: "Pars de la triade et ajoute Si (B4) ou Si bémol (Bb4) sur le clavier.",
        },
      },
      {
        id: "4.2",
        kind: "jazz",
        title: "La cadence II – V – I",
        summary: "Deux notes restent en place à chaque changement.",
        explanation: "Dans ce II–V–I de jazz, les autres doigts bougent d’un demi-ton ou d’un ton.",
        challenge: {
          instruction: "Joue Dm7 → G7 → Cmaj7 au clavier ou avec les boutons.",
        },
      },
      {
        id: "4.3",
        kind: "improvisation",
        title: "Premier terrain d’improvisation",
        summary: "Avec cinq notes, tu peux improviser sur toute la boucle.",
        explanation: "Do, Ré, Mi, Sol et La forment la pentatonique majeure de Do. Elles sonnent sur les quatre accords de la boucle, même quand tu changes leur ordre ou leur rythme.",
        challenge: {
          instruction: "Lance la boucle et joue au moins quatre touches éclairées différentes pendant l’accompagnement.",
        },
      },
    ],
  },
] as const satisfies readonly { title: string; lessons: readonly Lesson[] }[];

export const lessons = chapters.flatMap((chapter) =>
  [...chapter.lessons].map((lesson) => ({ ...lesson, chapterTitle: chapter.title })),
);

export type CourseLesson = (typeof lessons)[number];
export type LessonId = CourseLesson["id"];
