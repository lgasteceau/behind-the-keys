import { midiToNoteName } from "./musicTheory";

export type NoteNotation = "french" | "english";

const PITCH_NAMES = [
  ["C", "Do"], ["D", "Ré"], ["E", "Mi"], ["F", "Fa"],
  ["G", "Sol"], ["A", "La"], ["B", "Si"],
] as const;

export function formatPitch(name: string, notation: NoteNotation): string {
  const pitch = PITCH_NAMES.find(([letter]) => letter === name[0]);
  if (!pitch) return name;
  return pitch[notation === "french" ? 1 : 0] + name.slice(1).replace(/^(#+|b+)/, (signs) =>
    (signs[0] === "#" ? "♯" : "♭").repeat(signs.length),
  );
}

export function formatMidi(midi: number, notation: NoteNotation): string {
  return formatPitch(midiToNoteName(midi), notation);
}

export function formatChordSymbol(symbol: string, notation: NoteNotation): string {
  return symbol.split("/").map((part) => formatPitch(part, notation)).join("/");
}

// For authored musical labels with French note names, such as “Mi–Fa” or “Ré mineur 7 sur basse Do”.
export function formatFrenchLabel(label: string, notation: NoteNotation): string {
  if (notation === "french") return label;
  return label.replace(/\b(Do|Ré|Mi|Fa|Sol|La|Si)(?![\p{L}])/gu, (name) =>
    PITCH_NAMES.find(([, solfege]) => solfege === name)![0],
  );
}
