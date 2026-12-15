import { readdirSync, readFileSync, writeFileSync } from 'node:fs';

const inDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const name = readdirSync(inDir)[0];
const rows = JSON.parse(readFileSync(inDir + '/' + name, 'utf8'));

const needsQuote = /[",\r\n]/;

function esc(s) {
  return needsQuote.test(s) ? '"' + s.replaceAll('"', '""') + '"' : s;
}

// Null-prototype maps for the column set and index: keys such as
// __proto__ and constructor are ordinary column names here, never
// prototype machinery. Each row is a flat [column, cell, column, cell]
// pair array, which benchmarks faster than a map per row on the practice
// input and likewise never uses a column name as an object key.
const colSet = Object.create(null);
const flat = new Array(rows.length);

function walk(obj, prefix, row) {
  for (const key in obj) {
    const v = obj[key];
    const col = prefix ? prefix + '.' + key : key;
    if (v === null) {
      row.push(col, '');
      colSet[col] = 1;
    } else if (typeof v === 'object') {
      if (Array.isArray(v)) {
        row.push(col, esc(JSON.stringify(v)));
        colSet[col] = 1;
      } else {
        walk(v, col, row);
      }
    } else if (typeof v === 'string') {
      row.push(col, esc(v));
      colSet[col] = 1;
    } else {
      // Numbers and booleans: String() writes both exactly as
      // JSON.stringify does (1e+21, 1e-7, 0.000001, true, false).
      row.push(col, String(v));
      colSet[col] = 1;
    }
  }
}

for (let i = 0; i < rows.length; i++) {
  const row = [];
  walk(rows[i], '', row);
  flat[i] = row;
}

// Default sort: UTF-16 code-unit order, dots included, no collation.
const cols = Object.keys(colSet).sort();
const index = Object.create(null);
for (let i = 0; i < cols.length; i++) index[cols[i]] = i;

const parts = new Array(flat.length + 1);
parts[0] = cols.map(esc).join(',');
for (let i = 0; i < flat.length; i++) {
  const row = flat[i];
  const cells = new Array(cols.length).fill('');
  for (let j = 0; j < row.length; j += 2) cells[index[row[j]]] = row[j + 1];
  parts[i + 1] = cells.join(',');
}

// Header always written; LF after every line including the last, so an
// empty input yields one LF and a column-less table one LF per line.
writeFileSync(outDir + '/' + name.replace(/\.in$/, '.out'), parts.join('\n') + '\n');
