import { hasProgress } from "./completion";
import { emptyProgress, parseProgress, type Progress, type ProgressProblem } from "./schema";

export type ProgressSnapshot = {
  progress: Progress;
  /** False when progress is only kept until the page closes. */
  persistent: boolean;
  /** True while unreadable data from an earlier visit is being kept. */
  damaged: boolean;
  /** True when another version of the course saved the progress on this device. It is left untouched. */
  otherVersion: boolean;
};

/** `saved` is false when the device refused the change and it only applies until the page closes. */
export type ImportResult = { ok: true; saved: boolean } | { ok: false; reason: ProgressProblem };

export type ProgressStore = {
  /** The same object is returned until something changes. */
  read(): ProgressSnapshot;
  /** `change` must return a new object, not modify the one it receives. */
  update(change: (progress: Progress) => Progress): void;
  /** Returns a function that unsubscribes. */
  subscribe(listener: () => void): () => void;
  /** The contents of an export file. */
  export(): string;
  /** Replaces all progress, or changes nothing if the text is rejected. */
  import(text: string): ImportResult;
  /** Returns false when the device refused, so saved progress may still be there. */
  erase(): boolean;
};

export const storageKey = "course-progress";
const backupKey = (index: number) => `${storageKey}-damaged-${index}`;

type StoreOptions = {
  /** A function, because browsers that block storage throw on access. */
  storage: () => Storage;
  /** Source of `storage` and `pageshow` events: the window. */
  events?: EventTarget;
};

export function createProgressStore({ storage, events }: StoreOptions): ProgressStore {
  const listeners = new Set<() => void>();
  let snapshot = load(emptyProgress());

  events?.addEventListener("storage", (event) => {
    const { key } = event as StorageEvent;
    // The key is null when another tab clears all storage.
    if (key === null || key.startsWith(storageKey)) refresh();
  });
  // Pages restored by the back button do not receive the events they missed.
  events?.addEventListener("pageshow", refresh);

  /**
   * Reads saved progress. If it cannot be used, continues with `known`, which is
   * what this tab already had, and keeps the unusable data.
   */
  function load(known: Progress): ProgressSnapshot {
    let damaged = false;
    try {
      const saved = storage().getItem(storageKey);
      damaged = storage().getItem(backupKey(0)) !== null;
      const result = saved === null ? { ok: true as const, progress: emptyProgress() } : parseProgress(saved);
      if (result.ok) return { progress: result.progress, persistent: true, damaged, otherVersion: false };
      // Another version of the course can still read this, so it must stay where it is.
      if (result.reason === "unsupported") {
        return { progress: known, persistent: false, damaged, otherVersion: true };
      }
      damaged = true;
      backUp(saved!);
      if (hasProgress(known)) storage().setItem(storageKey, JSON.stringify(known));
      return { progress: known, persistent: true, damaged, otherVersion: false };
    } catch {
      return { progress: known, persistent: false, damaged, otherVersion: false };
    }
  }

  function backUp(value: string) {
    let index = 0;
    for (let kept; (kept = storage().getItem(backupKey(index))) !== null; index++) {
      if (kept === value) break; // Another tab found the same data.
    }
    // If this write fails, the original must stay where it is.
    storage().setItem(backupKey(index), value);
    storage().removeItem(storageKey);
  }

  function removeBackups() {
    for (let index = 0; storage().getItem(backupKey(index)) !== null; index++) {
      storage().removeItem(backupKey(index));
    }
  }

  function publish(next: ProgressSnapshot) {
    snapshot = next;
    for (const listener of listeners) listener();
  }

  function refresh() {
    // Unsaved progress exists only in this tab, so saved data must not replace it.
    if (snapshot.persistent) publish(load(snapshot.progress));
  }

  /** Runs a storage change and reports whether it worked. */
  function attempt(change: () => void): boolean {
    try {
      change();
      return true;
    } catch {
      return false;
    }
  }

  return {
    read: () => snapshot,

    update(change) {
      // Another tab may have saved something since this one last looked.
      const base = snapshot.persistent ? load(snapshot.progress) : snapshot;
      const progress = change(base.progress);
      const persistent =
        base.persistent && attempt(() => storage().setItem(storageKey, JSON.stringify(progress)));
      publish({ ...base, progress, persistent });
    },

    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },

    export: () => JSON.stringify(snapshot.progress, null, 2),

    import(text) {
      const result = parseProgress(text);
      if (!result.ok) return result;
      const persistent = attempt(() => {
        storage().setItem(storageKey, JSON.stringify(result.progress));
        removeBackups();
      });
      publish({ progress: result.progress, persistent, damaged: false, otherVersion: false });
      return { ok: true, saved: persistent };
    },

    erase() {
      const persistent = attempt(() => {
        storage().removeItem(storageKey);
        removeBackups();
      });
      publish({ progress: emptyProgress(), persistent, damaged: false, otherVersion: false });
      return persistent;
    },
  };
}
