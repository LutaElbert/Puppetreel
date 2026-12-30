// One of two studios that edit the same film at the same moment.
import { openFilm } from '../store.mjs'; const [, , dir, row, n] = process.argv, F = openFilm(dir); for (let i = 1; i <= +n; i++) if (!F.edit({ row, field: 'text', value: 'v' + i }).saved) throw Error(F.view().unsaved);
