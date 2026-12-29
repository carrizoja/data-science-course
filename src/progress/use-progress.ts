import { useSyncExternalStore } from "react";
import { emptyProgress } from "./schema";
import { createProgressStore, type ProgressSnapshot } from "./store";

/** The student's progress, shared by every component on the page. */
export const progressStore = createProgressStore({
  storage: () => window.localStorage,
  ...(typeof window === "undefined" ? {} : { events: window }),
});

/** Pages are built without progress, so the first render must not show any. */
const beforeLoad: ProgressSnapshot = { progress: emptyProgress(), persistent: true, damaged: false, otherVersion: false };

export function useProgress(): ProgressSnapshot & { ready: boolean } {
  const snapshot = useSyncExternalStore(progressStore.subscribe, progressStore.read, () => beforeLoad);
  return { ...snapshot, ready: snapshot !== beforeLoad };
}
