import type { ItemLink } from "../../course/order";
import { ui, type Locale } from "../../i18n";
import { hasProgress, unfinishedItems } from "../../progress/completion";
import { useProgress } from "../../progress/use-progress";

type Props = {
  locale: Locale;
  /** Every item of the course in teaching order. */
  items: ItemLink[];
};

/** Leads new students to the first lesson and returning students to where they left off. */
export default function ContinueLink({ locale, items }: Props) {
  const text = ui[locale];
  const { progress } = useProgress();
  const started = hasProgress(progress);
  const target = started ? unfinishedItems(items, progress)[0] : items[0];

  if (!target) return <p className="font-bold">{text.courseCompleted}</p>;
  return (
    <a href={target.href} className="button">
      {started ? (
        <>
          {text.continueCourse}: {target.kind === "lab" && `${text.gradedLab}: `}
          <span lang={target.lang === locale ? undefined : target.lang}>{target.title}</span>
        </>
      ) : (
        text.startCourse
      )}
    </a>
  );
}
