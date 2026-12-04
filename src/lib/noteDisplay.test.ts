import { describe, expect, it } from "vitest";
import { formatChordSymbol, formatNoteText, formatMidi, formatPitch } from "./noteDisplay";

describe("affichage des notes dans les deux notations", () => {
  it("conserve l’octave et l’altération des touches et de la portée", () => {
    expect(formatMidi(59, "doremi")).toBe("Si3");
    expect(formatMidi(61, "doremi")).toBe("Do♯4");
    expect(formatMidi(61, "cde")).toBe("C♯4");
    expect(formatPitch("B♭4", "doremi")).toBe("Si♭4");
    expect(formatPitch("F♯♯5", "doremi")).toBe("Fa♯♯5");
  });

  it("conserve la qualité et traduit la basse d’un symbole d’accord", () => {
    expect(formatChordSymbol("B♭m7/D♭", "doremi")).toBe("Si♭m7/Ré♭");
    expect(formatChordSymbol("Dm7/C", "cde")).toBe("Dm7/C");
  });

  it("uses the chosen notation only for marked notes", () => {
    expect(formatNoteText("{D} minor seventh over {C}", "doremi")).toBe("Ré minor seventh over Do");
    expect(formatNoteText("Ajoute {B♭4} à La main.", "cde")).toBe("Ajoute B♭4 à La main.");
    expect(formatNoteText("{E}–{F}", "doremi")).toBe("Mi–Fa");
  });
});
