import { midiToNoteName } from "./musicTheory";

export type NoteNotation = "doremi" | "cde";

const PITCH_NAMES = [
  ["C", "Do"], ["D", "Ré"], ["E", "Mi"], ["F", "Fa"],
  ["G", "Sol"], ["A", "La"], ["B", "Si"],
] as const;

export function formatPitch(name: string, notation: NoteNotation): string {
  const pitch = PITCH_NAMES.find(([letter]) => letter === name[0]);
  if (!pitch) return name;
  return pitch[notation === "doremi" ? 1 : 0] + name.slice(1).replace(/^(#+|b+)/, (signs) =>
    (signs[0] === "#" ? "♯" : "♭").repeat(signs.length),
  );
}

export function formatMidi(midi: number, notation: NoteNotation): string {
  return formatPitch(midiToNoteName(midi), notation);
}

export function formatChordSymbol(symbol: string, notation: NoteNotation): string {
  return symbol.split("/").map((part) => formatPitch(part, notation)).join("/");
}

// Braces mark note tokens in translated musical text, so language and notation can vary independently.
export function formatNoteText(text: string, notation: NoteNotation): string {
  return text.replace(/\{([A-G][♭♯]?(?:\d+)?)\}/g, (_, pitch: string) => formatPitch(pitch, notation));
}

const PITCH_CLASSES = ["C", "D♭", "D", "E♭", "E", "F", "F♯", "G", "A♭", "A", "B♭", "B"];

export function formatPitchClass(pitchClass: number, notation: NoteNotation): string {
  return formatPitch(PITCH_CLASSES[pitchClass], notation);
}
