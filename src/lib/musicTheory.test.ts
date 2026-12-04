import { describe, expect, it } from "vitest";
import { buildMajorScale, buildSeventhChord, buildTriad, getDiatonicTriad, getMajorPentatonicMidis, identifyChord, inferProgressionDegrees, linkChordVoices, linkTriadVoices, midiToNoteName, noteNameToMidi, semitonesBetween, transposeMidi } from "./musicTheory";

describe("conversion des notes MIDI et de leurs noms", () => {
  it.each([
    [48, "C3"], [49, "C#3"], [50, "D3"], [51, "D#3"],
    [52, "E3"], [53, "F3"], [54, "F#3"], [55, "G3"],
    [56, "G#3"], [57, "A3"], [58, "A#3"], [59, "B3"],
    [60, "C4"], [61, "C#4"], [62, "D4"], [63, "D#4"],
    [64, "E4"], [65, "F4"], [66, "F#4"], [67, "G4"],
    [68, "G#4"], [69, "A4"], [70, "A#4"], [71, "B4"],
    [0, "C-1"], [127, "G9"],
  ])("associe %i à %s dans les deux sens", (midi, name) => {
    expect(midiToNoteName(midi)).toBe(name);
    expect(noteNameToMidi(name)).toBe(midi);
  });
});

describe("triades", () => {
  it("construit une triade majeure par écarts de +4 puis +3 demi-tons", () => {
    expect(buildTriad(60, "major")).toEqual([
      { midi: 60, role: "root" },
      { midi: 64, role: "third" },
      { midi: 67, role: "fifth" },
    ]);
  });
});

it("construit une triade mineure par écarts de +3 puis +4 demi-tons", () => {
  expect(buildTriad(60, "minor")).toEqual([
    { midi: 60, role: "root" },
    { midi: 63, role: "third" },
    { midi: 67, role: "fifth" },
  ]);
});

describe("renversements", () => {
  it.each([
    { inversion: 0, notes: [
      { midi: 53, role: "root" },
      { midi: 57, role: "third" },
      { midi: 60, role: "fifth" },
    ] },
    { inversion: 1, notes: [
      { midi: 57, role: "third" },
      { midi: 60, role: "fifth" },
      { midi: 65, role: "root" },
    ] },
    { inversion: 2, notes: [
      { midi: 60, role: "fifth" },
      { midi: 65, role: "root" },
      { midi: 69, role: "third" },
    ] },
  ] as const)("ordonne les notes de Fa majeur au renversement $inversion en conservant leurs rôles", ({ inversion, notes }) => {
    expect(buildTriad(53, "major", inversion)).toEqual(notes);
  });
});

describe("déplacements en demi-tons", () => {
  it.each([
    [60, 65, 5],
    [67, 65, -2],
    [60, 60, 0],
  ])("mesure le déplacement de %i à %i", (from, to, distance) => {
    expect(semitonesBetween(from, to)).toBe(distance);
  });
});

describe("mouvements de voix", () => {
  it.each([
    { inversion: 0, movements: [[60, 60, 0], [64, 53, -11], [67, 57, -10]] },
    { inversion: 1, movements: [[60, 60, 0], [64, 57, -7], [67, 65, -2]] },
    { inversion: 2, movements: [[60, 60, 0], [64, 65, 1], [67, 69, 2]] },
  ] as const)("garde le Do commun de Do majeur vers Fa majeur au renversement $inversion", ({ inversion, movements }) => {
    const source = buildTriad(60, "major");
    const target = buildTriad(53, "major", inversion);

    expect(linkTriadVoices(source, target).map(({ from, to, semitones }) => [
      from.midi, to.midi, semitones,
    ])).toEqual(movements);
  });
});

describe("transposition en demi-tons", () => {
  it.each([[64, 1, 65], [59, 1, 60], [60, 2, 62], [60, 7, 67], [64, -1, 63]])(
    "déplace %i de %i demi-tons vers %i",
    (from, distance, to) => expect(transposeMidi(from, distance)).toBe(to),
  );

  it("refuse les déplacements hors du domaine MIDI et les fractions de demi-ton", () => {
    expect(() => transposeMidi(127, 1)).toThrow(RangeError);
    expect(() => transposeMidi(0, -1)).toThrow(RangeError);
    expect(() => transposeMidi(60, 0.5)).toThrow(RangeError);
  });
});

