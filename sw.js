// Généré par scripts/sw-build.mjs
const CACHE = 'readlab-07965648557c';
// Moteur OCR (≈5 Mo) : mis en cache à la première utilisation seulement, conservé entre les versions.
const OCR_CACHE = 'readlab-ocr-2';
// Transcription vocale (≈100 Mo) : idem, téléchargée à la première note vocale seulement.
const ASR_CACHE = 'readlab-asr-1'; // à incrémenter à chaque changement de version du moteur
const FILES = ["./","assets/Backup-Dlxn75f2.js","assets/Catchup-CNkRM0fm.js","assets/Chapters-BISp7fYM.js","assets/Devices-DZbrVJYY.js","assets/Feedback-CJvpwHTF.js","assets/Fiche-BNNSoRsg.js","assets/MyFiches-S99Tp8rE.js","assets/asr.worker-D4nCqDIY.js","assets/db-kw0CtvlL.js","assets/dexie-react-hooks-CQpQOcgg.js","assets/esm-q73noGxA.js","assets/fiche-repo-J1eX_Q10.js","assets/index-Bwqn9Tux.css","assets/index-CJ2FNfbh.js","assets/jsx-runtime-BB9-612F.js","assets/rolldown-runtime-BCiCTKAo.js","assets/src-BmUdCsRu.js","assets/ui-BVUEq7gM.js","demarrage/1125x2436.png","demarrage/1170x2532.png","demarrage/1179x2556.png","demarrage/1206x2622.png","demarrage/1284x2778.png","demarrage/1290x2796.png","demarrage/1320x2868.png","demarrage/750x1334.png","demarrage/828x1792.png","icon-180-v2.png","icon-512-v2.png","index.html","intro/livre-l.webp","intro/livre-pd1.webp","intro/livre-pd2.webp","intro/livre-pg.webp","intro/livre-rv.webp","intro/livre.webp","logo-64.png","manifest.webmanifest","splash-logo.png"];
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
  // Navigation : la page la plus récente du réseau (elle correspond toujours aux fichiers publiés) ;
  // hors ligne ou réseau trop lent (2,5 s), la page de la version en cache. Routes par #.
  if (e.request.mode === 'navigate') {
    const net = fetch(e.request, { cache: 'no-cache' }).then(r => (r.ok ? r : Promise.reject(r)));
    const slow = new Promise(res => setTimeout(res, 2500)).then(() => fromCaches('./'));
    e.respondWith(Promise.any([net, slow.then(r => r || Promise.reject())]).catch(() => fromCaches('./')).then(r => r || fetch(e.request)));
    return;
  }
  e.respondWith(fromCaches(e.request).then(r => r || fetch(e.request)));
});
