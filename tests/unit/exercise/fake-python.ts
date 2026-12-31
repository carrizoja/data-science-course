import type { PackageName } from "../../../src/python/packages";
import type { Database, DataFiles } from "../../../src/python/runtime";
import type { Outcome, PythonClient, RunEvents } from "../../../src/python/client";

/** A Python client that tests control step by step. */
export class FakePython implements PythonClient {
  events: RunEvents = {};
  code = "";
  files: DataFiles | undefined;
  packages: PackageName[] | undefined;
  database: Database | undefined;
  runs = 0;
  private listeners = new Set<() => void>();
  private resolve: ((outcome: Outcome<any>) => void) | undefined;

  get busy() {
    return this.resolve !== undefined;
  }
  subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };
  run = (code: string, events: RunEvents = {}, files?: DataFiles, packages?: PackageName[], database?: Database) =>
    this.start(code, events, files, packages, database);
  check = (code: string, _checks: string, events: RunEvents = {}, files?: DataFiles, packages?: PackageName[], database?: Database) =>
    this.start(code, events, files, packages, database);
  stop = () => this.finish({ status: "stopped" });

  finish(outcome: Outcome<any>) {
    const { resolve } = this;
    this.resolve = undefined;
    this.notify();
    resolve?.(outcome);
  }

  private start(code: string, events: RunEvents, files?: DataFiles, packages?: PackageName[], database?: Database): Promise<Outcome<any>> {
    if (this.busy) throw new Error("Already running");
    this.code = code;
    this.files = files;
    this.packages = packages;
    this.database = database;
    this.events = events;
    this.runs++;
    const done = new Promise<Outcome<any>>((resolve) => (this.resolve = resolve));
    this.notify();
    return done;
  }
  private notify() {
    for (const listener of this.listeners) listener();
  }
}
