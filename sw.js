// Généré par scripts/sw-build.mjs
const CACHE = 'readlab-8aa35b827670';
// Moteur OCR (≈5 Mo) : mis en cache à la première utilisation seulement, conservé entre les versions.
const OCR_CACHE = 'readlab-ocr-2';
// Transcription vocale (≈100 Mo) : idem, téléchargée à la première note vocale seulement.
const ASR_CACHE = 'readlab-asr-1'; // à incrémenter à chaque changement de version du moteur
const FILES = ["./","assets/Backup-DpPCmHFW.js","assets/Catchup-C4pWpZsm.js","assets/Chapters-5UQifIg9.js","assets/Devices-Bu5Os8z8.js","assets/Feedback-CRkOFybP.js","assets/Fiche-Bh9pFBd-.js","assets/MyFiches-noKEWPAz.js","assets/asr.worker-D4nCqDIY.js","assets/db-kw0CtvlL.js","assets/dexie-react-hooks-CQpQOcgg.js","assets/esm-q73noGxA.js","assets/fiche-repo-DTvCe6LG.js","assets/index-C3h5dbAt.css","assets/index-DLi45kZj.js","assets/jsx-runtime-BB9-612F.js","assets/rolldown-runtime-BCiCTKAo.js","assets/src-BmUdCsRu.js","assets/ui-BVUEq7gM.js","icon-180-v2.png","icon-512-v2.png","index.html","intro/fond.jpg","intro/intro.mp4","intro/livre-l.webp","intro/livre-pd1.webp","intro/livre-pd2.webp","intro/livre-pg.webp","intro/livre-rv.webp","intro/livre.webp","logo-64.png","logo-96.png","manifest.webmanifest","splash-logo.png"];
// Chaque version note sa date d'installation dans son cache (« __installe »).
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE)
  .then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))).then(() => c.put('__installe', new Response(String(Date.now())))))
  .then(() => self.skipWaiting())));
// On garde la version précédente : une page encore ouverte sur l'ancienne version trouve toujours ses fichiers
// (sinon un écran chargé à la demande échouait juste après une mise à jour). Les versions plus anciennes sont effacées.
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(keys => Promise.all(keys.filter(n => /^readlab-[0-9a-f]{12}$/.test(n) && n !== CACHE)
    .map(n => caches.open(n).then(c => c.match('__installe')).then(r => r ? r.text() : '0').then(t => ({ n, t: Number(t) || 0 })))))
  .then(old => Promise.all(old.sort((a, b) => b.t - a.t).slice(1).map(o => caches.delete(o.n))))
  .then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (u.pathname.includes('/ocr/') || u.pathname.includes('/asr/') || u.pathname.endsWith('.wasm')) {
    e.respondWith(caches.open(u.pathname.includes('/ocr/') ? OCR_CACHE : ASR_CACHE).then(c => c.match(e.request).then(r => r || fetch(e.request).then(res => { if (res.ok) c.put(e.request, res.clone()); return res; }))));
    return;
  }
  // D'abord la version actuelle, puis la précédente (fichiers d'une page restée ouverte), enfin le réseau.
  const fromCaches = req => caches.open(CACHE).then(c => c.match(req, { ignoreSearch: true }))
    .then(r => r || caches.match(req, { ignoreSearch: true }));
  // Navigation : la page de la version en cache, tout de suite (elle correspond toujours aux fichiers de ce cache) —
  // plus d'attente du réseau à l'ouverture (jusqu'à 2,5 s avant : fond vert immobile avant l'intro).
  // La nouvelle version s'installe en arrière-plan (sw.js vérifié par le navigateur) et sert à l'ouverture suivante.
  if (e.request.mode === 'navigate') {
    e.respondWith(caches.open(CACHE).then(c => c.match('./')).then(r => r || fromCaches('./')).then(r => r || fetch(e.request)));
    return;
  }
  // Vidéos (intro) : iOS les demande par morceaux (en-tête Range) et refuse une réponse entière → on découpe le fichier en réserve.
  const range = e.request.headers.get('range');
  if (range) {
    e.respondWith(fromCaches(e.request).then(r => r || fetch(u.href)).then(async r => {
      const b = await r.blob(), m = /bytes=(\d*)-(\d*)/.exec(range) || [];
      const debut = m[1] ? +m[1] : Math.max(0, b.size - (+m[2] || 0)), fin = m[1] && m[2] ? Math.min(+m[2], b.size - 1) : b.size - 1;
      return new Response(b.slice(debut, fin + 1), { status: 206, headers: { 'Content-Type': r.headers.get('Content-Type') || 'video/mp4', 'Content-Range': `bytes ${debut}-${fin}/${b.size}`, 'Content-Length': String(fin - debut + 1), 'Accept-Ranges': 'bytes' } });
    }));
    return;
  }
  e.respondWith(fromCaches(e.request).then(r => r || fetch(e.request)));
});
