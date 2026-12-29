import { useEffect, useId, useRef } from "react";

type Props = {
  title: string;
  message: string;
  cancelLabel: string;
  confirmLabel: string;
  onClose: (confirmed: boolean) => void;
};

/** Opens when it is rendered. Escape counts as cancelling. */
export default function ConfirmDialog({ title, message, cancelLabel, confirmLabel, onClose }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const id = useId();
  useEffect(() => {
    if (!dialog.current!.open) dialog.current!.showModal();
  }, []);

  return (
    <dialog
      ref={dialog}
      aria-labelledby={`${id}-title`}
      aria-describedby={`${id}-message`}
      className="confirm-dialog"
      onClose={(event) => onClose(event.currentTarget.returnValue === "confirm")}
    >
      <h1 id={`${id}-title`} className="text-2xl">
        {title}
      </h1>
      <p id={`${id}-message`} className="mt-3">
        {message}
      </p>
      {/* Cancel comes first, so it receives focus when the dialog opens. */}
      <form method="dialog" className="mt-6 flex flex-wrap gap-3">
        <button value="cancel" className="button button-secondary">
          {cancelLabel}
        </button>
        <button value="confirm" className="button">
          {confirmLabel}
        </button>
      </form>
    </dialog>
  );
}
