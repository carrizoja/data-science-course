import type { ItemLink } from "../../course/order";
import { ui, type Locale } from "../../i18n";
import { isCompleted } from "../../progress/completion";
import { useProgress } from "../../progress/use-progress";

type Props = { locale: Locale; item: Pick<ItemLink, "kind" | "moduleId" | "id"> };

/** Its place in the outline is reserved, so nothing moves when progress loads. */
export default function CompletionMark({ locale, item }: Props) {
  const { progress } = useProgress();
  return (
    <span className="block w-6 justify-self-end text-base font-bold sm:order-last sm:w-auto sm:justify-self-start">
      {isCompleted(item, progress) && (
        <>
          <span aria-hidden="true">✓ </span>
          <span className="sr-only sm:not-sr-only">{ui[locale].completed}</span>
        </>
      )}
    </span>
  );
}
