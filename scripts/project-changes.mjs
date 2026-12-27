/**
 * Which projects changed since the portfolio last described them?
 *
 *   npm run projects:changed           list new commits and check the live links
 *   npm run projects:changed -- --mark record the commits just listed as covered
 *
 * Changed repositories are cloned to a temporary folder, so their code can be
 * read before src/lib/data/{projects,writeups}.ts is edited.
 */
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const STATE = path.join(ROOT, "scripts/checked-commits.json");
const CLONES = path.join(tmpdir(), "portfolio-projects");
const SEEN = path.join(CLONES, "seen.json");

const run = (cmd, ...args) => execFileSync(cmd, args, { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], maxBuffer: 1 << 26 }).trimEnd();
const json = (file) => JSON.parse(readFileSync(file, "utf8"));
const save = (file, data) => writeFileSync(file, JSON.stringify(data, null, 2) + "\n");

if (process.argv.includes("--mark")) {
  // Only what was listed: a commit pushed since then waits for the next check.
  if (!existsSync(SEEN)) throw new Error("Run without --mark first.");
  save(STATE, { ...json(STATE), ...json(SEEN) });
  console.log("Recorded in scripts/checked-commits.json");
  process.exit();
}

const source = readFileSync(path.join(ROOT, "src/lib/data/projects.ts"), "utf8");
const projects = [...source.matchAll(/^    id: "([^"]+)"[\s\S]*?^    github: "([^"]+)",\n    live: "([^"]*)"/gm)]
  .map(([, id, github, live]) => ({ id, github, live }));
if (!projects.length) throw new Error("No projects found in src/lib/data/projects.ts");

const checked = json(STATE);
const seen = {};
let changed = 0;
let failed = 0;
run("mkdir", "-p", CLONES);

for (const { id, github, live } of projects) {
  try {
    const head = run("git", "ls-remote", github, "HEAD").split("\t")[0];
    if (!head) throw new Error("no commits found");
    if (head === checked[id]) {
      console.log(`${id}: no change`);
    } else {
      const dir = path.join(CLONES, id);
      run("rm", "-rf", dir);
      run("git", "clone", "-q", github, dir);
      const git = (...args) => run("git", "-C", dir, ...args);
      seen[id] = git("rev-parse", "HEAD");
      changed++;
      console.log(`\n${id}: CHANGED, cloned to ${dir}`);
      let known = false;
      try {
        git("merge-base", "--is-ancestor", checked[id] ?? "none", "HEAD");
        known = true;
      } catch {}
      if (known) {
        console.log(git("log", "--format=  %h %ad %s", "--date=short", `${checked[id]}..HEAD`));
        console.log(git("diff", "--stat=100", checked[id], "HEAD") + "\n");
      } else {
        console.log(`  Last checked commit (${checked[id] ?? "none"}) is not in this history. Review the whole project.`);
        console.log(git("log", "-10", "--format=  %h %ad %s", "--date=short") + "\n");
      }
    }
  } catch (error) {
    failed++;
    console.log(`${id}: COULD NOT CHECK, ${String(error.stderr || error.message).trim().split("\n")[0]}`);
  }
  if (!live) continue;
  try {
    const status = run("curl", "-sL", "-o", "/dev/null", "-m", "20", "-w", "%{http_code}", live);
    if (status !== "200") console.log(`${id}: live link ${live} answered ${status}`);
  } catch {
    console.log(`${id}: live link ${live} could not be reached from here`);
  }
}

save(SEEN, seen);
console.log(`\n${changed} of ${projects.length} projects changed${failed ? `, ${failed} could not be checked` : ""}.`);
if (failed) process.exitCode = 1;
