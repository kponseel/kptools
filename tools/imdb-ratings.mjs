#!/usr/bin/env node
/* BingeBuddy : fichier de notes IMDb (ratings.json), régénéré chaque mois par GitHub (.github/workflows/imdb-ratings.yml).

   1. Liste, via TMDB, les titres des 8 plateformes de l'app (France, abonnement, 1970 → aujourd'hui, résumé français présent).
   2. Trouve l'identifiant IMDb de chaque titre (une seule fois : la correspondance est gardée dans data/imdb-ids.json,
      seuls les nouveaux titres sont demandés à TMDB).
   3. Lit les notes dans le fichier officiel d'IMDb (title.ratings.tsv.gz, gratuit, usage personnel et non commercial)
      et écrit ratings.json : { v, date, r: { "m<id TMDB>" | "s<id TMDB>": [note × 10, votes] } }.

   Usage : node tools/imdb-ratings.mjs [--plats netflix,prime] [--max N]   (--max : nombre de titres, pour un essai)
   Clé TMDB : variable TMDB_KEY, sinon la clé publique incluse dans index.html. */
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import readline from 'node:readline';
import { Readable } from 'node:stream';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const IDS_FILE = path.join(ROOT, 'data', 'imdb-ids.json');
const OUT_FILE = path.join(ROOT, 'ratings.json');
const IMDB_URL = 'https://datasets.imdbws.com/title.ratings.tsv.gz';

const PLATS = {   // mêmes regroupements d'ids que l'app
  netflix: '8|1796', prime: '9|119|2100', disney: '337', hbo: '1899|1825', canal: '381',
  paramount: '531|2303|582|1853', apple: '350|2243', ocs: '685',
};

const arg = (name) => { const i = process.argv.indexOf('--' + name); return i > 0 ? process.argv[i + 1] : null; };
const ONLY = arg('plats') ? arg('plats').split(',') : Object.keys(PLATS);
const MAX = arg('max') ? +arg('max') : Infinity;
for (const p of ONLY) if (!PLATS[p]) { console.error(`plateforme inconnue : ${p}`); process.exit(2); }

function tmdbKey() {
  if (process.env.TMDB_KEY) return process.env.TMDB_KEY;
  const m = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8').match(/DEFAULT_TMDB\s*=\s*"([^"]+)"/);
  if (!m) throw new Error('clé TMDB introuvable (TMDB_KEY ou DEFAULT_TMDB dans index.html)');
  return m[1];
}
const KEY = tmdbKey();

/* ---- TMDB : requêtes en parallèle limité, attente sur 429 ---- */
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let calls = 0;
async function tmdb(p) {
  const url = `https://api.themoviedb.org/3${p}${p.includes('?') ? '&' : '?'}api_key=${encodeURIComponent(KEY)}`;
  for (let t = 0; t < 6; t++) {
    let r;
    try { r = await fetch(url, { signal: AbortSignal.timeout(20000) }); } catch (e) { await sleep(1000 * (t + 1)); continue; }
    calls++;
    if (r.status === 429) { await sleep(1000 * (+r.headers.get('retry-after') || 2) * (t + 1)); continue; }
    if (r.status === 404) return null;
    if (!r.ok) { await sleep(800 * (t + 1)); continue; }
    return r.json();
  }
  throw new Error(`TMDB injoignable : ${p.split('?')[0]}`);
}
async function pool(items, n, fn) {
  const out = new Array(items.length); let i = 0;
  await Promise.all(Array.from({ length: Math.min(n, items.length) }, async () => {
    while (i < items.length) { const k = i++; out[k] = await fn(items[k], k); }
  }));
  return out;
}

