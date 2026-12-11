// Vercel does not read Netlify's _redirects file. The static build writes
// randomized page filenames, so copy the two public routes to stable names.
import { copyFileSync, existsSync, readFileSync } from "node:fs";
import path from "node:path";

const DIST = path.resolve("dist");
const redirects = readFileSync(path.join(DIST, "_redirects"), "utf8").split(/\r?\n/);

for (const [route, output] of [
  ["/", "index.html"],
  ["/play.html", "play.html"],
]) {
  const rule = redirects.find(line => {
    const [from, to, status] = line.trim().split(/\s+/);
    return from === route && status === "200" && to?.endsWith(".html");
  });
  if (!rule) throw new Error(`No 200 redirect found for ${route} in dist/_redirects`);

  const source = path.join(DIST, rule.trim().split(/\s+/)[1]);
  if (!existsSync(source)) throw new Error(`Missing build output ${source}`);

  const target = path.join(DIST, output);
  copyFileSync(source, target);
  console.log(`vercel-static: ${route} -> ${output}`);
}
