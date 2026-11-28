// Hands the entry in: copies app/ and screenshots/ from this repository into the output directory and
// writes dossier.json with the kit's vendored library, which is the one the scorer compares against.
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output.
import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const repository = dirname(fileURLToPath(import.meta.url));
const output = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's caps: four screenshots at 256 KiB each, 993 entries and 16 MiB inside app/, a 160 KiB
// dossier text. Refuse here rather than hand in something the gate would refuse.
const LIMITS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
};

if (!existsSync(join(repository, 'app', 'index.html'))) {
  throw new Error('app/index.html is missing: the site has nothing to hand in');
}

mkdirSync(output, { recursive: true });
cpSync(join(repository, 'app'), join(output, 'app'), { recursive: true });

const shots = join(output, 'screenshots');
if (!existsSync(shots)) mkdirSync(shots, { recursive: true });
if (existsSync(join(repository, 'screenshots'))) {
  cpSync(join(repository, 'screenshots'), shots, { recursive: true });
}

const dossier = buildDossier(output, LIMITS);
writeFileSync(join(output, 'dossier.json'), dossier);
console.log(`dealbeacon: handed in ${dossier.length} bytes of dossier from ${output}`);
