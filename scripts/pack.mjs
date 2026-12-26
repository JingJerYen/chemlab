// Lists every file of a collected site, with its SHA-256, in the site's own sw.js. An installed ChemLab keeps
// exactly those files on the device, and a changed list is how it notices that there is a new version.
//   node scripts/pack.mjs _site
import { createHash } from 'node:crypto';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

/** Not kept on the device: the worker itself, and pictures that only the browser's install dialog shows. */
const LEFT_OUT = /^sw\.js$|^icons\/screens\/|(^|\/)\./;

const sha = (/** @type {string | Buffer} */ data) => createHash('sha256').update(data).digest('hex');

/** @param {string} dir a folder that holds the whole site @returns {Promise<{version: string, files: number, bytes: number}>} */
export async function pack(dir) {
  /** @type {Record<string, string>} */
  const files = {};
  let bytes = 0;
  const found = (await readdir(dir, { recursive: true, withFileTypes: true }))
    .filter((d) => d.isFile())
    .map((d) => relative(dir, join(d.parentPath, d.name)).split(sep).join('/'))
    .filter((name) => !LEFT_OUT.test(name))
    .sort();
  for (const name of found) {
    const body = await readFile(join(dir, name));
    bytes += body.length;
    files[name] = sha(body);
  }
  const version = sha(JSON.stringify(files)).slice(0, 12);
  const at = join(dir, 'sw.js');
  const src = await readFile(at, 'utf8');
  const out = src
    .replace("const VERSION = '';\n", `const VERSION = '${version}';\n`)
    .replace('const FILES = {};\n', `const FILES = ${JSON.stringify(files, null, 1)};\n`);
  if (!out.includes(`const VERSION = '${version}';`) || !out.includes('"index.html": ')) throw new Error('sw.js has no empty VERSION and FILES lines to fill in');
  await writeFile(at, out);
  return { version, files: found.length, bytes };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const dir = process.argv[2];
  if (!dir) {
    console.error('Usage: node scripts/pack.mjs <folder with the site>');
    process.exit(1);
  }
  const r = await pack(dir);
  console.log(`Version ${r.version}: ${r.files} files, ${(r.bytes / 1e6).toFixed(1)} MB kept on the device`);
}
