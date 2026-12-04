"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";

export type MidiStatus = "idle" | "connecting" | "unavailable" | "denied" | "waiting" | "connected";
type NoteOn = (midi: number, velocity: number, held: readonly number[]) => void;

export function useMidi(onNoteOn: NoteOn) {
  const [access, setAccess] = useState<MIDIAccess>();
  const [status, setStatus] = useState<MidiStatus>("idle");
  const [heldNotes, setHeldNotes] = useState<readonly number[]>([]);
  const connecting = useRef(false);
  const notifyNoteOn = useEffectEvent(onNoteOn);

  async function connect() {
    if (access || connecting.current) return;
    if (typeof navigator.requestMIDIAccess !== "function") {
      setStatus("unavailable");
      return;
    }

    connecting.current = true;
    setStatus("connecting");
    try {
      setAccess(await navigator.requestMIDIAccess());
    } catch {
      setStatus("denied");
    } finally {
      connecting.current = false;
    }
  }

  useEffect(() => {
    if (!access) return;
    const midiAccess = access;

    const inputs = new Map<MIDIInput, {
      held: Set<number>;
      handleMessage: (event: MIDIMessageEvent) => void;
    }>();

    function updateHeldNotes() {
      const notes = new Set<number>();
      for (const { held } of inputs.values()) {
        for (const channelNote of held) notes.add(channelNote % 128);
      }
      const current = [...notes];
      setHeldNotes(current);
      return current;
    }

    function syncInputs() {
      for (const [input, { handleMessage }] of inputs) {
        if (input.state === "connected" && midiAccess.inputs.get(input.id) === input) continue;
        input.removeEventListener("midimessage", handleMessage);
        inputs.delete(input);
      }

      for (const input of midiAccess.inputs.values()) {
        if (input.state !== "connected" || inputs.has(input)) continue;

        // A pitch can be held independently on several channels or devices.
        const held = new Set<number>();
        const handleMessage = ({ data }: MIDIMessageEvent) => {
          if (!data || data.length < 3) return;
          const [message, midi, velocity] = data;
          const command = message & 0xf0;
          const channel = message & 0x0f;
          const channelNote = channel * 128 + midi;

          if (command === 0x90 && velocity > 0) {
            held.add(channelNote);
            notifyNoteOn(midi, velocity / 127, updateHeldNotes());
          } else if (command === 0x80 || command === 0x90) {
            held.delete(channelNote);
            updateHeldNotes();
          }
        };

        inputs.set(input, { held, handleMessage });
        input.addEventListener("midimessage", handleMessage);
      }

      setStatus(inputs.size ? "connected" : "waiting");
      updateHeldNotes();
    }

    midiAccess.addEventListener("statechange", syncInputs);
    syncInputs();

    return () => {
      midiAccess.removeEventListener("statechange", syncInputs);
      for (const [input, { handleMessage }] of inputs) {
        input.removeEventListener("midimessage", handleMessage);
      }
    };
  }, [access]);

  return { connect, heldNotes, status };
}
