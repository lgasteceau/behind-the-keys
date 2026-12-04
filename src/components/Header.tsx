import { ArrowLeft, ArrowRight, Check, ChevronDown, Piano } from "lucide-react";
import type { Ref } from "react";
import { formatPitch } from "@/lib/noteDisplay";
import { useMusicStore } from "@/store/useMusicStore";
import { SettingsPanel } from "./SettingsPanel";
import type { CourseLesson } from "@/data/curriculum";

import type { MidiStatus } from "@/lib/useMidi";

const MIDI_MESSAGES = {
  idle: "",
  connecting: "Demande d’accès MIDI…",
  unavailable: "MIDI indisponible dans ce navigateur.",
  denied: "L’accès MIDI n’a pas été accordé.",
  waiting: "En attente d’un clavier MIDI.",
  connected: "MIDI connecté",
};

const step = (value: number) => String(value).padStart(2, "0");

export type AppMode = "home" | "course" | "live";

type CourseHeader = {
  lesson: CourseLesson;
  nextLesson: CourseLesson | undefined;
  index: number;
  total: number;
  completed: boolean;
  allComplete: boolean;
  onOpenContents: () => void;
  onPrevious: () => void;
  onNext: () => void;
};

export function Header({ course, mode, onMode, midiStatus, onConnectMidi, onReset, titleRef }: {
  course: CourseHeader;
  mode: AppMode;
  onMode: (mode: AppMode) => void;
  midiStatus: MidiStatus;
  onConnectMidi: () => void;
  onReset: () => void;
  titleRef: Ref<HTMLHeadingElement>;
}) {
  const notation = useMusicStore((state) => state.notation);
  const { lesson, nextLesson, index, total, completed, allComplete, onOpenContents, onPrevious, onNext } = course;
  const instruction = lesson.challenge.instruction.replace(/\b[A-G][#♯♭]?\d+\b/g, (name) => formatPitch(name, notation));

  return (
    <header className="lesson-header">
      <div className="lesson-masthead">
        <span className="lesson-brand">
          <Piano aria-hidden size={21} strokeWidth={1.6} />
          Behind the Keys
        </span>
        <nav className="mode-selector" aria-label="Navigation principale">
          <button type="button" className="segment" aria-pressed={mode === "home"} onClick={() => onMode("home")}>Accueil</button>
          <button type="button" className="segment" aria-pressed={mode === "course"} onClick={() => onMode("course")}>Cours</button>
          <button type="button" className="segment" aria-pressed={mode === "live"} onClick={() => onMode("live")}>Analyse en direct</button>
        </nav>
        <SettingsPanel midiStatus={mode === "home" ? undefined : midiStatus} onConnectMidi={onConnectMidi} onReset={mode === "course" ? onReset : undefined} />
        <p role="status" className="control-status lesson-midi-status">{MIDI_MESSAGES[midiStatus]}</p>
      </div>
      {mode === "course" && (
        <nav className="masthead-course" aria-label="Navigation du cours">
          <button type="button" className="segment lesson-contents" aria-haspopup="dialog" aria-controls="lesson-drawer" onClick={onOpenContents}>
            Sommaire · <span className="font-mono">{step(index + 1)} / {step(total)}</span> <ChevronDown aria-hidden size={14} />
          </button>
          <span className="lesson-chapter">{lesson.chapterTitle}</span>
          <button type="button" className="segment lesson-previous" disabled={index === 0} onClick={onPrevious}>
            <ArrowLeft aria-hidden size={15} /> Précédente
          </button>
        </nav>
      )}
      {mode === "live" ? (
        <div className="lesson-intro">
          <h1 className="lesson-title" ref={titleRef} tabIndex={-1}>Analyse en direct</h1>
          <p className="lesson-summary">Joue des notes, puis enregistre tes accords pour découvrir leur tonalité.</p>
        </div>
      ) : mode === "course" && (
        <>
          <div className="lesson-intro">
            <h1 className="lesson-title" ref={titleRef} tabIndex={-1}>
              {lesson.kind === "triad" ? <>La recette <span className="lesson-formula font-mono">4 + 3</span></> : lesson.title}
            </h1>
            <div className="lesson-description">
              <p className="lesson-summary">{lesson.summary}</p>
              <p className="lesson-explanation">{lesson.explanation}</p>
            </div>
            <details className="mobile-lesson-description">
              <summary className="lesson-summary">
                {lesson.summary}
                <ChevronDown aria-hidden size={16} />
              </summary>
              <p className="lesson-explanation">{lesson.explanation}</p>
            </details>
            <details className="landscape-lesson-description">
              <summary className="segment">Consigne <ChevronDown aria-hidden size={14} /></summary>
              <div className="landscape-instruction">
                <p><strong>À toi de jouer :</strong> {instruction}</p>
                <p className="lesson-explanation">{lesson.summary} {lesson.explanation}</p>
              </div>
            </details>
          </div>
          <div className="lesson-challenge">
            <p><strong>À toi de jouer :</strong> {instruction}</p>
            <div className="challenge-actions">
              <div className="challenge-status" role="status">
                {completed && <><Check aria-hidden size={16} /> {allComplete && !nextLesson ? "Compris · Cours terminé" : "Compris"}</>}
              </div>
              {completed && nextLesson && (
                <button type="button" className="segment lesson-next" onClick={onNext}>
                  Leçon suivante <ArrowRight aria-hidden size={16} />
                </button>
              )}
            </div>
          </div>
        </>
      )}
    </header>
  );
}
