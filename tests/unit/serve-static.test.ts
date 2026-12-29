import { spawn, type ChildProcess } from "node:child_process";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { request } from "node:http";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, expect, test } from "vitest";

let folder: string;
let server: ChildProcess;
let port: number;

beforeAll(async () => {
  folder = await mkdtemp(join(tmpdir(), "serve-static-"));
  await writeFile(join(folder, "index.html"), "Home");
  // Port 0 asks the system for a free port, which the server prints.
  server = spawn(process.execPath, ["scripts/serve-static.mjs", folder, "0"], { stdio: ["ignore", "pipe", "ignore"] });
  port = await new Promise((resolve, reject) => {
    server.once("exit", () => reject(new Error("The server stopped before it was ready")));
    server.stdout!.on("data", (text) => {
      const match = String(text).match(/localhost:(\d+)/);
      if (match) resolve(Number(match[1]));
    });
  });
});

afterAll(async () => {
  server.kill();
  await rm(folder, { recursive: true });
});

/** Sends the path exactly as written, which `fetch` does not do. */
function status(path: string): Promise<number | undefined> {
  return new Promise((resolve, reject) => {
    request({ port, path }, (response) => {
      response.resume();
      resolve(response.statusCode);
    })
      .on("error", reject)
      .end();
  });
}

test.each(["/%E0%A4%A", "//"])("the malformed address %s is refused and the server keeps running", async (path) => {
  expect(await status(path)).toBe(400);
  expect(await status("/")).toBe(200);
});

test("a missing page is reported as not found", async () => {
  expect(await status("/missing/")).toBe(404);
});
