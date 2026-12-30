// The 3D stage as one plain script, for the page that draws the finished video. The studio bundles the stage by itself.
import { build } from 'esbuild'; import { fileURLToPath } from 'node:url';
export async function engine(to) { await build({ stdin: { contents: "import { makeStage } from './stage.js'; window.PuppetreelEngine = { makeStage };", resolveDir: fileURLToPath(new URL('.', import.meta.url)) }, bundle: true, minify: true, format: 'iife', outfile: to, logLevel: 'silent' }); return to; }
