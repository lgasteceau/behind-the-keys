import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useMusicStore } from "./useMusicStore";

const preferencesKey = "behind-the-keys:preferences";

describe("music preferences", () => {
  beforeEach(() => {
    const values = new Map<string, string>();
    vi.stubGlobal("localStorage", {
      getItem: (key: string) => values.get(key) ?? null,
      setItem: (key: string, value: string) => values.set(key, value),
    });
    useMusicStore.getState().loadPreferences();
  });

  afterEach(() => {
    useMusicStore.setState(useMusicStore.getInitialState());
    vi.unstubAllGlobals();
  });

  it("defaults to French and preserves the current lesson across language changes", () => {
    const music = useMusicStore.getState();
    expect(music).toMatchObject({ locale: "fr", notation: "doremi" });
    music.selectLesson("3.2");
    music.setLocale("en");
    expect(useMusicStore.getState()).toMatchObject({ lessonId: "3.2", locale: "en", notation: "cde" });
    music.setLocale("fr");
    expect(useMusicStore.getState()).toMatchObject({ lessonId: "3.2", locale: "fr", notation: "doremi" });
  });

  it("restores manual notation overrides independently of language and volume", () => {
    const music = useMusicStore.getState();
    music.setLocale("en");
    music.setNotation("doremi");
    music.setMasterVolume(72);
    music.setLocale("en");
    useMusicStore.setState(useMusicStore.getInitialState());
    music.loadPreferences();
    expect(useMusicStore.getState()).toMatchObject({ locale: "en", notation: "doremi", masterVolume: 72 });

    music.setLocale("fr");
    music.setNotation("cde");
    music.setLocale("en");
    expect(useMusicStore.getState()).toMatchObject({ locale: "en", notation: "cde", masterVolume: 72 });
  });

  it("defaults to 90 BPM for existing preferences and restores the updated tempo", () => {
    localStorage.setItem(preferencesKey, JSON.stringify({ locale: "en", notation: "doremi", masterVolume: 65 }));
    const music = useMusicStore.getState();
    music.loadPreferences();
    expect(useMusicStore.getState().bpm).toBe(90);

    music.setBpm(112);
    music.setMasterVolume(72);
    useMusicStore.setState(useMusicStore.getInitialState());
    music.loadPreferences();
    expect(useMusicStore.getState()).toMatchObject({ bpm: 112, locale: "en", notation: "doremi", masterVolume: 72 });
  });

  it("clamps tempo to 50–160 BPM and ignores non-finite updates", () => {
    const music = useMusicStore.getState();
    music.setBpm(20);
    expect(useMusicStore.getState().bpm).toBe(50);
    music.setBpm(200);
    music.setBpm(Number.NaN);
    expect(useMusicStore.getState().bpm).toBe(160);
    localStorage.setItem(preferencesKey, JSON.stringify({ bpm: "80" }));
    music.loadPreferences();
    expect(useMusicStore.getState().bpm).toBe(90);
  });

  it("restores the existing English notation preference for French users", () => {
    localStorage.setItem(preferencesKey, JSON.stringify({ notation: "english", masterVolume: 65 }));
    useMusicStore.getState().loadPreferences();
    expect(useMusicStore.getState()).toMatchObject({ locale: "fr", notation: "cde", masterVolume: 65 });
  });
});

describe("notes en cours d’écoute", () => {
  afterEach(() => useMusicStore.setState(useMusicStore.getInitialState()));

  it("maintient une liste distincte de la sélection, sans doublons", () => {
    const music = useMusicStore.getState();
    music.selectNotes([48, 52]);
    music.setSoundingMidis([48, 48]);
    music.addSoundingMidi(55);
    music.addSoundingMidi(55);
    music.removeSoundingMidi(48);

    expect(useMusicStore.getState()).toMatchObject({
      activeMidis: [48, 52],
      soundingMidis: [55],
    });
    music.resetNotes();
    expect(useMusicStore.getState().soundingMidis).toEqual([]);
  });
});
