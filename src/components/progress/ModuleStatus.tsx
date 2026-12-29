import type { ItemLink } from "../../course/order";
import { ui, type Locale } from "../../i18n";
import { unfinishedItems } from "../../progress/completion";
import { useProgress } from "../../progress/use-progress";

type Props = { locale: Locale; items: Pick<ItemLink, "kind" | "moduleId" | "id">[] };

export default function ModuleStatus({ locale, items }: Props) {
  const text = ui[locale];
  const remaining = unfinishedItems(items, useProgress().progress);
  const completed = items.length - remaining.length;

  let status = "";
  if (remaining.length === 0) status = `✓ ${text.moduleCompleted}`;
  else if (completed > 0) {
    status = text.partsCompleted(completed, items.length);
    if (remaining.every((item) => item.kind !== "lesson")) {
      const names = remaining.map((item) => (item.kind === "lab" ? text.gradedLab : text.quiz));
      status += `. ${text.stillToDo}: ${names.join(", ")}`;
    }
  }
  return <p className="mt-2 min-h-[1lh] font-bold">{status}</p>;
}
