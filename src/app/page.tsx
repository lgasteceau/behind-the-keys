"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ControlBar, type LessonControls } from "@/components/ControlBar";
import { CourseHome } from "@/components/CourseHome";
import { HARMONIC_COLORS } from "@/components/harmonicColors";
import { Header, type AppMode } from "@/components/Header";
import { LabToolbar } from "@/components/LabToolbar";
import { LiveAnalyzer } from "@/components/LiveAnalyzer";
import { LessonDrawer } from "@/components/LessonDrawer";
import { PianoKeyboard } from "@/components/PianoKeyboard";
import { PreludeScore } from "@/components/PreludeScore";
import { Score } from "@/components/Score";
import { VoiceLeading } from "@/components/VoiceLeading";
import { CLOSE_F_INVERSION, DO_4, FA_3, accompaniment, cadenceDegrees, cadenceOrder, improvisationGoal, improvisationMidis, jazzChords, jazzOrder, lessons, preludeMeasures, primaryDegrees, seventhExamples, type LessonId } from "@/data/curriculum";
import { initializeAudio, playAccompaniment, playArpeggio, playChord, playChordSequence, playNote, playPreludeArpeggio, setMasterVolume } from "@/lib/audioEngine";
import { buildTriad, linkChordVoices, linkTriadVoices } from "@/lib/musicTheory";
import { formatChordSymbol, formatFrenchLabel, formatMidi } from "@/lib/noteDisplay";
import { useComputerKeyboard } from "@/lib/useComputerKeyboard";
import { useMidi } from "@/lib/useMidi";
import { useLiveAnalyzerStore } from "@/store/useLiveAnalyzerStore";
import { sameNotes, SOURCE_CHORD, useMusicStore } from "@/store/useMusicStore";

const CLOSE_VOICE_MOVEMENTS = linkTriadVoices(SOURCE_CHORD, buildTriad(FA_3, "major", CLOSE_F_INVERSION));

const ROLES = [
  ["root", "R", "Fondamentale"],
  ["third", "3", "Tierce"],
  ["fifth", "5", "Quinte"],
  ["seventh", "7", "Septième"],
] as const;

