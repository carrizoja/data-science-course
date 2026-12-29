import { expect, test } from "vitest";
import { recordCheck, saveCode } from "../../../src/progress/labs";
import { emptyProgress } from "../../../src/progress/schema";

const starter = "# Write here\n";
const [first, later] = ["2026-12-29T10:00:00.000Z", "2026-12-30T10:00:00.000Z"];

test("changed code is saved without counting as an attempt", () => {
  expect(saveCode(emptyProgress(), "lab", "x = 1", starter).labs).toEqual({ lab: { attempted: false, code: "x = 1" } });
});

test("going back to the starter code leaves nothing behind", () => {
  const changed = saveCode(emptyProgress(), "lab", "x = 1", starter);
  expect(saveCode(changed, "lab", starter, starter)).toEqual(emptyProgress());
});

test("resetting code keeps an attempt and a pass", () => {
  const passed = recordCheck(saveCode(emptyProgress(), "lab", "x = 1", starter), "lab", true, first);
  expect(saveCode(passed, "lab", starter, starter).labs).toEqual({ lab: { attempted: true, passedAt: first } });
});

test("a failed check is an attempt, and does not remove an earlier pass or its date", () => {
  const failed = recordCheck(emptyProgress(), "lab", false, first);
  expect(failed.labs).toEqual({ lab: { attempted: true } });
  const passed = recordCheck(failed, "lab", true, first);
  expect(recordCheck(passed, "lab", false, later)).toEqual(passed);
  expect(recordCheck(passed, "lab", true, later)).toEqual(passed);
});
