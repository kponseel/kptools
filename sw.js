/* Service worker de BingeBuddy (anciennement « On regarde quoi ? »).
   - La version vient de l'adresse d'enregistrement (sw.js?v=X.Y.Z, définie dans index.html) :
     une nouvelle version = un nouveau cache, l'ancien est supprimé.
   - Page et données (index.html, data.js, ratings.json) : réseau d'abord, toujours revalidé auprès du serveur
     (cache:"no-cache"), copie hors ligne si pas de réseau (ou après 4 s).
     Icônes / manifeste : cache d'abord, rafraîchi en arrière-plan.
   - Affiches TMDB (image.tmdb.org/t/p/…) : cache d'abord, dans un cache à part (orq-img-v1) gardé d'une version
     à l'autre et plafonné (les plus anciennes partent). Hors ligne, une autre taille de la même image fait l'affaire.
   - Ne touche jamais à l'app Vocaux (/vocal/, caches « vocaux-… ») qui partage le même site.
   - Les appels TMDB / OMDb (autres origines) ne sont pas interceptés. */
const VERSION = new URL(self.location.href).searchParams.get("v") || "dev";
const PREFIX = "orq-shell-";
const CACHE = PREFIX + VERSION;
const IMG_CACHE = "orq-img-v1";   // ne commence pas par PREFIX : survit aux mises à jour de l'app
const IMG_MAX = 500;              // ~500 affiches (≈ 20-40 Mo) ; au-delà, les plus anciennes sont supprimées
const ASSETS = ["./", "index.html", "data.js", "manifest.json", "icon-192.png", "icon-512.png", "apple-touch-icon.png"];
const FRESH = /(\/|\.html|data\.js|ratings\.json)$/;   // ce qui doit être à jour en priorité (ratings.json : notes IMDb, republiées chaque mois)
const TMDB_IMG = /^https:\/\/image\.tmdb\.org\/t\/p\/([^/]+)(\/.+)$/;   // [1] taille (w342…), [2] fichier

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE)
    .then(c => c.addAll(ASSETS.map(u => new Request(u, { cache: "reload" }))))
    .then(() => self.skipWaiting()));
});

// uniquement nos anciens caches (le cache d'affiches actuel est gardé, ceux de Vocaux jamais touchés).
// Jamais celui d'une version plus récente : l'ancien service worker tourne encore quelques secondes après une mise à jour.
const verNum = v => /^\d+(\.\d+)*$/.test(v) ? v.split(".").map(Number) : null;
const isOlder = v => {   // v plus ancienne que VERSION ? (non numérotée, « dev »… : ancienne si VERSION est numérotée)
  const a = verNum(v), b = verNum(VERSION);
  if (!b) return true; if (!a) return true;
  for (let i = 0; i < Math.max(a.length, b.length); i++) { const d = (a[i] || 0) - (b[i] || 0); if (d) return d < 0; }
  return false;
};
const cleanOld = () => caches.keys()
  .then(keys => Promise.all(keys.filter(k => (k.startsWith(PREFIX) && k !== CACHE && isOlder(k.slice(PREFIX.length)))
                                          || (k.startsWith("orq-img-") && k !== IMG_CACHE))
                                .map(k => caches.delete(k))));

self.addEventListener("activate", e => {
  e.waitUntil(cleanOld().then(() => self.clients.claim()));
});

// caches.open() recrée un cache effacé : une fois remplacé par une version plus récente (qui a supprimé
// notre cache), ce service worker, encore actif quelques secondes, ne doit pas le faire renaître.
// Il répond alors depuis le réseau, sans rien garder.
const NOCACHE = { match: () => Promise.resolve(undefined), put: () => Promise.resolve() };
const shell = () => caches.has(CACHE).then(async h => {
  if (h) return caches.open(CACHE);
  const newer = (await caches.keys()).some(k => k.startsWith(PREFIX) && k !== CACHE && !isOlder(k.slice(PREFIX.length)));
  return newer ? NOCACHE : caches.open(CACHE);   // pas de version plus récente : cache perdu autrement, on le recrée
});

/* Réponse « propre » : une réponse suivie de redirection ne peut pas servir une navigation telle quelle */
const clean = res => res.redirected ? new Response(res.body, { status: res.status, statusText: res.statusText, headers: res.headers }) : res;

