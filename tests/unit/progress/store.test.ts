import { beforeEach, describe, expect, test, vi } from "vitest";
import { emptyProgress, type Progress } from "../../../src/progress/schema";
import { createProgressStore, storageKey } from "../../../src/progress/store";
import { FakeBrowser } from "./browser";

const when = "2026-12-29T10:00:00.000Z";
const completeLesson = (id: string) => (progress: Progress): Progress => ({
  ...progress,
  lessons: { ...progress.lessons, [id]: when },
});
const full: Progress = {
  version: 1,
  lessons: { "basics/one": when },
  labs: { "basics-lab": { attempted: true, passedAt: when, code: 'print("ñ")\n' } },
  quizzes: { basics: { bestScore: 87.5, passedAt: when } },
};

let browser: FakeBrowser;
beforeEach(() => {
  browser = new FakeBrowser();
});
const open = () => createProgressStore(browser.tab());

describe("saving", () => {
  test("a new student starts with empty progress and nothing is written", () => {
    expect(open().read()).toEqual({ progress: emptyProgress(), persistent: true, damaged: false, otherVersion: false });
    expect(browser.entries.size).toBe(0);
  });

  test("progress is restored on a later visit", () => {
    open().update(() => full);
    expect(open().read().progress).toEqual(full);
  });

  test("subscribers hear about updates until they unsubscribe", () => {
    const store = open();
    const listener = vi.fn();
    const unsubscribe = store.subscribe(listener);
    store.update(completeLesson("basics/one"));
    expect(listener).toHaveBeenCalledTimes(1);
    unsubscribe();
    store.update(completeLesson("basics/two"));
    expect(listener).toHaveBeenCalledTimes(1);
  });

  test("a snapshot keeps its identity until something changes", () => {
    const store = open();
    const before = store.read();
    expect(store.read()).toBe(before);
    store.update(completeLesson("basics/one"));
    expect(store.read()).not.toBe(before);
    expect(before.progress.lessons).toEqual({});
  });
});

describe("two tabs", () => {
  test("an update in one tab appears in the other", () => {
    const [first, second] = [open(), open()];
    const listener = vi.fn();
    second.subscribe(listener);
    first.update(completeLesson("basics/one"));
    expect(listener).toHaveBeenCalled();
    expect(second.read().progress.lessons).toHaveProperty(["basics/one"]);
  });

  test("a tab that missed a change does not overwrite it", () => {
    const first = open();
    const second = createProgressStore({ storage: browser.tab().storage });
    first.update(completeLesson("basics/one"));
    second.update(completeLesson("basics/two"));
    expect(Object.keys(open().read().progress.lessons)).toEqual(["basics/one", "basics/two"]);
  });

  test("a page restored by the back button shows the latest progress", () => {
    const { storage, events } = browser.tab();
    const store = createProgressStore({ storage, events });
    browser.entries.set(storageKey, JSON.stringify(full));
    events.dispatchEvent(new Event("pageshow"));
    expect(store.read().progress).toEqual(full);
  });
});

describe("storage that does not work", () => {
  test("blocked storage keeps progress in memory", () => {
    const store = createProgressStore({
      storage: () => {
        throw new DOMException("Blocked", "SecurityError");
      },
    });
    expect(store.read().persistent).toBe(false);
    store.update(completeLesson("basics/one"));
    store.update(completeLesson("basics/two"));
    expect(Object.keys(store.read().progress.lessons)).toEqual(["basics/one", "basics/two"]);
    expect(store.import(JSON.stringify(full))).toEqual({ ok: true, saved: false });
    expect(store.read().progress).toEqual(full);
    store.erase();
    expect(store.read().progress).toEqual(emptyProgress());
  });

  test("storage that cannot be read is reported", () => {
    browser.failReads = true;
    expect(open().read().persistent).toBe(false);
  });

  test("when a write fails, later updates and other tabs do not discard unsaved work", () => {
    const [store, other] = [open(), open()];
    store.update(completeLesson("basics/one"));
    browser.failWrites = true;
    store.update(completeLesson("basics/two"));
    expect(store.read().persistent).toBe(false);
    browser.failWrites = false;
    other.update(completeLesson("basics/other"));
    store.update(completeLesson("basics/three"));
    expect(Object.keys(store.read().progress.lessons)).toEqual(["basics/one", "basics/two", "basics/three"]);
    expect(open().read().progress.lessons).toHaveProperty(["basics/other"]);
  });

  test("erasing after a failed write removes the saved data and saving resumes", () => {
    const store = open();
    store.update(completeLesson("basics/one"));
    browser.failWrites = true;
    store.update(completeLesson("basics/two"));
    browser.failWrites = false;
    store.erase();
    expect(browser.entries.size).toBe(0);
    expect(store.read().persistent).toBe(true);
  });
});

