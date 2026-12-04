import { useMusicStore } from "@/store/useMusicStore";
import { translations } from "@/data/i18n";
import { formatNoteText } from "@/lib/noteDisplay";
import { Check } from "lucide-react";
import { chapters, type LessonId } from "@/data/curriculum";

export function CourseOutline({ lessonId, completed, onSelect, showSummaries = false }: {
  lessonId?: LessonId;
  completed: readonly LessonId[];
  onSelect: (id: LessonId) => void;
  showSummaries?: boolean;
}) {
  const t = useMusicStore((state) => translations[state.locale]);
  const notation = useMusicStore((state) => state.notation);
  return (
    <nav className="course-outline" aria-label={t.chaptersAndLessons}>
      {chapters.map((chapter) => (
        <section key={chapter.id} className="outline-chapter">
          <h3><span className="font-mono">{chapter.id}.</span> {t.chapters[chapter.id]}</h3>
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
                    <strong>{formatNoteText(t.lessons[lesson.id].title, notation)}</strong>
                    {showSummaries && <span className="drawer-summary">{formatNoteText(t.lessons[lesson.id].summary, notation)}</span>}
                  </span>
                  {completed.includes(lesson.id) && <Check role="img" aria-label={t.completed} size={16} className="outline-check" />}
                </button>
              </li>
            ))}
          </ol>
        </section>
      ))}
    </nav>
  );
}
