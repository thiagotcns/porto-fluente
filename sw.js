/* Guarda o app no aparelho. Com internet, busca a versão nova; sem internet, usa a guardada. */
const GUARDADO = "porto-fluente-v7";
const ARQUIVOS = ["./", "manifest.webmanifest", "icone-192.png", "icone-512.png", "icone-redondo-512.png"];
self.addEventListener("install", e => { self.skipWaiting(); e.waitUntil(caches.open(GUARDADO).then(c => c.addAll(ARQUIVOS))); });
self.addEventListener("activate", e => e.waitUntil(caches.keys()
  .then(ks => Promise.all(ks.filter(k => k.startsWith("porto-fluente-") && k !== GUARDADO).map(k => caches.delete(k)))).then(() => clients.claim())));
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const copia = r.clone(); e.waitUntil(caches.open(GUARDADO).then(c => c.put(e.request, copia))); }
    return r;
  }).catch(async () => (await caches.match(e.request, { ignoreSearch: true })) || (e.request.mode === "navigate" ? caches.match("./") : Response.error())));
});