describe("damaged data", () => {
  const damaged = [
    ["text that is not JSON", "{oops"],
    ["a wrong shape", '{"version":1,"lessons":[]}'],
    ["a wrong date", JSON.stringify({ ...full, lessons: { "basics/one": "yesterday" } })],
    ["an impossible score", JSON.stringify({ ...full, quizzes: { basics: { bestScore: 101 } } })],
  ] as const;

  test.each(damaged)("%s is backed up and progress starts empty", (_, value) => {
    browser.entries.set(storageKey, value);
    const store = open();
    expect(store.read()).toEqual({ progress: emptyProgress(), persistent: true, damaged: true, otherVersion: false });
    store.update(completeLesson("basics/one"));
    expect(browser.backups(storageKey)).toEqual([value]);
    expect(open().read()).toMatchObject({ damaged: true, progress: { lessons: { "basics/one": when } } });
  });

  test("a second damaged value does not replace the first backup", () => {
    for (const value of ["{first", "{second"]) {
      browser.entries.set(storageKey, value);
      open();
    }
    expect(browser.backups(storageKey)).toEqual(["{first", "{second"]);
  });

  test("damaged data is left in place when it cannot be backed up", () => {
    browser.entries.set(storageKey, "{oops");
    browser.failWrites = true;
    const store = open();
    expect(store.read()).toMatchObject({ persistent: false, damaged: true });
    browser.failWrites = false;
    store.update(completeLesson("basics/one"));
    expect(browser.entries.get(storageKey)).toBe("{oops");
  });

  test.each([
    ["erasing", (store: ReturnType<typeof open>) => store.erase()],
    ["importing", (store: ReturnType<typeof open>) => store.import(JSON.stringify(full))],
  ])("%s removes the backup", (_, act) => {
    browser.entries.set(storageKey, "{oops");
    const store = open();
    act(store);
    expect(browser.backups(storageKey)).toEqual([]);
    expect(store.read().damaged).toBe(false);
  });
});

describe("problems that appear while a page is open", () => {
  test("progress on screen is kept when storage starts failing", () => {
    const { storage, events } = browser.tab();
    const store = createProgressStore({ storage, events });
    store.update(() => full);
    browser.failReads = true;
    events.dispatchEvent(new Event("pageshow"));
    expect(store.read()).toMatchObject({ progress: full, persistent: false });
    expect(JSON.parse(store.export())).toEqual(full);
  });

  test("an update keeps known progress when the saved data was damaged meanwhile", () => {
    const store = createProgressStore({ storage: browser.tab().storage });
    store.update(completeLesson("basics/one"));
    browser.entries.set(storageKey, "{oops");
    store.update(completeLesson("basics/two"));
    expect(Object.keys(store.read().progress.lessons)).toEqual(["basics/one", "basics/two"]);
    expect(open().read().progress).toEqual(store.read().progress);
    expect(browser.backups(storageKey)).toEqual(["{oops"]);
  });

  test("known progress is saved again when damaged data is noticed", () => {
    const { storage, events } = browser.tab();
    const store = createProgressStore({ storage, events });
    store.update(() => full);
    browser.entries.set(storageKey, "{oops");
    events.dispatchEvent(new Event("pageshow"));
    events.dispatchEvent(new Event("pageshow"));
    expect(store.read()).toMatchObject({ progress: full, persistent: true, damaged: true });
    expect(open().read().progress).toEqual(full);
  });
});

