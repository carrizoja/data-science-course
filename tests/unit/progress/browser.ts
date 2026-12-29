/** In-memory browser storage shared by several tabs, with failures on demand. */
export class FakeBrowser {
  readonly entries = new Map<string, string>();
  failWrites = false;
  failReads = false;
  failRemovals = false;
  private tabs: EventTarget[] = [];

  /** Options for a store in a new tab. Other tabs hear about its changes. */
  tab() {
    const events = new EventTarget();
    this.tabs.push(events);
    const announce = (key: string) => {
      for (const other of this.tabs) {
        if (other !== events) other.dispatchEvent(Object.assign(new Event("storage"), { key }));
      }
    };
    const { entries } = this;
    const guard = (blocked: boolean) => {
      if (blocked) throw new DOMException("Storage failed", "QuotaExceededError");
    };
    const storage: Storage = {
      get length() {
        return entries.size;
      },
      key: (index) => [...entries.keys()][index] ?? null,
      clear: () => entries.clear(),
      getItem: (key) => {
        guard(this.failReads);
        return entries.get(key) ?? null;
      },
      setItem: (key, value) => {
        guard(this.failWrites);
        entries.set(key, value);
        announce(key);
      },
      removeItem: (key) => {
        guard(this.failRemovals);
        if (entries.delete(key)) announce(key);
      },
    };
    return { storage: () => storage, events };
  }

  /** Saved values other than the main progress entry. */
  backups(mainKey: string): string[] {
    return [...this.entries].filter(([key]) => key !== mainKey).map(([, value]) => value);
  }
}
