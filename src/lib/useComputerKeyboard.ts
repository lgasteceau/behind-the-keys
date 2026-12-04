"use client";

import { useEffect, useEffectEvent, useState } from "react";
import { computerKeyboard } from "./computerKeyboard";

const midiByCode = new Map<string, number>(computerKeyboard.map(({ code, midi }) => [code, midi]));

function usesKeyboardControls(target: EventTarget | undefined) {
  return target instanceof Element && (
    (target instanceof HTMLElement && target.isContentEditable) ||
    target.closest('input, textarea, select, [role="textbox"], [role="searchbox"], [role="combobox"], #settings-panel') !== null
  );
}

export function useComputerKeyboard(onNoteOn: (midi: number) => void): readonly number[] {
  const [heldNotes, setHeldNotes] = useState<readonly number[]>([]);
  const notifyNoteOn = useEffectEvent(onNoteOn);

  useEffect(() => {
    const held = new Set<number>();

    function handleKeyDown(event: KeyboardEvent) {
      if (event.defaultPrevented || event.isComposing || event.metaKey || event.ctrlKey || event.altKey) return;

      const midi = midiByCode.get(event.code);
      if (midi === undefined || usesKeyboardControls(event.composedPath()[0])) return;

      event.preventDefault();
      if (event.repeat || held.has(midi)) return;

      held.add(midi);
      setHeldNotes([...held]);
      notifyNoteOn(midi);
    }

    function handleKeyUp(event: KeyboardEvent) {
      const midi = midiByCode.get(event.code);
      if (midi !== undefined && held.delete(midi)) setHeldNotes([...held]);
    }

    function clearHeldNotes() {
      if (held.size === 0) return;
      held.clear();
      setHeldNotes([]);
    }

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    window.addEventListener("blur", clearHeldNotes);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
      window.removeEventListener("blur", clearHeldNotes);
    };
  }, []);

  return heldNotes;
}
