import { useMusicStore } from "@/store/useMusicStore";
import { translations } from "@/data/i18n";
import { X } from "lucide-react";
import type { Ref } from "react";
import type { LessonId } from "@/data/curriculum";
import { CourseOutline } from "./CourseOutline";

export function LessonDrawer({ dialogRef, lessonId, completed, onClose, onSelect }: {
  dialogRef: Ref<HTMLDialogElement>;
  lessonId: LessonId;
  completed: readonly LessonId[];
  onClose: () => void;
  onSelect: (id: LessonId) => void;
}) {
  const t = useMusicStore((state) => translations[state.locale]);
  return (
    <dialog
      id="lesson-drawer"
      className="lesson-drawer"
      aria-labelledby="lesson-drawer-title"
      ref={dialogRef}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="drawer-content">
        <div className="drawer-header">
          <h2 id="lesson-drawer-title">{t.courseOutline}</h2>
          <button type="button" className="segment" aria-label={t.closeOutline} onClick={onClose} autoFocus>
            <X aria-hidden size={20} />
          </button>
        </div>
        <CourseOutline lessonId={lessonId} completed={completed} onSelect={onSelect} showSummaries />
      </div>
    </dialog>
  );
}