describe("gamme majeure", () => {
  it.each([
    [48, [48, 50, 52, 53, 55, 57, 59, 60]],
    [53, [53, 55, 57, 58, 60, 62, 64, 65]],
    [115, [115, 117, 119, 120, 122, 124, 126, 127]],
  ])("construit sept degrés et retrouve la tonique à l’octave depuis %i", (tonic, notes) => {
    expect(buildMajorScale(tonic)).toEqual(notes);
  });

  it("refuse une gamme dont l’octave dépasse le domaine MIDI", () => {
    expect(() => buildMajorScale(116)).toThrow(RangeError);
  });
});

describe("degrés majeurs", () => {
  it.each([
    { degree: 1, name: "Do majeur", midis: [48, 52, 55] },
    { degree: 4, name: "Fa majeur", midis: [53, 57, 60] },
    { degree: 5, name: "Sol majeur", midis: [55, 59, 62] },
  ] as const)("construit $name au degré $degree de Do", ({ degree, midis }) => {
    expect(getDiatonicTriad(48, degree)).toEqual([
      { midi: midis[0], role: "root" },
      { midi: midis[1], role: "third" },
      { midi: midis[2], role: "fifth" },
    ]);
  });

  it("transpose les degrés avec la tonique", () => {
    expect(getDiatonicTriad(53, 4).map(({ midi }) => midi)).toEqual([58, 62, 65]);
  });
});

describe("accords de septième", () => {
  it.each([
    { quality: "maj7", midis: [60, 64, 67, 71] },
    { quality: "m7", midis: [60, 63, 67, 70] },
    { quality: "7", midis: [60, 64, 67, 70] },
  ] as const)("construit Do $quality et conserve les quatre rôles", ({ quality, midis }) => {
    expect(buildSeventhChord(60, quality)).toEqual([
      { midi: midis[0], role: "root" },
      { midi: midis[1], role: "third" },
      { midi: midis[2], role: "fifth" },
      { midi: midis[3], role: "seventh" },
    ]);
  });

  it("transpose l’accord et vérifie la limite MIDI de la septième", () => {
    expect(buildSeventhChord(116, "maj7").map(({ midi }) => midi)).toEqual([116, 120, 123, 127]);
    expect(() => buildSeventhChord(117, "maj7")).toThrow(RangeError);
  });
});

describe("gamme pentatonique majeure", () => {
  it.each([
    [60, [60, 62, 64, 67, 69]],
    [53, [53, 55, 57, 60, 62]],
    [118, [118, 120, 122, 125, 127]],
  ])("construit les cinq notes depuis %i", (tonique, notes) => {
    expect(getMajorPentatonicMidis(tonique)).toEqual(notes);
  });

  it("refuse les toniques et les résultats hors du domaine MIDI", () => {
    expect(() => getMajorPentatonicMidis(-1)).toThrow(RangeError);
    expect(() => getMajorPentatonicMidis(119)).toThrow(RangeError);
  });
});

it("relie les quatre voix de G7 à Cmaj7 avec deux notes communes", () => {
  const [g, b, d, f] = buildSeventhChord(55, "7");
  const [c, e, fifth, seventh] = buildSeventhChord(48, "maj7");
  expect(linkChordVoices(
    [{ ...f, midi: 53 }, g, b, d],
    [e, fifth, seventh, { ...c, midi: 60 }],
  ).map(({ semitones }) => semitones)).toEqual([-1, 0, 0, -2]);
});

describe("reconnaissance harmonique en direct", () => {
  it.each([
    { midis: [67, 60, 64], root: 0, quality: "major", inversion: 0, label: "Do majeur · État fondamental", symbol: "C" },
    { midis: [65, 57, 60], root: 5, quality: "major", inversion: 1, label: "Fa majeur · 1er renversement", symbol: "F" },
    { midis: [72, 81, 77], root: 5, quality: "major", inversion: 2, label: "Fa majeur · 2e renversement", symbol: "F" },
    { midis: [57, 60, 64], root: 9, quality: "minor", inversion: 0, label: "La mineur · État fondamental", symbol: "Am" },
    { midis: [59, 62, 65], root: 11, quality: "diminished", inversion: 0, label: "Si diminué · État fondamental", symbol: "B°" },
    { midis: [60, 64, 67, 71], root: 0, quality: "maj7", inversion: 0, label: "Do maj7 · État fondamental", symbol: "Cmaj7" },
    { midis: [67, 69, 72, 76], root: 9, quality: "m7", inversion: 3, label: "La m7 · 3e renversement", symbol: "Am7" },
    { midis: [35, 67, 74, 77], root: 7, quality: "7", inversion: 1, label: "Sol 7 · 1er renversement", symbol: "G7" },
  ])("reconnaît $label à partir de $midis", ({ midis, ...chord }) => {
    expect(identifyChord(midis)).toMatchObject({ kind: "chord", ...chord });
  });

  it("conserve chaque hauteur et son rôle dans l’ordre grave-aigu, avec les doublures", () => {
    const midis = [62, 82, 77, 65, 56, 62];
    expect(identifyChord(midis)).toMatchObject({
      kind: "chord", root: 10, quality: "7", inversion: 3,
      notes: [
        { midi: 56, role: "seventh" }, { midi: 62, role: "third" },
        { midi: 65, role: "fifth" }, { midi: 77, role: "fifth" }, { midi: 82, role: "root" },
      ],
    });
    expect(midis).toEqual([62, 82, 77, 65, 56, 62]);
  });

  it("renvoie l’intervalle exact même lorsqu’il dépasse l’octave", () => {
    expect(identifyChord([76, 48])).toEqual({
      kind: "interval", semitones: 28, notes: [{ midi: 48 }, { midi: 76 }],
    });
    expect(identifyChord([60, 48])).toMatchObject({ kind: "interval", semitones: 12 });
  });

  it.each([[], [60], [60, 61, 62], [60, 62, 64, 67, 71]].map((midis) => ({ midis })))("renvoie les notes seules pour $midis", ({ midis }) => {
    expect(identifyChord(midis)).toEqual({ kind: "notes", notes: midis.map((midi) => ({ midi })) });
  });
});

