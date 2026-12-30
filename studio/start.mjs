// npm start                 opens the studio on the films in projects/
// npm start -- <folder>     opens it on another folder (a project, or a folder with projects in it)
//   --port 5000  use this port      --no-open  don't open the browser
import path from 'node:path'; import { spawn } from 'node:child_process'; import { fileURLToPath } from 'node:url'; import { parseArgs } from 'node:util';
const stop = (m) => { console.error('\n  ' + m + '\n'); process.exit(1); };
let args; try { args = parseArgs({ allowPositionals: true, options: { port: { type: 'string' }, 'no-open': { type: 'boolean' } } }); } catch (e) { stop(e.message); }
let server; try { server = await import('./server.mjs'); } catch (e) { if (e.code === 'ERR_MODULE_NOT_FOUND') stop('Run "npm ci" first. It installs what the studio needs.'); throw e; }
const folder = path.resolve(args.positionals[0] ?? fileURLToPath(new URL('../projects', import.meta.url))), found = server.findProjects(folder);
if (!found) stop(`There is no folder at ${folder}`); if (!found.size) stop(`There is no Puppetreel project in the folder ${folder}\n  A project is a folder with a "films" folder inside.`);
let port = args.values.port === undefined ? 4311 : Number(args.values.port), S; if (!Number.isInteger(port) || port < 1024 || port > 65000) stop('The port has to be a number from 1024 to 65000.');
for (const last = port + 20; !S; port++) { try { S = await server.startServer({ folder, port }); } catch (e) { if (e.code !== 'EADDRINUSE') throw e; if (port >= last) stop('No free port was found.'); console.log(`  Port ${port} is busy, trying ${port + 1}.`); } }
const url = `http://localhost:${S.port}`; console.log(`\n  Puppetreel is open at ${url}\n  Films: ${folder}\n  Only this computer can see it. Press Ctrl+C to stop.\n`);
if (!args.values['no-open']) { const [cmd, ...rest] = { darwin: ['open'], win32: ['cmd', '/c', 'start', ''] }[process.platform] ?? ['xdg-open']; spawn(cmd, [...rest, url], { stdio: 'ignore', detached: true }).on('error', () => {}).unref(); }
for (const s of ['SIGINT', 'SIGTERM']) process.on(s, async () => { await S.close(); process.exit(); });
