import { describe, expect, it } from "vitest";
import { formatChordSymbol, formatFrenchLabel, formatMidi, formatPitch } from "./noteDisplay";

describe("affichage des notes dans les deux notations", () => {
  it("conserve l’octave et l’altération des touches et de la portée", () => {
    expect(formatMidi(59, "french")).toBe("Si3");
    expect(formatMidi(61, "french")).toBe("Do♯4");
    expect(formatMidi(61, "english")).toBe("C♯4");
    expect(formatPitch("B♭4", "french")).toBe("Si♭4");
    expect(formatPitch("F♯♯5", "french")).toBe("Fa♯♯5");
  });

  it("conserve la qualité et traduit la basse d’un symbole d’accord", () => {
    expect(formatChordSymbol("B♭m7/D♭", "french")).toBe("Si♭m7/Ré♭");
    expect(formatChordSymbol("Dm7/C", "english")).toBe("Dm7/C");
  });

  it("préserve les descripteurs et les altérations des libellés pédagogiques", () => {
    expect(formatFrenchLabel("Ré mineur 7 sur basse Do", "english")).toBe("D mineur 7 sur basse C");
    expect(formatFrenchLabel("Si♭ majeur", "english")).toBe("B♭ majeur");
    expect(formatFrenchLabel("Mi–Fa", "french")).toBe("Mi–Fa");
  });
});
