import { ArrowRight } from "lucide-react";
import type { Ref } from "react";
import { lessons, type LessonId } from "@/data/curriculum";
import { CourseOutline } from "./CourseOutline";

export function CourseHome({ completed, onSelect, titleRef }: {
  completed: readonly LessonId[];
  onSelect: (id: LessonId) => void;
  titleRef: Ref<HTMLHeadingElement>;
}) {
  const nextLesson = lessons.find(({ id }) => !completed.includes(id)) ?? lessons[0];

  return (
    <div className="course-home">
      <section className="home-hero grid-board">
        <h1 className="lesson-title" ref={titleRef} tabIndex={-1}>Behind the Keys</h1>
        <p>Découvre les accords et les intervalles qui donnent du sens aux notes d’une partition.</p>
        <p>Joue et écoute chaque exemple au piano pour apprendre à reconnaître ces liens à l’oreille et à improviser.</p>
        <button type="button" className="segment home-start" onClick={() => onSelect(nextLesson.id)}>
          {completed.length ? "Reprendre le cours" : "Commencer le cours"}
          <ArrowRight aria-hidden size={18} />
        </button>
      </section>
      <section className="home-program" aria-labelledby="home-program-title">
        <div className="home-program-heading">
          <h2 id="home-program-title">Plan du cours</h2>
          <p className="font-mono">{completed.length} / {lessons.length} leçons réussies</p>
        </div>
        <CourseOutline completed={completed} onSelect={onSelect} />
      </section>
    </div>
  );
}
