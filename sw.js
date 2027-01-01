// Photolab 1.4 beta: conserva l'app sul dispositivo. Non tocca le foto e non invia nulla.
const APP = 'photolab-app-080c9480db', RETE = 'photolab-rete-1fa28f4995', PESO = 52849200;
const FILE = ['./', 'manifest.webmanifest', 'icona-180.png', 'icona-192.png', 'icona-512.png'], NOME = 'Photolab_Rimuovi.bin';
self.addEventListener('install', (e) => e.waitUntil(caches.open(APP).then((c) => c.addAll(FILE.map((u) => new Request(u, { cache: 'reload' }))))));
self.addEventListener('activate', (e) => e.waitUntil((async () => { for (const k of await caches.keys()) if (k.startsWith('photolab-') && k !== APP && k !== RETE) await caches.delete(k); await self.clients.claim(); })()));
const url = (u) => new URL(u, self.registration.scope).href;
let lavoro = null;
// Scarica la rete una sola volta. Si salva solo se è completa.
async function completa() {
  const c = await caches.open(RETE); if (await c.match(url(NOME))) return 'gia';
  const di = async (m) => { for (const w of await self.clients.matchAll({ includeUncontrolled: true })) w.postMessage(m); };
  try {
    const q = await fetch(new Request(url(NOME), { cache: 'reload' })); if (!q.ok) throw 0; const l = q.body.getReader(), pezzi = []; let n = 0, u = -1;
    for (;;) { const { done, value } = await l.read(); if (done) break; pezzi.push(value); n += value.length; const p = Math.min(99, Math.floor(n / PESO * 100)); if (p >= u + 4) { u = p; di({ off: 'scarico', p }); } }
    if (n !== PESO) throw 0; await c.put(url(NOME), new Response(new Blob(pezzi), { headers: { 'content-type': 'application/octet-stream', 'content-length': String(n) } })); await di({ off: 'pronta' }); return 'fatto';
  } catch { await di({ off: 'errore' }); return 'errore'; }
}
self.addEventListener('message', (e) => { if (e.data === 'completa') e.waitUntil((lavoro ||= completa().finally(() => { lavoro = null; }))); });
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith((async () => {
    const u = e.request.url.split(/[?#]/)[0]; if (u === url(NOME)) { if (lavoro) await lavoro; const r = await (await caches.open(RETE)).match(u); return r || fetch(e.request); }
    const c = await caches.open(APP), r = await c.match(e.request.mode === 'navigate' ? url('./') : u); return r || fetch(e.request);
  })());
});
