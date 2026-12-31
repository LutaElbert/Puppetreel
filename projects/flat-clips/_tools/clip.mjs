// The flat clip tool. The commands are at the top of flat/clip.mjs.
import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { run } from '../../../flat/clip.mjs';
await run(path.dirname(path.dirname(fileURLToPath(import.meta.url))), process.argv.slice(2));
