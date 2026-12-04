import { localeNames, translations } from "@/data/i18n";
import { ArrowLeft, ArrowRight, Check, ChevronDown } from "lucide-react";
import type { Ref } from "react";
import { formatNoteText } from "@/lib/noteDisplay";
import { useMusicStore } from "@/store/useMusicStore";
import { PianoMark } from "./PianoMark";
import { SettingsPanel } from "./SettingsPanel";
import type { CourseLesson } from "@/data/curriculum";

import type { MidiStatus } from "@/lib/useMidi";

const step = (value: number) => String(value).padStart(2, "0");

export type AppMode = "home" | "course" | "repertoire" | "live";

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
  const locale = useMusicStore((state) => state.locale);
  const setLocale = useMusicStore((state) => state.setLocale);
  const t = translations[locale];
  const notation = useMusicStore((state) => state.notation);
  const { lesson, nextLesson, index, total, completed, allComplete, onOpenContents, onPrevious, onNext } = course;
  const copy = t.lessons[lesson.id];
  const instruction = formatNoteText(copy.challenge, notation);
  const lessonTitle = formatNoteText(copy.title, notation);
  const summary = formatNoteText(copy.summary, notation);
  const explanation = formatNoteText(copy.explanation, notation);
  const [beforeFormula, afterFormula] = lessonTitle.split("4 + 3");

  return (
    <header className="lesson-header">
      <div className="lesson-masthead">
        <span className="lesson-brand">
          <PianoMark size={21} />
          Behind the Keys
        </span>
        <nav className="mode-selector" aria-label={t.mainNav}>
          <button type="button" className="segment" aria-pressed={mode === "home"} onClick={() => onMode("home")}>{t.home}</button>
          <button type="button" className="segment" aria-pressed={mode === "course"} onClick={() => onMode("course")}>{t.course}</button>
          <button type="button" className="segment" aria-pressed={mode === "repertoire"} onClick={() => onMode("repertoire")}>{t.repertoire}</button>
          <button type="button" className="segment" aria-pressed={mode === "live"} onClick={() => onMode("live")}>{t.live}</button>
        </nav>
        <div className="masthead-preferences">
          <div className="locale-selector" role="group" aria-label={t.language}>
            <button type="button" className="segment" lang="fr" aria-label={localeNames.fr} aria-pressed={locale === "fr"} onClick={() => setLocale("fr")}>FR</button>
            <span aria-hidden>·</span>
            <button type="button" className="segment" lang="en" aria-label={localeNames.en} aria-pressed={locale === "en"} onClick={() => setLocale("en")}>EN</button>
          </div>
          <SettingsPanel midiStatus={mode === "home" ? undefined : midiStatus} onConnectMidi={onConnectMidi} onReset={mode === "course" ? onReset : undefined} />
        </div>
        <p role="status" className="control-status lesson-midi-status">{t.midi[midiStatus]}</p>
      </div>
      {mode === "course" && (
        <nav className="masthead-course" aria-label={t.courseNav}>
          <button type="button" className="segment lesson-contents" aria-haspopup="dialog" aria-controls="lesson-drawer" onClick={onOpenContents}>
            {t.outline} · <span className="font-mono">{step(index + 1)} / {step(total)}</span> <ChevronDown aria-hidden size={14} />
          </button>
          <span className="lesson-chapter">{t.chapters[lesson.chapterId]}</span>
          <button type="button" className="segment lesson-previous" disabled={index === 0} onClick={onPrevious}>
            <ArrowLeft aria-hidden size={15} /> {t.previous}
          </button>
        </nav>
      )}
      {mode === "live" ? (
        <div className="lesson-intro">
          <h1 className="lesson-title" ref={titleRef} tabIndex={-1}>{t.live}</h1>
          <p className="lesson-summary">{t.liveIntro}</p>
        </div>
      ) : mode === "course" && (
        <>
          <div className="lesson-intro">
            <h1 className="lesson-title" ref={titleRef} tabIndex={-1}>
              {lesson.kind === "triad" ? <>{beforeFormula}<span className="lesson-formula font-mono">4 + 3</span>{afterFormula}</> : lessonTitle}
            </h1>
            <div className="lesson-description">
              <p className="lesson-summary">{summary}</p>
              <p className="lesson-explanation">{explanation}</p>
            </div>
            <details className="mobile-lesson-description">
              <summary className="lesson-summary">
                {summary}
                <ChevronDown aria-hidden size={16} />
              </summary>
              <p className="lesson-explanation">{explanation}</p>
            </details>
            <details className="landscape-lesson-description">
              <summary className="segment">{t.prompt} <ChevronDown aria-hidden size={14} /></summary>
              <div className="landscape-instruction">
                <p><strong>{t.yourTurn}</strong> {instruction}</p>
                <p className="lesson-explanation">{summary} {explanation}</p>
              </div>
            </details>
          </div>
          <div className="lesson-challenge">
            <p><strong>{t.yourTurn}</strong> {instruction}</p>
            <div className="challenge-actions">
              <div className="challenge-status" role="status">
                {completed && <><Check aria-hidden size={16} /> {allComplete && !nextLesson ? `${t.understood} · ${t.courseComplete}` : t.understood}</>}
              </div>
              {completed && nextLesson && (
                <button type="button" className="segment lesson-next" onClick={onNext}>
                  {t.nextLesson} <ArrowRight aria-hidden size={16} />
                </button>
              )}
            </div>
          </div>
        </>
      )}
    </header>
  );
}