describe("estimation de tonalité et degrés d’une progression", () => {
  const cmaj7 = { root: 0, quality: "maj7" } as const;
  const am7 = { root: 9, quality: "m7" } as const;
  const fmaj7 = { root: 5, quality: "maj7" } as const;
  const g7 = { root: 7, quality: "7" } as const;
  const g = { root: 7, quality: "major" } as const;
  const em = { root: 4, quality: "minor" } as const;
  const bDim = { root: 11, quality: "diminished" } as const;
  const dm7 = { root: 2, quality: "m7" } as const;
  const a7 = { root: 9, quality: "7" } as const;
  const dm = { root: 2, quality: "minor" } as const;
  const db = { root: 1, quality: "major" } as const;

  it.each([
    { voicings: [[52, 55, 59], [57, 60, 64], [53, 57, 60]], symbols: ["Em", "Am", "F"], degrees: ["iii", "vi", "IV"] },
    { voicings: [[52, 55, 59], [57, 60, 64], [53, 57, 60], [57, 60, 65]], symbols: ["Em", "Am", "F", "F"], degrees: ["iii", "vi", "IV", "IV"] },
  ])("estime Do majeur pour les accords enregistrés $symbols", ({ voicings, symbols, degrees }) => {
    const history = voicings.map(identifyChord).filter((analysis) => analysis.kind === "chord");
    expect(history.map(({ symbol }) => symbol)).toEqual(symbols);
    expect(inferProgressionDegrees(history)).toEqual({
      key: { tonic: 0, mode: "major", label: "Do majeur" },
      degrees,
    });
  });

  it("annote la boucle Cmaj7 → Am7 → Fmaj7 → G7 en Do majeur", () => {
    expect(inferProgressionDegrees([cmaj7, am7, fmaj7, g7])).toEqual({
      key: { tonic: 0, mode: "major", label: "Do majeur" },
      degrees: ["I", "vi", "IV", "V7"],
    });
  });

  it("reconnaît la dominante et la résolution en Ré mineur", () => {
    expect(inferProgressionDegrees([dm7, g, a7, dm])).toEqual({
      key: { tonic: 2, mode: "minor", label: "Ré mineur" },
      degrees: ["i", null, "V7", "i"],
    });
  });

  it("utilise les six derniers accords et annote le ii, le iii et le vii°", () => {
    expect(inferProgressionDegrees([db, dm7, em, bDim, fmaj7, g, cmaj7])).toEqual({
      key: { tonic: 0, mode: "major", label: "Do majeur" },
      degrees: ["ii", "iii", "vii°", "IV", "V", "I"],
    });
  });

  it("laisse les degrés indéterminés en l’absence d’indices suffisants", () => {
    expect(inferProgressionDegrees([])).toEqual({ key: null, degrees: [] });
    expect(inferProgressionDegrees([am7, g7])).toEqual({ key: null, degrees: [null, null] });
    expect(inferProgressionDegrees([cmaj7, cmaj7, cmaj7])).toEqual({
      key: null, degrees: [null, null, null],
    });
  });

  it("annote un accord chromatique sans lui attribuer de degré diatonique", () => {
    expect(inferProgressionDegrees([fmaj7, db, g7, cmaj7])).toMatchObject({
      key: { tonic: 0, mode: "major" },
      degrees: ["IV", null, "V7", "I"],
    });
  });
});
