import { ui, type Locale } from "../../i18n";
import { isCompleted, lessonKey } from "../../progress/completion";
import { progressStore, useProgress } from "../../progress/use-progress";

type Props = { locale: Locale; moduleId: string; lessonId: string };

export default function LessonCompletion({ locale, moduleId, lessonId }: Props) {
  const text = ui[locale];
  const { progress, ready } = useProgress();
  const completed = isCompleted({ kind: "lesson", moduleId, id: lessonId }, progress);

  function toggle() {
    const key = lessonKey(moduleId, lessonId);
    progressStore.update((latest) => {
      const { [key]: _, ...lessons } = latest.lessons;
      if (!completed) lessons[key] = new Date().toISOString();
      return { ...latest, lessons };
    });
  }

  return (
    // Hidden until the script runs, because the button cannot work without it.
    <div className={`mt-12 flex flex-wrap items-center gap-x-6 gap-y-3 ${ready ? "" : "invisible"}`}>
      <button type="button" className={completed ? "button button-secondary" : "button"} onClick={toggle}>
        {completed ? text.markNotCompleted : text.markCompleted}
      </button>
      <div role="status" className="font-bold">
        {completed && (
          <>
            <span aria-hidden="true">✓ </span>
            <span>{text.lessonCompleted}</span>
          </>
        )}
      </div>
    </div>
  );
}
