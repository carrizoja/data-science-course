import { emptyProgress, parseProgress, type Progress, type ProgressProblem } from "./schema";

export type ProgressSnapshot = {
  progress: Progress;
  /** False when progress is only kept until the page closes. */
  persistent: boolean;
  /** True while unreadable data from an earlier visit is being kept. */
  damaged: boolean;
};

export type ImportResult = { ok: true } | { ok: false; reason: ProgressProblem };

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
  erase(): void;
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
  let snapshot = load();

  events?.addEventListener("storage", (event) => {
    const { key } = event as StorageEvent;
    // The key is null when another tab clears all storage.
    if (key === null || key.startsWith(storageKey)) refresh();
  });
  // Pages restored by the back button do not receive the events they missed.
  events?.addEventListener("pageshow", refresh);

  /** Reads saved progress, setting aside data that cannot be used. */
  function load(): ProgressSnapshot {
    let damaged = false;
    try {
      const saved = storage().getItem(storageKey);
      damaged = storage().getItem(backupKey(0)) !== null;
      const result = saved === null ? undefined : parseProgress(saved);
      if (saved !== null && !result?.ok) {
        damaged = true;
        backUp(saved);
      }
      return { progress: result?.ok ? result.progress : emptyProgress(), persistent: true, damaged };
    } catch {
      return { progress: emptyProgress(), persistent: false, damaged };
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
    if (snapshot.persistent) publish(load());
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
      const latest = snapshot.persistent ? load() : snapshot;
      // If saved data just became unreadable, keep what this tab already knows.
      const base = latest.persistent ? latest : { ...latest, progress: snapshot.progress };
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
      publish({ progress: result.progress, persistent, damaged: false });
      return { ok: true };
    },

    erase() {
      const persistent = attempt(() => {
        storage().removeItem(storageKey);
        removeBackups();
      });
      publish({ progress: emptyProgress(), persistent, damaged: false });
    },
  };
}