/* ---- 1. les titres : une requête discover par plateforme, type et tranche de dates (< 500 pages chacune) ---- */
const Y = new Date().getFullYear();
function slices() {   // décennies, puis années une par une depuis 2010 (les tranches les plus fournies)
  const s = [[1970, 1979], [1980, 1989], [1990, 1999], [2000, 2009]];
  for (let y = 2010; y <= Y; y++) s.push([y, y]);
  return s;
}
async function listTitles() {
  const seen = new Map();   // "m123" -> true
  const jobs = [];
  for (const p of ONLY) for (const kind of ['movie', 'tv']) for (const [a, b] of slices()) jobs.push({ p, kind, a, b });
  const q = (j, page) => {
    const df = j.kind === 'movie' ? 'primary_release_date' : 'first_air_date';
    return `/discover/${j.kind}?language=fr-FR&watch_region=FR&with_watch_providers=${encodeURIComponent(PLATS[j.p])}` +
      `&with_watch_monetization_types=flatrate&${df}.gte=${j.a}-01-01&${df}.lte=${j.b}-12-31&sort_by=popularity.desc&page=${page}`;
  };
  const add = (j, res) => { for (const x of (res && res.results) || []) if (x.overview && x.overview.trim()) seen.set((j.kind === 'movie' ? 'm' : 's') + x.id, true); };
  await pool(jobs, 4, async (j) => {
    const first = await tmdb(q(j, 1)); add(j, first);
    const pages = Math.min((first && first.total_pages) || 1, 500);
    if (first && first.total_pages > 500) console.warn(`  ⚠ ${j.p} ${j.kind} ${j.a}-${j.b} : ${first.total_pages} pages (plafond 500)`);
    await pool(Array.from({ length: pages - 1 }, (_, i) => i + 2), 6, async (pg) => add(j, await tmdb(q(j, pg))));
  });
  return [...seen.keys()];
}

/* ---- 2. identifiants IMDb, gardés pour toujours ---- */
function loadIds() { try { return JSON.parse(fs.readFileSync(IDS_FILE, 'utf8')); } catch { return {}; } }
async function resolveIds(keys, ids) {
  const todo = keys.filter((k) => !(k in ids)).slice(0, MAX);
  console.log(`identifiants IMDb : ${keys.length - todo.length} déjà connus, ${todo.length} à demander`);
  let done = 0;
  await pool(todo, 10, async (k) => {
    const r = await tmdb(`/${k[0] === 'm' ? 'movie' : 'tv'}/${k.slice(1)}/external_ids`);
    ids[k] = (r && /^tt\d+$/.test(r.imdb_id || '')) ? r.imdb_id : null;   // null : pas d'IMDb (on ne redemande pas)
    if (++done % 2000 === 0) console.log(`  … ${done}/${todo.length}`);
  });
  return ids;
}

/* ---- 3. notes IMDb (fichier officiel, lu en flux) ---- */
async function imdbRatings(want) {
  const r = await fetch(IMDB_URL);
  if (!r.ok) throw new Error(`IMDb : ${r.status}`);
  const rl = readline.createInterface({ input: Readable.fromWeb(r.body).pipe(zlib.createGunzip()), crlfDelay: Infinity });
  const out = new Map(); let first = true;
  for await (const line of rl) {
    if (first) { first = false; continue; }
    const t = line.indexOf('\t'); const id = line.slice(0, t);
    if (!want.has(id)) continue;
    const [, avg, votes] = line.split('\t');
    out.set(id, [Math.round(parseFloat(avg) * 10), parseInt(votes, 10)]);
  }
  return out;
}

const t0 = Date.now();
console.log(`plateformes : ${ONLY.join(', ')}`);
let keys = await listTitles();
console.log(`titres avec résumé français : ${keys.length} (${calls} requêtes TMDB)`);
if (MAX < Infinity) keys = keys.slice(0, MAX);
const ids = await resolveIds(keys, loadIds());
fs.mkdirSync(path.dirname(IDS_FILE), { recursive: true });
fs.writeFileSync(IDS_FILE, JSON.stringify(Object.fromEntries(Object.entries(ids).sort())) + '\n');

const want = new Set(keys.map((k) => ids[k]).filter(Boolean));
const notes = await imdbRatings(want);
const r = {};
for (const k of keys.sort()) { const tt = ids[k]; if (tt && notes.has(tt)) r[k] = notes.get(tt); }
const nk = Object.keys(r).length;
// garde-fou : un fichier IMDb ou une réponse TMDB anormale ne doit pas vider les notes publiées
if (MAX === Infinity && ONLY.length === Object.keys(PLATS).length) {
  try {
    const prev = JSON.parse(fs.readFileSync(OUT_FILE, 'utf8'));
    const pn = Object.keys(prev.r || {}).length;
    if (pn > 1000 && nk < pn * 0.8) { console.error(`✘ ${nk} notes contre ${pn} avant : fichier non remplacé`); process.exit(1); }
  } catch { /* pas encore de fichier */ }
}
fs.writeFileSync(OUT_FILE, JSON.stringify({ v: 1, date: new Date().toISOString().slice(0, 10), r }) + '\n');
console.log(`ratings.json : ${nk} notes sur ${keys.length} titres (${want.size} avec un identifiant IMDb), ` +
  `${(fs.statSync(OUT_FILE).size / 1024).toFixed(0)} Ko, ${calls} requêtes TMDB, ${((Date.now() - t0) / 1000).toFixed(0)} s`);
