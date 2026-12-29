import { localePath, ui, type Locale } from "../../i18n";
import { useProgress } from "../../progress/use-progress";

/** Tells students when their progress is not being kept, or when saved progress was damaged. */
export default function ProgressNotice({ locale }: { locale: Locale }) {
  const text = ui[locale];
  const { persistent, damaged, otherVersion } = useProgress();
  return (
    <div role="status" data-progress-notice>
      {(!persistent || damaged) && (
        <div className="border-b-4 border-marigold bg-mist">
          <div className="mx-auto max-w-6xl space-y-2 px-5 py-4">
            {!persistent && (
              <p>
                <strong>{otherVersion ? text.otherVersionTitle : text.notSavedTitle}</strong>{" "}
                {otherVersion ? text.otherVersionText : text.notSavedText}
              </p>
            )}
            {damaged && (
              <p>
                <strong>{text.damagedTitle}</strong> {text.damagedText}{" "}
                <a href={`${localePath(locale, "/course/")}#progress`} className="link">
                  {text.manageProgress}
                </a>
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
