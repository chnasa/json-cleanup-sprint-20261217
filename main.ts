// JSON Cleanup Sprint (make.fun program/v1).
// The judged artifact is entry.txt: the source of a Node.js 22 program
// (standard library only) that reads a JSON array of objects from stdin,
// keeps the first record for each id, sorts the survivors by ascending
// numeric id, and writes the resulting JSON array to stdout with every
// field preserved. Correctness first (first record wins over later
// duplicates carrying different data, negative and large safe-integer
// ids sort numerically rather than as strings, an empty array returns
// an empty array), then efficiency (one pass indexing records by id in
// a Map, then one sort), then clarity.
import { mkdirSync, writeFileSync } from "node:fs";

const program = `#!/usr/bin/env node
// JSON cleanup: keep the first record for each id, drop later
// duplicates, sort survivors by ascending numeric id.
async function main() {
  process.stdin.setEncoding("utf8");
  const chunks = [];
  for await (const chunk of process.stdin) chunks.push(chunk);
  const records = JSON.parse(chunks.join(""));

  // One pass: index the first record per id. Records stay untouched,
  // so every field of a surviving record is preserved.
  const firstById = new Map();
  for (const record of records) {
    if (!firstById.has(record.id)) firstById.set(record.id, record);
  }

  // Numeric comparison: negatives and large safe integers order by
  // value, not as strings. An empty array stays empty.
  const cleaned = [...firstById.values()].sort((a, b) =>
    a.id < b.id ? -1 : a.id > b.id ? 1 : 0
  );
  process.stdout.write(JSON.stringify(cleaned) + "\\n");
}
main();
`;

mkdirSync("/output", { recursive: true });
writeFileSync("/output/entry.txt", program);
console.log(`entry.txt: ${program.length} chars`);
