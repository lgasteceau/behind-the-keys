import { noteNameToMidi } from "./musicTheory";

export type ComputerLayout = "azerty" | "qwerty";

// KeyboardEvent.code describes the physical position. The legends below are for French AZERTY and US QWERTY.
const KEYS = [
  ["KeyZ", "W", "Z"], ["KeyS", "S", "S"], ["KeyX", "X", "X"], ["KeyD", "D", "D"],
  ["KeyC", "C", "C"], ["KeyV", "V", "V"], ["KeyG", "G", "G"], ["KeyB", "B", "B"],
  ["KeyH", "H", "H"], ["KeyN", "N", "N"], ["KeyJ", "J", "J"], ["KeyM", ",", "M"],
  ["KeyQ", "A", "Q"], ["Digit2", "é", "2"], ["KeyW", "Z", "W"], ["Digit3", '"', "3"],
  ["KeyE", "E", "E"], ["KeyR", "R", "R"], ["Digit5", "(", "5"], ["KeyT", "T", "T"],
  ["Digit6", "-", "6"], ["KeyY", "Y", "Y"], ["Digit7", "è", "7"], ["KeyU", "U", "U"],
] as const;

const firstMidi = noteNameToMidi("C3");

export const computerKeyboard = KEYS.map(([code, azerty, qwerty], offset) => ({
  code, midi: firstMidi + offset, azerty, qwerty,
}));