export default function Page() {
  const music = useMusicStore();
  const [mode, setMode] = useState<AppMode>("home");
  const [audioFailed, setAudioFailed] = useState(false);
  const [cadencePlaying, setCadencePlaying] = useState(false);
  const [loopRunning, setLoopRunning] = useState(false);
  const playback = useRef<AbortController | null>(null);
  const audioStarted = useRef(false);
  const drawer = useRef<HTMLDialogElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const previousScreen = useRef({ mode, lessonId: music.lessonId });
  const index = lessons.findIndex(({ id }) => id === music.lessonId);
  const lesson = lessons[index];
  const nextLesson = lessons[index + 1];
  const examples = "examples" in lesson ? lesson.examples : undefined;
  const isInversionLesson = lesson.kind === "inversion";
  const isCadenceLesson = lesson.kind === "cadence";
  const isPreludeLesson = lesson.kind === "prelude";
  const isImprovisationLesson = lesson.kind === "improvisation";
  const isJazzLesson = lesson.kind === "jazz";
  const jazzChord = jazzChords[music.jazzDegree];
  const noteName = (midi: number) => formatMidi(midi, music.notation);
  const frenchLabel = (label: string) => formatFrenchLabel(label, music.notation);
  const chordSymbol = (symbol: string) => formatChordSymbol(symbol, music.notation);
  const jazzLabel = ({ degree, symbol }: typeof jazzChord) => `${degree} · ${chordSymbol(symbol)}`;
  const isSeventhLesson = lesson.kind === "seventh";
  const seventh = seventhExamples.find(({ notes }) => sameNotes(music.activeMidis, notes.map(({ midi }) => midi)));
  const isChordLesson = isSeventhLesson || isJazzLesson || lesson.kind === "triad" || isInversionLesson || isCadenceLesson;
  const selectedDegree = cadenceDegrees[music.degree];
  const measure = preludeMeasures[music.preludeIndex];
  const target = buildTriad(FA_3, "major", music.inversion);
  const chord = isJazzLesson ? jazzChord.notes : isSeventhLesson ? (seventh ?? seventhExamples[0]).notes : isCadenceLesson ? selectedDegree.notes : isInversionLesson
    ? (music.comparison === "source" ? SOURCE_CHORD : target)
    : buildTriad(DO_4, music.quality);
  const chordSelected = isChordLesson && sameNotes(music.activeMidis, chord.map(({ midi }) => midi));
  const notes = music.activeMidis.map((midi) => ({
    midi,
    role: isChordLesson ? chord.find((note) => note.midi === midi)?.role : undefined,
  }));
  const activeExample = examples?.find(({ midis }) => sameNotes(music.activeMidis, midis));

  useEffect(() => {
    const store = useMusicStore.getState();
    store.loadProgress();
    store.loadPreferences();
    setMasterVolume(useMusicStore.getState().masterVolume);
    const unsubscribe = useMusicStore.subscribe((state, previous) => {
      if (state.masterVolume !== previous.masterVolume) setMasterVolume(state.masterVolume);
    });
    return () => {
      unsubscribe();
      playback.current?.abort();
    };
  }, []);

  useEffect(() => {
    if (previousScreen.current.mode === mode && previousScreen.current.lessonId === music.lessonId) return;
    previousScreen.current = { mode, lessonId: music.lessonId };
    title.current?.focus();
  }, [mode, music.lessonId]);

  const handleAudio = useCallback((playback: Promise<void>) => {
    void playback.then(() => setAudioFailed(false), () => setAudioFailed(true));
  }, []);

  function selectMode(nextMode: AppMode) {
    if (nextMode === mode) return;
    if (mode === "course") stopPlayback();
    if (mode === "live") useLiveAnalyzerStore.getState().clearNotes();
    setMode(nextMode);
  }

  function selectLesson(id: LessonId) {
    stopPlayback();
    drawer.current?.close();
    music.selectLesson(id);
    setMode("course");
  }

  function stopPlayback() {
    playback.current?.abort();
    playback.current = null;
    setCadencePlaying(false);
    setLoopRunning(false);
    if (isImprovisationLesson) music.setAccompanimentIndex(null);
  }

  function playSequence<Step>(
    steps: readonly Step[],
    getMidis: (step: Step) => readonly number[],
    onStep: (step: Step) => void,
  ) {
    stopPlayback();
    if (cadencePlaying) return;
    const run = new AbortController();
    playback.current = run;
    setCadencePlaying(true);
    handleAudio(playChordSequence(
      steps,
      getMidis,
      onStep,
      run.signal,
    ).finally(() => {
      if (playback.current === run) stopPlayback();
    }));
  }

  function toggleAccompaniment() {
    stopPlayback();
    if (loopRunning) return;

    music.startImprovisation();
    const run = new AbortController();
    playback.current = run;
    setLoopRunning(true);
    handleAudio(playAccompaniment(
      accompaniment.map(({ midis }) => midis),
      music.setAccompanimentIndex,
      run.signal,
    ).finally(() => {
      if (playback.current === run) stopPlayback();
    }));
  }

  function onPlayKey(midi: number) {
    if (drawer.current?.open) return;
    if (isCadenceLesson || isJazzLesson) stopPlayback();
    const updatedChord = isPreludeLesson ? undefined : music.playKey(midi);
    handleAudio(updatedChord ? playChord(updatedChord) : playNote(midi));
  }

  const { connect, heldNotes: midiHeldNotes, status } = useMidi((midi, velocity, held) => {
    if (mode === "home") return;
    if (mode === "live") {
      useLiveAnalyzerStore.getState().useMidiInput();
    } else {
      if (isCadenceLesson || isJazzLesson) stopPlayback();
      music.receiveMidi(midi, held);
    }
    handleAudio(playNote(midi, velocity));
  });
  const computerHeldNotes = useComputerKeyboard((midi) => {
    if (mode === "live") handleAudio(playNote(midi));
    else if (mode === "course") onPlayKey(midi);
  });

  const controls: LessonControls = isImprovisationLesson ? {
    onLoop: toggleAccompaniment,
    loopRunning,
    loopLoading: loopRunning && music.accompanimentIndex === null,
  } : isCadenceLesson ? {
    degrees: primaryDegrees.map((degree) => ({
      label: `${cadenceDegrees[degree].numeral} · ${frenchLabel(cadenceDegrees[degree].name)}`,
      compactLabel: cadenceDegrees[degree].numeral,
      active: chordSelected && music.degree === degree,
      onSelect: () => {
        stopPlayback();
        music.selectDegree(degree, true);
        handleAudio(playChord(useMusicStore.getState().activeMidis));
      },
    })),
    onCadence: () => playSequence(
      cadenceOrder,
      (degree) => cadenceDegrees[degree].notes.map(({ midi }) => midi),
      (degree) => music.selectDegree(degree, false),
    ),
    cadenceLabel: cadencePlaying ? "Arrêter la cadence" : "Cadence I–IV–V–I",
    cadencePlaying,
  } : isJazzLesson ? {
    degrees: jazzOrder.map((degree) => ({
      label: jazzLabel(jazzChords[degree]),
      active: chordSelected && music.jazzDegree === degree,
      onSelect: () => {
        stopPlayback();
        music.selectJazzChord(degree, true);
        handleAudio(playChord(useMusicStore.getState().activeMidis));
      },
    })),
    onCadence: () => playSequence(
      jazzOrder,
      (degree) => jazzChords[degree].notes.map(({ midi }) => midi),
      (degree) => music.selectJazzChord(degree, false),
    ),
    cadenceLabel: cadencePlaying ? "Arrêter la cadence" : "Enchaîner II–V–I",
    cadencePlaying,
  } : isSeventhLesson ? {
    chords: seventhExamples.map((option) => ({
      ...option,
      label: frenchLabel(option.label),
      active: option === seventh,
      onSelect: () => {
        const midis = option.notes.map(({ midi }) => midi);
        music.selectNotes(midis);
        handleAudio(playChord(midis));
      },
    })),
  } : isPreludeLesson ? {
    measures: preludeMeasures.map(({ number }, index) => ({
      label: `Mesure ${number}`,
      compactLabel: String(number),
      active: music.preludeIndex === index,
      onSelect: () => {
        stopPlayback();
        music.selectMeasure(index);
      },
    })),
    onPreludeArpeggio: () => {
      stopPlayback();
      music.setPreludeXRay(false);
      const run = new AbortController();
      playback.current = run;
      handleAudio(playPreludeArpeggio(measure.attacks.map(({ midi }) => midi), run.signal));
    },
    onXRay: () => {
      stopPlayback();
      music.setPreludeXRay(!music.xRay);
    },
    xRay: music.xRay,
  } : isInversionLesson ? {
    inversion: chordSelected && music.comparison === "target" ? music.inversion : undefined,
    onInversion: (inversion) => {
      music.setInversion(inversion);
      handleAudio(playChord(useMusicStore.getState().activeMidis));
    },
  } : lesson.kind === "triad" ? {
    quality: chordSelected ? music.quality : undefined,
    onQuality: (quality) => {
      music.setQuality(quality);
      handleAudio(playChord(useMusicStore.getState().activeMidis));
    },
  } : {
    examples: lesson.examples.map((example) => ({
      ...example,
      label: frenchLabel(example.label),
      active: example === activeExample,
      onSelect: () => {
        music.selectNotes(example.midis);
        handleAudio(playArpeggio(example.midis));
      },
    })),
  };

  return (
    <main className="lesson-shell" data-mode={mode} data-lesson-kind={mode === "course" ? lesson.kind : undefined} onClickCapture={() => {
      if (audioStarted.current) return;
      audioStarted.current = true;
      handleAudio(initializeAudio().catch((error: unknown) => {
        audioStarted.current = false;
        throw error;
      }));
    }}>
      <Header
        course={{
          lesson, nextLesson, index, total: lessons.length,
          completed: music.completed.includes(lesson.id),
          allComplete: music.completed.length === lessons.length,
          onOpenContents: () => drawer.current?.showModal(),
          onPrevious: () => { if (index > 0) selectLesson(lessons[index - 1].id); },
          onNext: () => { if (nextLesson) selectLesson(nextLesson.id); },
        }}
        mode={mode}
        onMode={selectMode}
        midiStatus={status}
        onConnectMidi={() => void connect()}
        onReset={() => {
          stopPlayback();
          music.resetNotes();
        }}
        titleRef={title}
      />
      {mode === "home" ? (
        <CourseHome completed={music.completed} onSelect={selectLesson} titleRef={title} />
      ) : mode === "live" ? (
        <LiveAnalyzer
          heldNotes={[...midiHeldNotes, ...computerHeldNotes]}
          audioFailed={audioFailed}
          onPlayNote={(midi) => handleAudio(playNote(midi))}
          onPlayChord={(midis) => handleAudio(playChord(midis))}
        />
      ) : (
        <>
          <LessonDrawer
            dialogRef={drawer}
            lessonId={lesson.id}
            completed={music.completed}
            onClose={() => drawer.current?.close()}
            onSelect={selectLesson}
          />

          <section aria-label="Laboratoire" className="lesson-lab">
            {isChordLesson && (
              <LabToolbar
                view={music.view}
                setView={music.setView}
                xRay={music.xRay}
                canXRay={chordSelected}
                toggleXRay={music.toggleXRay}
              />
            )}

            <div className="lab-stage">
              <div className="lab-readout">
                {isImprovisationLesson ? (
                  <>
                    <p className="lab-chord">{frenchLabel("Pentatonique de Do")} <span className="cadence-function">{improvisationMidis.map((midi) => noteName(midi).replace(/\d+$/, "")).join(" · ")}</span></p>
                    <p className="control-status font-mono" role="status">{music.improvisedMidis.length} / {improvisationGoal} notes différentes</p>
                  </>
                ) : isInversionLesson ? (
                  <div className="control-group chord-comparison" role="group" aria-label="Accord à comparer">
                    <button type="button" className="segment" aria-pressed={chordSelected && music.comparison === "source"} onClick={() => music.setComparison("source")}>
                      <span className="font-mono">I</span> {frenchLabel("Do majeur")}
                    </button>
                    <button type="button" className="segment" aria-pressed={chordSelected && music.comparison === "target"} onClick={() => music.setComparison("target")}>
                      <span className="font-mono">IV</span> {frenchLabel("Fa majeur")}
                    </button>
                  </div>
                ) : isPreludeLesson ? (
                  <p className="lab-chord">
                    {music.xRay
                      ? <><span className="font-mono">{measure.degree} · {chordSymbol(measure.symbol)}</span> · {frenchLabel(measure.name)}</>
                      : `Mesure ${measure.number} · Arpège`}
                  </p>
                ) : isCadenceLesson && chordSelected ? (
                  <p className="lab-chord">
                    <span className="font-mono">{selectedDegree.numeral}</span> · {frenchLabel(selectedDegree.name)}
                    <span className="cadence-function">{selectedDegree.function}</span>
                  </p>
                ) : (
                  <p className="lab-chord">
                    {chordSelected ? (isJazzLesson ? jazzLabel(jazzChord) : frenchLabel(seventh && isSeventhLesson ? seventh.name : music.quality === "major" ? "Do majeur" : "Do mineur"))
                      : activeExample ? frenchLabel(activeExample.label) : (music.activeMidis.map(noteName).join(" · ") || "Sélectionne une touche")}
                  </p>
                )}
                {isChordLesson && (music.view === "keyboard" || music.xRay) && (
                  <ul className="role-legend" aria-label="Rôles harmoniques">
                    {ROLES.filter(([role]) => role !== "seventh" || isSeventhLesson || isJazzLesson).map(([role, symbol, label]) => (
                      <li key={role}>
                        <span className="role-marker" style={{ backgroundColor: HARMONIC_COLORS[role] }} aria-hidden />
                        <span className="font-mono" aria-hidden>{symbol}</span>
                        <span>{label}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              <div className="lab-visual" data-view={music.view}>
                {isPreludeLesson ? (
                  <PreludeScore measure={measure} previous={preludeMeasures[music.preludeIndex - 1]} xRay={music.xRay} />
                ) : music.view === "keyboard" ? (
                  <PianoKeyboard
                    key={lesson.id}
                    notes={notes}
                    heldNotes={[...midiHeldNotes, ...computerHeldNotes]}
                    showArcs={!isImprovisationLesson && (lesson.kind !== "interval" || notes.length === 2)}
                    spellBFlat={isSeventhLesson}
                    showSeventhSpan={isSeventhLesson}
                    targetMidis={"targetMidis" in lesson.challenge ? lesson.challenge.targetMidis : undefined}
                    onPlayNote={onPlayKey}
                  />
                ) : chordSelected ? (
                  <Score notes={chord} xRay={music.xRay} />
                ) : (
                  <p className="control-status">Choisis un accord dans les commandes pour l’afficher sur la portée.</p>
                )}
              </div>
            </div>

            {isImprovisationLesson && (
              <ol className="accompaniment-grid font-mono" aria-label="Grille d’accompagnement">
                {accompaniment.map(({ label }, index) => (
                  <li key={label} aria-current={music.accompanimentIndex === index ? "step" : undefined}>{chordSymbol(label)}</li>
                ))}
              </ol>
            )}
            {isInversionLesson && <VoiceLeading movements={CLOSE_VOICE_MOVEMENTS} />}
            {isJazzLesson && (music.jazzDegree === "I" ? (
              <VoiceLeading caption={`${chordSymbol(jazzChords.V.symbol)} → ${chordSymbol(jazzChords.I.symbol)}`} movements={linkChordVoices(jazzChords.V.notes, jazzChords.I.notes)} />
            ) : (
              <VoiceLeading caption={`${chordSymbol(jazzChords.ii.symbol)} → ${chordSymbol(jazzChords.V.symbol)}`} movements={linkChordVoices(jazzChords.ii.notes, jazzChords.V.notes)} />
            ))}
          </section>

          <ControlBar
            controls={controls}
            hasNotes={music.activeMidis.length > 0}
            onPlayChord={() => handleAudio(playChord(music.activeMidis))}
            onPlayArpeggio={() => handleAudio(playArpeggio(music.activeMidis))}
            audioFailed={audioFailed}
          />
        </>
      )}
    </main>
  );
}
