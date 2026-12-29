import { useState, type ChangeEvent } from "react";
import { ui, type Locale } from "../../i18n";
import { parseProgress } from "../../progress/schema";
import { progressStore, useProgress } from "../../progress/use-progress";
import ConfirmDialog from "./ConfirmDialog";

type Pending = { action: "erase" } | { action: "import"; file: string };

export default function ProgressTools({ locale }: { locale: Locale }) {
  const text = ui[locale];
  const { ready } = useProgress();
  const [pending, setPending] = useState<Pending>();
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  function show(next: { message?: string; error?: string }) {
    setMessage(next.message ?? "");
    setError(next.error ?? "");
  }

  function exportFile() {
    show({});
    const url = URL.createObjectURL(new Blob([progressStore.export()], { type: "application/json" }));
    const link = document.createElement("a");
    link.href = url;
    // This locale writes dates as YYYY-MM-DD.
    link.download = `course-progress-${new Date().toLocaleDateString("sv-SE")}.json`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
  }

  async function chooseFile({ currentTarget: input }: ChangeEvent<HTMLInputElement>) {
    const chosen = input.files?.[0];
    if (!chosen) return;
    show({});
    const file = await chosen.text().catch(() => "");
    // Without this, choosing the same file again would do nothing.
    input.value = "";
    const result = parseProgress(file);
    if (result.ok) setPending({ action: "import", file });
    else show({ error: result.reason === "unsupported" ? text.importUnsupported : text.importInvalid });
  }

  function finish(confirmed: boolean) {
    setPending(undefined);
    if (!confirmed || !pending) return;
    if (pending.action === "erase") {
      show(progressStore.erase() ? { message: text.erased } : { error: text.eraseFailed });
    } else {
      const result = progressStore.import(pending.file);
      show(result.ok && result.saved ? { message: text.imported } : { error: text.importNotSaved });
    }
  }

  return (
    <div>
      <div className="mt-6 flex flex-wrap gap-3">
        <button type="button" className="button button-secondary" disabled={!ready} onClick={exportFile}>
          {text.exportProgress}
        </button>
        <label className="button button-secondary relative">
          {text.importProgress}
          <input
            type="file"
            accept=".json,application/json"
            className="absolute inset-0 w-full cursor-pointer opacity-0"
            disabled={!ready}
            onChange={chooseFile}
          />
        </label>
        <button
          type="button"
          className="button button-secondary"
          disabled={!ready}
          onClick={() => {
            show({});
            setPending({ action: "erase" });
          }}
        >
          {text.eraseProgress}
        </button>
      </div>
      <div role="status" className="mt-4 font-bold">
        {message}
      </div>
      <div role="alert" className="font-bold">
        {error}
      </div>
      {pending && (
        <ConfirmDialog
          key={pending.action}
          title={pending.action === "erase" ? text.eraseTitle : text.importTitle}
          message={pending.action === "erase" ? text.eraseText : text.importText}
          confirmLabel={pending.action === "erase" ? text.eraseConfirm : text.importConfirm}
          cancelLabel={text.cancel}
          onClose={finish}
        />
      )}
    </div>
  );
}
