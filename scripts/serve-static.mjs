// Serves a built course folder as plain static files for tests and measurements.
// Usage: node scripts/serve-static.mjs <folder> <port> [--gzip]
import { createReadStream, existsSync, readFileSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, isAbsolute, join, relative, resolve } from "node:path";
import { gzipSync } from "node:zlib";

const [folder, portText, ...flags] = process.argv.slice(2);
if (!folder || !portText) {
  console.error("Usage: node scripts/serve-static.mjs <folder> <port> [--gzip]");
  process.exit(1);
}

const root = resolve(folder);
const port = Number(portText);
const useGzip = flags.includes("--gzip");
const compressed = new Map();

const types = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".ico": "image/x-icon",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".map": "application/json; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".txt": "text/plain; charset=utf-8",
  ".wasm": "application/wasm",
  ".woff2": "font/woff2",
  ".zip": "application/zip",
};
const compressible = new Set([".css", ".html", ".js", ".json", ".map", ".mjs", ".svg", ".txt", ".wasm", ".zip"]);

function findFile(url) {
  const pathname = decodeURIComponent(new URL(url, "http://localhost").pathname);
  const target = resolve(root, pathname.replace(/^\/+/, ""));
  const rel = relative(root, target);
  if (rel.startsWith("..") || isAbsolute(rel) || !existsSync(target)) return null;
  const stat = statSync(target);
  if (stat.isDirectory()) {
    const index = join(target, "index.html");
    return existsSync(index) ? index : null;
  }
  return stat.isFile() ? target : null;
}

const server = createServer((request, response) => {
  if (request.method !== "GET" && request.method !== "HEAD") {
    response.writeHead(405);
    response.end();
    return;
  }

  let file;
  try {
    file = findFile(request.url ?? "/");
  } catch (error) {
    // Thrown for addresses that cannot be decoded, such as "/%E0%A4%A" or "//".
    if (!(error instanceof URIError || error instanceof TypeError)) throw error;
    response.writeHead(400, { "Content-Type": "text/plain; charset=utf-8" });
    response.end("Bad request");
    return;
  }
  let status = 200;
  if (!file) {
    status = 404;
    file = join(root, "404.html");
    if (!existsSync(file)) {
      response.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      response.end("Not found");
      return;
    }
  }

  const extension = extname(file).toLowerCase();
  const headers = { "Content-Type": types[extension] ?? "application/octet-stream" };
  const acceptsGzip = (request.headers["accept-encoding"] ?? "").includes("gzip");
  if (useGzip && acceptsGzip && compressible.has(extension)) {
    let body = compressed.get(file);
    if (!body) {
      body = gzipSync(readFileSync(file), { level: 9 });
      compressed.set(file, body);
    }
    headers["Content-Encoding"] = "gzip";
    headers["Content-Length"] = body.length;
    response.writeHead(status, headers);
    response.end(request.method === "HEAD" ? undefined : body);
    return;
  }

  headers["Content-Length"] = statSync(file).size;
  response.writeHead(status, headers);
  if (request.method === "HEAD") response.end();
  else createReadStream(file).pipe(response);
});

server.listen(port, () => console.log(`Serving ${folder} on http://localhost:${server.address().port}/`));
