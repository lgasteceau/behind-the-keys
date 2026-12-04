import { useMusicStore } from "@/store/useMusicStore";
import { translations } from "@/data/i18n";
import { ArrowRight } from "lucide-react";
import type { Ref } from "react";
import { lessons, type LessonId } from "@/data/curriculum";
import { CourseOutline } from "./CourseOutline";

export function CourseHome({ completed, onSelect, titleRef }: {
  completed: readonly LessonId[];
  onSelect: (id: LessonId) => void;
  titleRef: Ref<HTMLHeadingElement>;
}) {
  const t = useMusicStore((state) => translations[state.locale]);
  const nextLesson = lessons.find(({ id }) => !completed.includes(id)) ?? lessons[0];

  return (
    <div className="course-home">
      <section className="home-hero grid-board">
        <h1 className="lesson-title" ref={titleRef} tabIndex={-1}>Behind the Keys</h1>
        <p>{t.homeIntro}</p>
        <p>{t.homePractice}</p>
        <button type="button" className="segment home-start" onClick={() => onSelect(nextLesson.id)}>
          {completed.length ? t.resume : t.start}
          <ArrowRight aria-hidden size={18} />
        </button>
      </section>
      <section className="home-program" aria-labelledby="home-program-title">
        <div className="home-program-heading">
          <h2 id="home-program-title">{t.coursePlan}</h2>
          <p className="font-mono">{completed.length} / {lessons.length} {t.lessonsCompleted}</p>
        </div>
        <CourseOutline completed={completed} onSelect={onSelect} />
      </section>
    </div>
  );
}