test("progress for items that no longer exist loads and is kept when something else changes", () => {
  const saved: Progress = {
    version: 1,
    lessons: { "basics/one": when, "removed-module/gone": when },
    labs: { "removed-lab": { attempted: true, passedAt: when, code: "x = 1" } },
    quizzes: { "removed-module": { bestScore: 90, passedAt: when } },
  };
  browser.entries.set(storageKey, JSON.stringify(saved));
  const store = open();
  expect(store.read()).toMatchObject({ progress: saved, persistent: true, damaged: false, otherVersion: false });
  store.update(completeLesson("basics/two"));
  expect(open().read().progress).toEqual(completeLesson("basics/two")(saved));
});

describe("progress saved by another version of the course", () => {
  const newer = JSON.stringify({ version: 2, anything: true });

  test("it is left alone, and changes stay in memory", () => {
    browser.entries.set(storageKey, newer);
    const store = open();
    expect(store.read()).toEqual({
      progress: emptyProgress(),
      persistent: false,
      damaged: false,
      otherVersion: true,
    });
    store.update(completeLesson("basics/one"));
    expect(store.read().progress.lessons).toHaveProperty(["basics/one"]);
    expect([...browser.entries]).toEqual([[storageKey, newer]]);
  });

  test("an open tab keeps its progress when a newer tab saves", () => {
    const { storage, events } = browser.tab();
    const store = createProgressStore({ storage, events });
    store.update(() => full);
    browser.entries.set(storageKey, newer);
    store.update(completeLesson("basics/two"));
    expect(store.read()).toMatchObject({ otherVersion: true, persistent: false });
    expect(store.read().progress.lessons).toHaveProperty(["basics/one"]);
    expect(browser.entries.get(storageKey)).toBe(newer);
  });

  test("erasing removes it and saving resumes", () => {
    browser.entries.set(storageKey, newer);
    const store = open();
    expect(store.erase()).toBe(true);
    expect(store.read()).toMatchObject({ persistent: true, otherVersion: false });
    expect(browser.entries.size).toBe(0);
  });
});

test("erase and import report whether the device was changed", () => {
  const store = open();
  store.update(() => full);
  expect(store.import(JSON.stringify(full))).toEqual({ ok: true, saved: true });
  browser.failWrites = true;
  expect(store.import(JSON.stringify(emptyProgress()))).toEqual({ ok: true, saved: false });
  browser.failRemovals = true;
  expect(store.erase()).toBe(false);
  browser.failRemovals = false;
  expect(store.erase()).toBe(true);
});

describe("export, import, and erase", () => {
  test("an exported file restores the same progress on another device", () => {
    const store = open();
    store.update(() => full);
    const otherDevice = createProgressStore(new FakeBrowser().tab());
    otherDevice.update(completeLesson("basics/two"));
    expect(otherDevice.import(store.export())).toEqual({ ok: true, saved: true });
    expect(otherDevice.read().progress).toEqual(full);
  });

  test.each([
    ["not JSON", "hello", "invalid"],
    ["null", "null", "invalid"],
    ["another JSON file", '{"name":"x"}', "invalid"],
    ["a damaged export", JSON.stringify({ ...full, labs: 3 }), "invalid"],
    ["a newer version", JSON.stringify({ version: 2, anything: true }), "unsupported"],
  ])("%s is rejected and progress is unchanged", (_, text, reason) => {
    const store = open();
    store.update(completeLesson("basics/one"));
    const [snapshot, saved] = [store.read(), browser.entries.get(storageKey)];
    expect(store.import(text)).toEqual({ ok: false, reason });
    expect(store.read()).toBe(snapshot);
    expect(browser.entries.get(storageKey)).toBe(saved);
  });

  test("erasing clears every tab and the device", () => {
    const [first, second] = [open(), open()];
    first.update(() => full);
    first.erase();
    expect(first.read().progress).toEqual(emptyProgress());
    expect(second.read().progress).toEqual(emptyProgress());
    expect(browser.entries.size).toBe(0);
  });
});
