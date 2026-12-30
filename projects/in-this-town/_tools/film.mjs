// The film tool, shared with Confession Stories. Same commands, run from this folder: node _tools/film.mjs <command> films/<name>
import path from 'node:path'; import { fileURLToPath } from 'node:url';
process.env.PUPPETREEL_PROJECT = path.dirname(path.dirname(fileURLToPath(import.meta.url))); await import('../../confession-stories/_tools/film.mjs');
