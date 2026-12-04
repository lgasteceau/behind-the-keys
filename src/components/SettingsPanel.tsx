import { Cable, RotateCcw, Settings, X } from "lucide-react";
import { useRef, useState } from "react";
import { computerKeyboard, type ComputerLayout } from "@/lib/computerKeyboard";
import { formatMidi, type NoteNotation } from "@/lib/noteDisplay";
import type { MidiStatus } from "@/lib/useMidi";
import { useMusicStore } from "@/store/useMusicStore";
import { keyByMidi } from "./pianoGeometry";

const NOTATIONS = [
  { value: "french", label: "Français", example: "Do Ré Mi" },
  { value: "english", label: "Anglo-saxon", example: "C D E" },
] as const;

const PIANO_COLUMNS = [1, 2, 3, 4, 5, 7, 8, 9, 10, 11, 12, 13];

function KeyboardGuide({ notation, layout }: { notation: NoteNotation; layout: ComputerLayout }) {
  return [0, 1].map((octave) => {
    const keys = computerKeyboard.slice(octave * 12, (octave + 1) * 12);
    const range = `${formatMidi(keys[0].midi, notation)} – ${formatMidi(keys[11].midi, notation)}`;
    return (
      <div key={octave} className="settings-octave">
        <p id={`settings-octave-${octave}`} className="font-mono">{range}</p>
        <ul className="settings-keymap font-mono" aria-labelledby={`settings-octave-${octave}`}>
          {keys.map(({ code, midi, [layout]: key }, index) => {
            const isBlack = keyByMidi.get(midi)?.isBlack;
            return (
              <li
                key={code}
                data-accidental={isBlack || undefined}
                style={{ gridColumn: `${PIANO_COLUMNS[index]} / span 2`, gridRow: isBlack ? 1 : 2 }}
              >
                <kbd>{key}</kbd>
                <span>{formatMidi(midi, notation)}</span>
              </li>
            );
          })}
        </ul>
      </div>
    );
  });
}

export function SettingsPanel({ midiStatus, onConnectMidi, onReset }: {
  midiStatus?: MidiStatus;
  onConnectMidi: () => void;
  onReset?: () => void;
}) {
  const panel = useRef<HTMLDialogElement>(null);
  const [layout, setLayout] = useState<ComputerLayout>("azerty");
  const notation = useMusicStore((state) => state.notation);
  const setNotation = useMusicStore((state) => state.setNotation);
  const volume = useMusicStore((state) => state.masterVolume);
  const setVolume = useMusicStore((state) => state.setMasterVolume);

  const canConnectMidi = midiStatus === "idle" || midiStatus === "denied";
  const showMidi = canConnectMidi || midiStatus === "connecting";

  return (
    <div className="masthead-settings">
      <button
        type="button"
        className="segment settings-icon"
        aria-label="Réglages"
        aria-haspopup="dialog"
        aria-controls="settings-panel"
        title="Réglages"
        onClick={() => panel.current?.showModal()}
      >
        <Settings aria-hidden size={18} strokeWidth={1.65} />
      </button>
      <dialog ref={panel} id="settings-panel" className="settings-panel" aria-labelledby="settings-title">
        <div className="settings-content">
          <div className="drawer-header">
            <h2 id="settings-title">Réglages</h2>
            <button type="button" className="segment settings-icon" aria-label="Fermer les réglages" onClick={() => panel.current?.close()} autoFocus>
              <X aria-hidden size={18} />
            </button>
          </div>

          {(onReset || showMidi) && (
            <div className="settings-commands control-group" role="group" aria-label="Commandes du laboratoire">
              {onReset && (
                <button type="button" className="segment" aria-label="Réinitialiser l’exercice" onClick={() => {
                  onReset();
                  panel.current?.close();
                }}>
                  <RotateCcw aria-hidden size={15} /> Réinitialiser
                </button>
              )}
              {showMidi && (
                <button type="button" className="segment" disabled={!canConnectMidi} onClick={() => {
                  panel.current?.close();
                  onConnectMidi();
                }}>
                  <Cable aria-hidden size={15} /> Activer le MIDI
                </button>
              )}
            </div>
          )}

          <fieldset className="settings-section">
            <legend>Notation des notes</legend>
            <div className="settings-option-grid">
              {NOTATIONS.map(({ value, label, example }) => (
                <label key={value} className="settings-option">
                  <input type="radio" name="note-notation" checked={notation === value} onChange={() => setNotation(value)} />
                  <span>{label} <small className="font-mono">{example}</small></span>
                </label>
              ))}
            </div>
          </fieldset>

          <div className="settings-section">
            <div className="settings-row">
              <label htmlFor="settings-volume">Volume principal</label>
              <span className="settings-volume-value font-mono" aria-hidden="true">{volume} %</span>
            </div>
            <input id="settings-volume" type="range" min="0" max="100" step="1" value={volume} aria-valuetext={`${volume} %`} onChange={(event) => setVolume(event.currentTarget.valueAsNumber)} />
          </div>

          <section className="settings-section" aria-labelledby="settings-keyboard-title">
            <div className="settings-row">
              <h3 id="settings-keyboard-title">Clavier d’ordinateur</h3>
              <div className="control-group" role="group" aria-label="Disposition du clavier">
                <button type="button" className="segment font-mono" aria-pressed={layout === "azerty"} onClick={() => setLayout("azerty")}>AZERTY</button>
                <button type="button" className="segment font-mono" aria-pressed={layout === "qwerty"} onClick={() => setLayout("qwerty")}>QWERTY</button>
              </div>
            </div>
            <KeyboardGuide notation={notation} layout={layout} />
          </section>
        </div>
      </dialog>
    </div>
  );
}
