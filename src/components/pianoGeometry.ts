const FIRST_MIDI = 48;
const KEY_COUNT = 24;
const WHITE_WIDTH = 50;
const BLACK_WIDTH = 30;
const BLACK_OFFSETS = new Map([
  [1, -4],
  [3, 4],
  [6, -6],
  [8, 0],
  [10, 6],
]);

export const KEY_TOP = 116;
export const WHITE_HEIGHT = 184;
export const BLACK_HEIGHT = 112;
export const KEYBOARD_WIDTH = 14 * WHITE_WIDTH;

let whiteKeys = 0;
export const pianoKeys = Array.from({ length: KEY_COUNT }, (_, index) => {
  const offset = BLACK_OFFSETS.get(index % 12);
  const isBlack = offset !== undefined;
  const boundary = whiteKeys * WHITE_WIDTH;
  const width = isBlack ? BLACK_WIDTH : WHITE_WIDTH;
  const x = isBlack ? boundary + offset - width / 2 : boundary;
  if (!isBlack) whiteKeys++;

  return { midi: FIRST_MIDI + index, x, center: x + width / 2, width, isBlack };
});

export const keyByMidi = new Map(pianoKeys.map((key) => [key.midi, key]));
