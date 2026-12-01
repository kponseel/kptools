/* Service worker de BingeBuddy (anciennement « On regarde quoi ? »).
   - La version vient de l'adresse d'enregistrement (sw.js?v=X.Y.Z, définie dans index.html) :
     une nouvelle version = un nouveau cache, l'ancien est supprimé.
   - Page et données (index.html, data.js) : réseau d'abord, toujours revalidé auprès du serveur
     (cache:"no-cache"), copie hors ligne si pas de réseau (ou après 4 s).
     Icônes / manifeste : cache d'abord, rafraîchi en arrière-plan.
   - Ne touche jamais à l'app Vocaux (/vocal/, caches « vocaux-… ») qui partage le même site.
   - Les appels TMDB / OMDb et les images (autres origines) ne sont pas interceptés. */
const VERSION = new URL(self.location.href).searchParams.get("v") || "dev";
const PREFIX = "orq-shell-";
const CACHE = PREFIX + VERSION;
const ASSETS = ["./", "index.html", "data.js", "manifest.json", "icon-192.png", "icon-512.png", "apple-touch-icon.png"];
const FRESH = /(\/|\.html|data\.js)$/;   // ce qui doit être à jour en priorité

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE)
    .then(c => c.addAll(ASSETS.map(u => new Request(u, { cache: "reload" }))))
    .then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => (k.startsWith(PREFIX) || k === "orq-shell-v1" || k === "orq-shell-v2") && k !== CACHE)
                                    .map(k => caches.delete(k))))   // uniquement nos anciens caches
      .then(() => self.clients.claim())
  );
});

/* Réponse « propre » : une réponse suivie de redirection ne peut pas servir une navigation telle quelle */
const clean = res => res.redirected ? new Response(res.body, { status: res.status, statusText: res.statusText, headers: res.headers }) : res;

function networkFirst(req) {
  return caches.open(CACHE).then(c => {
    // cache:"no-cache" : on redemande toujours au serveur (simple vérification, réponse 304 si rien n'a changé),
    // au lieu de reprendre la copie du cache HTTP du navigateur (GitHub Pages la garde 10 min → ancienne version)
    const net = fetch(req.url, { cache: "no-cache", credentials: "same-origin" })
      .then(res => { res = clean(res); if (res.ok) c.put(req, res.clone()).catch(() => {}); return res; });
    const timeout = new Promise(r => setTimeout(r, 4000)).then(() => c.match(req, { ignoreSearch: true }));   // réseau très lent : copie hors ligne
    return Promise.race([net.catch(() => c.match(req, { ignoreSearch: true })), timeout])
      .then(r => r || net)
      .catch(() => req.mode === "navigate" ? c.match("index.html") : Response.error());
  });
}

function cacheFirst(req) {
  return caches.open(CACHE).then(async c => {
    const cached = await c.match(req);
    const net = fetch(req).then(res => { if (res.ok) c.put(req, res.clone()).catch(() => {}); return res; }).catch(() => cached);
    return cached || net;
  });
}

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;                       // TMDB / OMDb / affiches : réseau direct
  const scope = new URL(self.registration.scope);
  if (url.pathname.startsWith(scope.pathname + "vocal/")) return;   // l'app Vocaux a son propre service worker
  e.respondWith(req.mode === "navigate" || FRESH.test(url.pathname) ? networkFirst(req) : cacheFirst(req));
});
