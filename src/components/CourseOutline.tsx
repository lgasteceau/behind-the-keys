import { Check } from "lucide-react";
import { chapters, type LessonId } from "@/data/curriculum";

export function CourseOutline({ lessonId, completed, onSelect, showSummaries = false }: {
  lessonId?: LessonId;
  completed: readonly LessonId[];
  onSelect: (id: LessonId) => void;
  showSummaries?: boolean;
}) {
  return (
    <nav className="course-outline" aria-label="Chapitres et leçons">
      {chapters.map((chapter, index) => (
        <section key={chapter.title} className="outline-chapter">
          <h3><span className="font-mono">{index + 1}.</span> {chapter.title}</h3>
          <ol>
            {chapter.lessons.map((lesson) => (
              <li key={lesson.id}>
                <button
                  type="button"
                  className="outline-lesson"
                  aria-current={lesson.id === lessonId ? "step" : undefined}
                  onClick={() => onSelect(lesson.id)}
                >
                  <span className="outline-lesson-id font-mono">{lesson.id}</span>
                  <span>
                    <strong>{lesson.title}</strong>
                    {showSummaries && <span className="drawer-summary">{lesson.summary}</span>}
                  </span>
                  {completed.includes(lesson.id) && <Check role="img" aria-label="Réussie" size={16} className="outline-check" />}
                </button>
              </li>
            ))}
          </ol>
        </section>
      ))}
    </nav>
  );
}
