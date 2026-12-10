// Checks the PAX data specs and copy library:
// 1. every schema compiles (JSON Schema 2020-12)
// 2. every example validates against the schema its file name points to
// 3. the reason codes in common.schema.json match schemas/reason-codes.json
// 4. the copy library has a string for every reason code, and no stray ones
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, basename } from "node:path";
import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";

const root = new URL("..", import.meta.url).pathname;
const read = (p) => JSON.parse(readFileSync(join(root, p), "utf8"));
let failures = 0;
const fail = (msg) => { console.error("✗ " + msg); failures++; };

const ajv = new Ajv2020({ allErrors: true, strict: false });
addFormats(ajv);
const schemaFiles = readdirSync(join(root, "schemas")).filter((f) => f.endsWith(".schema.json"));
for (const f of schemaFiles) ajv.addSchema(read(`schemas/${f}`), f);
for (const f of schemaFiles) {
  try { ajv.getSchema(f) || fail(`${f} did not load`); } catch (e) { fail(`${f}: ${e.message}`); }
}
console.log(`✓ ${schemaFiles.length} schemas compile`);

let count = 0;
for (const dir of readdirSync(join(root, "examples"))) {
  const full = join(root, "examples", dir);
  if (!statSync(full).isDirectory()) continue;
  for (const f of readdirSync(full).filter((x) => x.endsWith(".json"))) {
    const schemaName = `${basename(f, ".json")}.schema.json`;
    const validate = ajv.getSchema(schemaName);
    if (!validate) { fail(`examples/${dir}/${f}: no schema named ${schemaName}`); continue; }
    const data = JSON.parse(readFileSync(join(full, f), "utf8"));
    if (!validate(data)) fail(`examples/${dir}/${f}: ${ajv.errorsText(validate.errors)}`);
    count++;
  }
}
console.log(`✓ ${count} examples checked`);

const codesFile = read("schemas/reason-codes.json");
const fileCodes = Object.values(codesFile.outcomes).flatMap((o) => Object.keys(o.codes)).sort();
const enumCodes = [...read("schemas/common.schema.json").$defs.reason.properties.code.enum].sort();
if (JSON.stringify(fileCodes) !== JSON.stringify(enumCodes)) fail("reason codes differ between reason-codes.json and common.schema.json");
else console.log(`✓ ${fileCodes.length} reason codes in sync`);

try {
  const copy = read("copy/strings.en.json");
  const copyCodes = Object.keys(copy.reason || {}).sort();
  const missing = fileCodes.filter((c) => !copyCodes.includes(c));
  const extra = copyCodes.filter((c) => !fileCodes.includes(c));
  if (missing.length) fail(`copy/strings.en.json is missing reason strings: ${missing.join(", ")}`);
  if (extra.length) fail(`copy/strings.en.json has strings for unknown codes: ${extra.join(", ")}`);
  if (!missing.length && !extra.length) console.log("✓ copy library covers every reason code");
} catch (e) { fail(`copy/strings.en.json: ${e.message}`); }

// 5. every copy key mentioned in the skills exists in the library
{
  const copy = read("copy/strings.en.json");
  const has = (path) => path.split(".").reduce((d, k) => (d && typeof d === "object" ? d[k] : undefined), copy) !== undefined;
  const missing = new Set();
  const walk = (dir) => {
    for (const f of readdirSync(join(root, dir))) {
      const rel = `${dir}/${f}`;
      if (statSync(join(root, rel)).isDirectory()) walk(rel);
      else if (f.endsWith(".md")) {
        const text = readFileSync(join(root, rel), "utf8");
        for (const m of text.matchAll(/`((?:reason|surface|b2b|commerce|subs|booking|travel)(?:\.[a-z0-9_]+)+)`/g)) {
          if (!m[1].endsWith(".md") && !has(m[1])) missing.add(`${m[1]} (${rel})`);
        }
      }
    }
  };
  walk("skills");
  if (missing.size) fail(`copy keys used in skills but missing from copy/strings.en.json: ${[...missing].join(", ")}`);
  else console.log("✓ every copy key used in the skills exists");
}

// 6. every reason code is used somewhere in the skills (so each has a designed screen)
{
  const text = [];
  const walk = (dir) => {
    for (const f of readdirSync(join(root, dir))) {
      const rel = `${dir}/${f}`;
      if (statSync(join(root, rel)).isDirectory()) walk(rel);
      else if (f.endsWith(".md")) text.push(readFileSync(join(root, rel), "utf8"));
    }
  };
  walk("skills");
  const all = text.join("\n");
  const unused = fileCodes.filter((c) => !all.includes("`" + c + "`") && !all.includes("reason." + c));
  if (unused.length) fail(`reason codes never used in the skills: ${unused.join(", ")}`);
  else console.log("✓ every reason code is used in the skills");
}

if (failures) { console.error(`\n${failures} problem(s)`); process.exit(1); }
console.log("\nAll checks passed");