function networkFirst(req) {
  return shell().then(c => {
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
  return shell().then(async c => {
    const cached = await c.match(req);
    const net = fetch(req).then(res => { if (res.ok) c.put(req, res.clone()).catch(() => {}); return res; }).catch(() => cached);
    return cached || net;
  });
}

/* ---- Affiches TMDB ----
   Les <img> les demandent sans CORS : une réponse « opaque » compterait ~7 Mo chacune dans le quota de Chrome
   (risque de saturer le stockage et de perdre le catalogue IndexedDB). On redemande donc l'image en CORS
   (image.tmdb.org répond Access-Control-Allow-Origin: *) et on ne garde que les réponses lisibles.
   Si la copie du cache HTTP du navigateur date d'avant (sans en-tête CORS, gardée 1 an) la demande CORS échoue :
   on sert alors l'image sans CORS (affichage immédiat, rien en cache) et on la recharge en CORS en arrière-plan. */
const imgKey = url => url.split(/[?#]/)[0];
const sizeNum = s => s === "original" ? 1e4 : +(s.match(/\d+/) || [0])[0];
let trimming = null, retrim = false;

function trimImgs() {   // plafond : on supprime les plus anciennes (keys() suit l'ordre d'ajout)
  if (trimming) { retrim = true; return trimming; }   // ajouts pendant le tri : on repasse ensuite
  return trimming = (async () => {
    do {
      retrim = false;
      const c = await caches.open(IMG_CACHE), keys = await c.keys();
      let max = IMG_MAX;
      try {   // stockage presque plein (catalogue, autre app…) : on fait de la place en priorité dans les affiches
        const q = await navigator.storage.estimate();
        // plancher fixe : si la place est prise par autre chose, on ne vide pas tout à force de diviser par deux
        if (q.quota && q.usage > q.quota * 0.8) max = IMG_MAX >> 2;
      } catch (e) {}
      if (keys.length > max) await Promise.all(keys.slice(0, keys.length - max).map(k => c.delete(k)));
    } while (retrim);
  })().catch(() => {}).then(() => { trimming = null; });
}

async function storeImg(key, res) {   // jamais d'erreur : le cache n'est qu'un bonus
  if (!res || !res.ok || res.type === "opaque" || res.status !== 200) return;
  try { const c = await caches.open(IMG_CACHE); await c.put(key, res); }
  catch (e) {   // quota dépassé : on vide la moitié la plus ancienne
    try { const c = await caches.open(IMG_CACHE), keys = await c.keys(); await Promise.all(keys.slice(0, Math.ceil(keys.length / 2)).map(k => c.delete(k))); } catch (e2) {}
    return;
  }
  await trimImgs();
}

async function otherSize(key) {   // même fichier, autre /wNNN/ : la plus petite taille au-dessus, sinon la plus grande en dessous
  const m = key.match(TMDB_IMG); if (!m) return;
  const want = sizeNum(m[1]), c = await caches.open(IMG_CACHE);
  const alts = (await c.keys()).map(r => r.url.match(TMDB_IMG)).filter(a => a && a[2] === m[2] && a[1] !== m[1]);
  if (!alts.length) return;
  alts.sort((a, b) => { const x = sizeNum(a[1]), y = sizeNum(b[1]); return (x >= want) !== (y >= want) ? (x >= want ? -1 : 1) : x >= want ? x - y : y - x; });
  return c.match(alts[0][0]);
}

// Délai maximal d'une affiche : une connexion bloquée garderait sinon ce service worker occupé
// et empêcherait la version suivante de s'activer (elle attend la fin des requêtes en cours).
const IMG_TIMEOUT = 12000;
const fetchT = (r, opts) => { const ac = new AbortController(), t = setTimeout(() => ac.abort(), IMG_TIMEOUT);
  return fetch(r, Object.assign({ signal: ac.signal }, opts)).finally(() => clearTimeout(t)); };
const capped = p => Promise.race([p, new Promise(r => setTimeout(r, 2 * IMG_TIMEOUT))]);   // travail d'arrière-plan borné

let corsKO = 0;   // le serveur d'images a refusé le CORS : on n'insiste pas pendant 10 min (une seule requête par image)

async function serveImg(req, keep) {   // keep(promesse) : travail d'arrière-plan à laisser finir (waitUntil)
  const key = imgKey(req.url), upgrade = req.mode === "no-cors";
  let bg;
  try {
    try { const hit = await (await caches.open(IMG_CACHE)).match(key); if (hit) return hit; } catch (e) {}
    if (!upgrade || Date.now() - corsKO > 6e5) try {
      const res = await fetchT(upgrade ? new Request(key, { mode: "cors", credentials: "omit" }) : req);
      if (res.ok) bg = storeImg(key, res.clone());
      return res;
    } catch (e) {}
    if (upgrade) try {   // CORS refusé (ancienne copie du cache HTTP) ou hors ligne : demande d'origine
      const res = await fetchT(req);
      if (Date.now() - corsKO > 6e5)   // en ligne : on remplace la copie sans CORS du cache HTTP, puis on la garde
        bg = fetchT(new Request(key, { mode: "cors", credentials: "omit", cache: "reload" })).then(r => storeImg(key, r)).catch(() => { corsKO = Date.now(); });
      return res;
    } catch (e) {}
    try { const alt = await otherSize(key); if (alt) return alt; } catch (e) {}   // hors ligne : autre taille déjà vue
    return Response.error();   // l'app affiche son repli (dégradé + initiales)
  } finally { keep(bg && capped(bg)); }
}

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  if (TMDB_IMG.test(req.url)) {   // affiches : cache dédié
    let keep; e.waitUntil(new Promise(r => { keep = r; }));
    e.respondWith(serveImg(req, keep));
    return;
  }
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;                       // TMDB / OMDb : réseau direct
  const scope = new URL(self.registration.scope);
  if (url.pathname.startsWith(scope.pathname + "vocal/")) return;   // l'app Vocaux a son propre service worker
  e.respondWith(req.mode === "navigate" || FRESH.test(url.pathname) ? networkFirst(req) : cacheFirst(req));
});
