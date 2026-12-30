// Sets dark or light before anything is drawn, so the page never flashes.
{ let l; try { l = localStorage.getItem('puppetreel-look'); } catch {} document.documentElement.dataset.look = l === 'light' || l === 'dark' ? l : matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'; }
