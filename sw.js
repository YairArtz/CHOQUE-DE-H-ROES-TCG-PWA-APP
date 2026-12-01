// NEXOTLÁN v467 · base SW v447 conservada; comentarios de cabecera normalizados.
try { importScripts('./config.js'); } catch (e) {}   // direcciones de los servidores (config.js)
const CACHE_NAME    = 'chh-tcg-v470';
const CACHE_DYNAMIC = 'chh-paginas-v1';    // estable: páginas/JSON/JS visitados (NO subir; lo precargado se renueva solo)
const CACHE_IMG     = 'chh-img-v1';      // estable: imágenes, fuentes y PDFs. Subir SOLO si reemplazas imágenes con el mismo nombre
const CACHE_AUDIO   = 'chh-audio-v1';    // estable: pistas de bgm.js. Subir SOLO si reemplazas un .mp3 con el mismo nombre
const CACHE_MUSICA  = 'chh-musica-v1';   // pistas guardadas por musica.html y medios.js (no se borra al actualizar)
const CACHE_CARTAS  = 'chh-cartas-v1';   // imágenes de cartas (permanente, compartida con simulacion.html)
const CACHE_MEDIOS  = 'chh-medios-v1';   // sonidos, micas, playmats y arte del Arcade (permanente, medios.js)
const KEEP_CACHES   = [CACHE_NAME, CACHE_DYNAMIC, CACHE_IMG, CACHE_AUDIO, CACHE_MUSICA, CACHE_CARTAS, CACHE_MEDIOS];
const CARTAS_MAX    = 2500;
const CARTAS_REVISAR = 7 * 24 * 3600 * 1000;   // las cartas se revisan con la red cada 7 días
const NET_TIMEOUT   = 2500;   // ms para datos .json antes de servir copia
const REVALIDATE_EVERY = 120000;  // ms mínimos entre revalidaciones de un mismo archivo
const DYNAMIC_MAX   = 400;    // máx. entradas en caché dinámica (html/json/js)
const IMG_MAX       = 800;    // máx. entradas en caché de imágenes (480+ cartas + sobres + banners)
const CATALOG_JSON = /(cartas\.json|cartas_simulacion\.json|comics_config\.json|intro_config\.json)$/i;
const CACHE_CORE = [
'./', './boot.html', './index.html', './actualizar.js', './revelacion.js', './assets/simulacion/corazon.png', './calculadora.html',
'./perfil.html', './calendario.html', './constructor.html',
'./torneo-director.html', './noticias.html', './tienda.html', './tienda-fisica.html',
'./ajustes.html', './intro.html', './intro_config.json', './testers.txt', './cartas_tester.json', './cartas-limitadas.json',
'./manifest.json', './icon-192.png', './icon-512.png',
'./logo-hd.png', './footer-logo.png',
'./iconos.js', './assets/iconos/iconos.txt', './cdh-logo.js', './assets/logo/rock.webp', './assets/logo/rock_empty.webp', './assets/logo/elec.webp', './assets/logo/w_choque.webp',
'./assets/logo/w_de.webp', './assets/logo/w_heroes.webp', './assets/logo/badge.webp', './assets/logo/plate.webp', './assets/logo/boot.mp3',
'./temas-ui.js', './assets/logo/nav-logo.png', './nexotlan-logo.js', './escena-portada.js', './assets/logo/nx0.webp', './assets/logo/nx1.webp', './assets/logo/nx2.webp', './assets/logo/nx3.webp',
'./assets/logo/nx4.webp', './assets/logo/nx5.webp', './assets/logo/nx6.webp', './assets/logo/nx7.webp',
'./ranking.html', './coleccion.html', './settings.js', './nexo-ui.js', './config.js', './pantalla.js', './nucleo.js', './compras.js', './hub.js', './misiones.html', './bgm.js', './manual.js',
'./noticias.json', './comics.html', './lector.html', './comics_config.json'
];
const CACHE_WARM = [
'./galeria.html', './academia.html', './reglamento.html', './tutorial.html', './tutorial-reglas.html',
'./mapa-tiendas.html', './registro-jugadores.html', './registro-tiendas.html',
'./publicar-torneo.html', './videos.html', './musica.html', './mercado/mercado.html',
'./musica_config.json', './videos.json', './cartas-limitadas.json', './mercado/precios.json',
'./hero_pesos/hp_coin.png', './hero_pesos/banner_sobres.jpg',
'./hero_pesos/sobres/sobre_difunto.jpg', './hero_pesos/sobres/sobre_dimensional.png',
'./hero_pesos/sobres/sobre_mx26.jpg', './hero_pesos/sobres/sobre_nexo.png',
'./hero_pesos/sobres/sobre_omniversal.png',
'./online.html', './online.js', './nube.js'
];
const CACHE_SIM = [
'./social-ciudadela.js?v=447r12',
'./social-nexotlan.js?v=470r20b',
'./social/index-r20b.html?v=470r20b',
'./social/loader-r20b.js?v=470r20b',
'./social/academia/servicio-r19.js?v=466r19b',
'./social/academia/academia-r19.js?v=466r19b',
'./social/academia/academia-r19.css?v=466r19b',
'./social/academia/preguntas-r19.json?v=466r19b',
'./social/academia/cards/poster_1.jpg?v=466r19b',
'./social/academia/cards/poster_2.jpg?v=466r19b',
'./social/academia/cards/poster_3.jpg?v=466r19b',
'./social/academia/cards/poster_4.jpg?v=466r19b',
'./social/academia/cards/poster_5.jpg?v=466r19b',
'./social/academia/cards/poster_6.jpg?v=466r19b',
'./social/bridge.js?v=445r10',
'./social/ciudadela_visual.txt',
'./social/ciudadela_npc.txt',
'./social/ui/placa.png',
'./social/firebase-beta.json',
'./simulacion.html',
'./arcade.html',
'./nexotlan.html',
'./carga.js',
'./assets/tips.txt',
'./assets/nexotlan/mapa.txt',
'./assets/nexotlan/testers.txt',
'./assets/nexotlan/demo.txt',
'./assets/nexotlan/comerciante.txt',
'./assets/arcade/rivales.txt',
'./assets/arcade/rivales2.txt',
'./assets/arcade/rivales3.txt',
'./assets/arcade/rivales4.txt',
'./assets/arcade/rivales5.txt',
'./cosmeticos.js',
'./medios.js',
'./gamepad.js',
'./data/cosmeticos.json',
'./data/cartas_simulacion.json',
'./cartas.json',
'./assets/simulacion/reverso.jpg',
'./assets/simulacion/logo.png'
];   // v427 · la carpeta img/ ya no existe: reverso y logo viven en assets/simulacion/
const CDN_LIBS = [
'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js',
'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js',
'https://cdn.jsdelivr.net/npm/page-flip@2.0.7/dist/js/page-flip.browser.js',
'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js',
'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css'
];
const CDN_HOSTS = /^(cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net|unpkg\.com)$/;
const NO_CACHE_ORIGINS = ['script.google.com', 'script.googleusercontent.com', 'docs.google.com'];
async function avisar(m) { try { (await self.clients.matchAll({ includeUncontrolled: true, type: 'window' })).forEach(c => c.postMessage(Object.assign({ type: 'SW_PROG' }, m))); } catch (e) {} }
self.addEventListener('install', event => {
const lista = [...CACHE_CORE, ...CACHE_SIM]; let hechos = 0;
event.waitUntil(
caches.open(CACHE_NAME).then(cache =>
Promise.allSettled(lista.map(url =>
fetchTimeout(new Request(url, { cache: 'no-cache' }), 30000)
.then(async r => { if (r.ok && (!nxAcademiaJpeg(url) || await nxJpegValido(r))) return cache.put(url, r); })
.finally(() => { hechos++; if (hechos % 4 === 0 || hechos === lista.length) avisar({ fase: 'instalar', n: hechos, t: lista.length }); })
)).then(async () => {
try {
// A 200 response may still contain an older GitHub Pages deployment.
} catch (e) {}
const core=await caches.open(CACHE_NAME);
// v468 · el Distrito (beta solo para testers) NUNCA bloquea la instalación de la app: si alguno de sus archivos
//        no llegó completo, solo se quita ese archivo de la caché y se pide de nuevo al entrar al Distrito.
for (const u of NX_DISTRICT_CORE) {
 try { const key=new URL(u,self.location).href,r=await core.match(key);
  if (!r||!r.ok) await core.delete(key); } catch (e) {}
}
// Keep offline copies when a refresh did not succeed. Do not invalidate anything before validation.
try {
 const dyn=await caches.open(CACHE_DYNAMIC);
 for (const u of [...CACHE_CORE,...CACHE_SIM]) {
  const key=new URL(u,self.location).href;
  if (await core.match(key)) await dyn.delete(key,{ignoreSearch:true});
 }
} catch(e) {}
await self.skipWaiting();
})
)
);
});
self.addEventListener('activate', event => {
event.waitUntil((async () => {
try { if (self.registration.navigationPreload) await self.registration.navigationPreload.enable(); } catch (e) {}
const keys = await caches.keys();
try { await Promise.race([new Promise(r => setTimeout(r, 8000)), (async () => {
const dyn = await caches.open(CACHE_DYNAMIC);
const pre = new Set([...CACHE_CORE, ...CACHE_SIM].map(u => new URL(u, self.location).href));
for (const k of keys.filter(k => /^chh-dynamic-/.test(k))) {
const old = await caches.open(k);
for (const rq of await old.keys()) {
if (pre.has(rq.url.split('?')[0]) || !/\.(html|js|json)$|\/$/.test(rq.url.split('?')[0])) continue;
if (await dyn.match(rq)) continue;
const r = await old.match(rq); if (r) await dyn.put(rq, r);
}
}
})()]); } catch (e) {}
// Migrate non-district offline shell entries before retiring old CHH core caches.
const core=await caches.open(CACHE_NAME);
for (const k of keys.filter(k=>/^chh-tcg-v\d+$/.test(k)&&k!==CACHE_NAME)) {
 const previous=await caches.open(k);
 for (const rq of await previous.keys()) {
  if (/\/social-nexotlan\.js$/i.test(new URL(rq.url).pathname)) continue;
  if (await core.match(rq,{ignoreSearch:true})) continue;
  const r=await previous.match(rq);if(r&&r.ok){try{await core.put(rq,r)}catch(e){}}
 }
}
await Promise.all(keys.filter(k => !KEEP_CACHES.includes(k) && /^(chh-tcg-v\d+|chh-dynamic-.*)$/.test(k)).map(k => caches.delete(k)));
try {
const dyn = await caches.open(CACHE_DYNAMIC);
const rqs = (await dyn.keys()).filter(rq => new URL(rq.url).origin === self.location.origin && !nxDistrictPath(new URL(rq.url).pathname) && /\.(html|js|json|txt|pck|glb)$|\/$/.test(new URL(rq.url).pathname));   // v285b · también el .pck de los tramos y los modelos .glb
let i = 0, hechos = 0;
const uno = async () => { while (i < rqs.length) { const rq = rqs[i++];
try { const r = await fetchTimeout(new Request(rq.url, { cache: 'no-cache' }), 12000); if (r && r.ok) await dyn.put(rq, r); } catch (e) {}
hechos++; if (hechos % 3 === 0 || hechos === rqs.length) avisar({ fase: 'renovar', n: hechos, t: rqs.length }); } };
await Promise.race([Promise.all([uno(), uno(), uno(), uno(), uno(), uno()]), new Promise(r => setTimeout(r, 20000))]);
i = rqs.length;
} catch (e) {}
// v468 · borra de la caché las versiones viejas del Distrito (cada motor .pck pesa ~23 MB en el teléfono)
try {
 const vivos=new Set([...CACHE_SIM,...NX_DISTRICT_CORE].map(u=>new URL(u,self.location).pathname));
 const tag=(NX_DISTRICT_CORE.join(' ').match(/loader-(r[0-9]+[a-z0-9]*)\.js/i)||[])[1]||'';      // versión vigente (sale sola de la lista de arriba)
 for (const nombre of [CACHE_NAME, CACHE_DYNAMIC]) { const c=await caches.open(nombre);
  for (const rq of await c.keys()) { const pa=new URL(rq.url).pathname;
   if (/\/social\/(?:index|loader|recursos)(?:-r[0-9]+[a-z0-9]*)?\.(?:pck|html|js)$/i.test(pa) && !vivos.has(pa) && !(tag && pa.toLowerCase().includes('-'+tag.toLowerCase()+'.'))) await c.delete(rq); } }
} catch (e) {}
await self.clients.claim();
})());
});
self.addEventListener('message', event => {
if (!event.data) return;
if (event.data.type === 'SKIP_WAITING') self.skipWaiting();
if (event.data.type === 'GET_VERSION' && event.ports && event.ports[0]) event.ports[0].postMessage({ v: CACHE_NAME, estado: self.registration.active === self ? 'activo' : 'nuevo' });
if (event.data.type === 'CHECK_UPDATES') checkUpdates();
});
self.addEventListener('fetch', event => {
const req = event.request;
if (req.method !== 'GET') return;
if (!_warmStarted) { _warmStarted = true; event.waitUntil(warmPages()); }
const url = new URL(req.url);
if (NO_CACHE_ORIGINS.some(o => url.hostname.includes(o))) return;
if (url.hostname.includes('fonts.gstatic.com')) { event.respondWith(cacheFirst(req)); return; }
if (url.hostname.includes('fonts.googleapis.com')) { event.respondWith(staleWhileRevalidate(req)); return; }
if (CDN_HOSTS.test(url.hostname) && /@\d|\/\d+\.\d+(\.\d+)?\//.test(url.pathname)) { event.respondWith(cacheFirst(req)); return; }
if (url.origin !== self.location.origin) return;
const path = url.pathname;
if (/\/sw\.js$/.test(path)) return;
if (/\/social-nexotlan\.js$/i.test(path)) {
 event.respondWith(nxDistrictExact(event,new URL(NX_DISTRICT_CORE[0],self.location).href));return;
}
if (/\/social\/academia\/(?:servicio-r19\.js|academia-r19\.(?:js|css)|preguntas-r19\.json)$/i.test(path)) {
 event.respondWith(nxDistrictExact(event,req.url));return;
}
if (/\/social\/academia\/cards\/poster_[1-6]\.jpg$/i.test(path)) {
 event.respondWith(nxDistrictExact(event,req.url));return;
}
if (/\/social\/(?:index-r[0-9]+[a-z0-9]*\.(?:html|pck)|loader-r[0-9]+[a-z0-9]*\.js|recursos-r[0-9]+[a-z0-9]*\.pck)$/i.test(path)) {      // v470 · + paquete de recursos (fijo por versión, sin revalidar)
 event.respondWith(nxDistrictExact(event,req.url));return;
}
if (/\.(mp3|m4a|ogg|wav)$/i.test(path)) {
event.respondWith(audioResponse(event, req));
return;
}
if (req.headers.has('range')) return;
if (url.searchParams.has('_t')) {
event.respondWith(networkOnlyTimeout(req));
return;
}
if (/\/cartas(_\d+)?\/[^/]+\.(jpe?g|png|webp|gif)$/i.test(path)) {
event.respondWith(cartaCacheFirst(req, url));
return;
}
if (/\/assets\/.+\.(jpe?g|png|webp|gif)$/i.test(path)) {
event.respondWith(medioPrimero(req, url));
return;
}
if (/\/social\/index\.pck$/i.test(path) && url.searchParams.has('v')) {
event.respondWith((async () => {
const cache = await caches.open(CACHE_NAME);
const cached = await cache.match(req);
if (cached) return cached;
try { const r = await netFetch(req); if (r.ok) { try { await cache.put(req, r.clone()); } catch (e) {} } return r; }
catch (e) { return new Response('', { status: 503 }); }
})()); return;
}
if (/\/(?:tramo|social)\/[^/]+\.(wasm|pck|p\d)$/i.test(path)) { event.respondWith(cacheFirstRevalidate(req)); return; }
if (/\/assets\/.+\.glb$/i.test(path)) { event.respondWith(cacheFirstRevalidate(req)); return; }
if (/\.json$/i.test(path)) {
event.respondWith(CATALOG_JSON.test(path) ? cacheFirstRevalidate(req) : networkFirstTimeout(req, 'json', NET_TIMEOUT));
} else if (req.mode === 'navigate') {
event.respondWith(pagina(event));
} else if (/\.html$/i.test(path) || path.endsWith('/')) {
event.respondWith(cacheFirstRevalidate(req, true));
} else if (/\.(js|css)$/i.test(path)) {
event.respondWith(cacheFirstRevalidate(req));
} else if (/\.(jpg|jpeg|png|gif|webp|svg|woff2?|ttf|pdf)$/i.test(path)) {
event.respondWith(cacheFirst(req));
} else {
event.respondWith(networkFirstTimeout(req, 'other', NET_TIMEOUT));
}
});
self.addEventListener('notificationclick', event => {
event.notification.close();
const url = event.notification.data?.url || './';
event.waitUntil(
clients.matchAll({ type:'window', includeUncontrolled:true }).then(list => {
for (const c of list) { if ('focus' in c) { c.focus(); c.postMessage({ type:'NAVIGATE', url }); return; } }
return clients.openWindow(url);
})
);
});
async function checkUpdates() {
if (Notification.permission !== 'granted') return;
try { await checkNoticias(); } catch(e) {}
try { await checkTorneos(); } catch(e) {}
}
async function checkNoticias() {
const res = await fetchTimeout('./noticias.json?_t=' + Date.now(), 8000);
if (!res.ok) return;
const noticias = await res.json();
const db    = await openDB();
const visto = await dbGet(db, 'last_noticia') || '';
const primera = noticias[0];
if (!primera || primera.titulo === visto) return;
await dbSet(db, 'last_noticia', primera.titulo);
await self.registration.showNotification('📰 Nueva noticia CHH', {
body:    primera.titulo + '\n' + primera.resumen,
icon:    './icon-192.png',
badge:   './icon-192.png',
tag:     'noticia',
data:    { url: './noticias.html' },
vibrate: [200, 100, 200]
});
}
async function checkTorneos() {
const API = (self.CHH_CONFIG || {}).torneos || 'https://script.google.com/macros/s/AKfycbxQwDgsNe-toSWetc2f-xkveQcywfGwOVQvsOEySgRc2z8YZG09mB20jUjrI9qO1yo9Uw/exec';
const res  = await fetchTimeout(API + '?_t=' + Date.now(), 15000);
if (!res.ok) return;
const data = await res.json();
const torneos = data.torneos || [];
if (!torneos.length) return;
const db       = await openDB();
const vistoStr = await dbGet(db, 'last_torneos') || '[]';
const vistos   = JSON.parse(vistoStr);
const nuevos   = torneos.filter(t => !vistos.includes(t.storeid + '_' + t.tourname));
if (!nuevos.length) return;
await dbSet(db, 'last_torneos', JSON.stringify(torneos.map(t => t.storeid + '_' + t.tourname)));
for (const t of nuevos.slice(0, 2)) {
const lugar = [t.ciudad, t.estado].filter(Boolean).join(', ');
await self.registration.showNotification('⚔️ Nuevo Torneo CHH', {
body:    t.tourname + (lugar ? ' · ' + lugar : '') + '\n📅 ' + (t.date||'') + (t.time ? '  ' + t.time : ''),
icon:    './icon-192.png',
badge:   './icon-192.png',
tag:     'torneo-' + t.tourname,
data:    { url: './calendario.html' },
vibrate: [200, 100, 200]
});
}
}
function openDB() {
return new Promise((res, rej) => {
const r = indexedDB.open('chh-sw-db', 1);
r.onupgradeneeded = e => e.target.result.createObjectStore('kv');
r.onsuccess = e => res(e.target.result);
r.onerror   = e => rej(e.target.error);
});
}
function dbGet(db, key) {
return new Promise((res, rej) => {
const r = db.transaction('kv','readonly').objectStore('kv').get(key);
r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
});
}
function dbSet(db, key, val) {
return new Promise((res, rej) => {
const r = db.transaction('kv','readwrite').objectStore('kv').put(val, key);
r.onsuccess = () => res(); r.onerror = () => rej(r.error);
});
}
function fetchTimeout(req, ms) {
const ctrl = new AbortController();
const t = setTimeout(() => ctrl.abort(), ms);
return fetch(req, { signal: ctrl.signal }).finally(() => clearTimeout(t));
}
function netFetch(req) {
if (req.mode === 'navigate') {
return fetch(req.url, { cache: 'no-cache', credentials: 'same-origin' })
.then(r => (r.redirected ? Response.redirect(r.url, 302) : r))
.catch(() => fetch(req));   // último intento: la petición original tal cual
}
return fetch(req, { cache: 'no-cache' }).catch(() => fetch(req));
}
function timeout(ms) {
return new Promise(res => setTimeout(() => res(null), ms));
}
async function matchAny(req, opts) {
const dyn = await caches.open(CACHE_DYNAMIC);
const d = await dyn.match(req, opts);
if (d) return d;
const core = await caches.open(CACHE_NAME);
const k = await core.match(req, opts);
if (k) return k;
try { return await (await caches.open(CACHE_MEDIOS)).match(req, opts); } catch (e) { return undefined; }
}
const _putCounts = {};
async function putLimited(cacheName, max, req, res) {
try {
const cache = await caches.open(cacheName);
await cache.put(req, res);
_putCounts[cacheName] = (_putCounts[cacheName] || 0) + 1;
if (_putCounts[cacheName] % 25 === 0) {
const keys = await cache.keys();
if (keys.length > max) {
await Promise.all(keys.slice(0, keys.length - max).map(k => cache.delete(k)));
}
}
} catch(e) { /* cuota llena u otro error: no rompe la respuesta */ }
}
function putDynamic(req, res) { return putLimited(CACHE_DYNAMIC, DYNAMIC_MAX, req, res); }
function fallbackFor(req, kind) {
const path = new URL(req.url).pathname;
if (kind === 'json' || /\.json$/i.test(path))
return new Response('{"status":"error","message":"sin_conexion"}', { status: 503, headers: { 'Content-Type': 'application/json' } });
if (/\.js$/i.test(path))
return new Response('/* sin conexión */', { status: 503, headers: { 'Content-Type': 'application/javascript' } });
if (/\.css$/i.test(path))
return new Response('', { status: 503, headers: { 'Content-Type': 'text/css' } });
return new Response('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
'<body style="background:#03050a;color:#e0eeff;font-family:sans-serif;text-align:center;padding:40px 20px">' +
'<h2>La red no respondió</h2><p>No se pudo cargar esta sección. Se reintentará sola al volver la conexión.</p>' +
'<p><button onclick="location.reload()" style="background:#f5a623;color:#03050a;border:0;border-radius:8px;padding:12px 22px;font-weight:700;font-size:15px">REINTENTAR</button></p>' +
'<p><a href="./index.html" style="color:#cc55ff">Volver al inicio</a></p>' +
'<script>addEventListener("online",function(){location.reload()})</script></body>',
{ status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } });
}
const _lastCheck = new Map();   // url → última revalidación (se reinicia si el SW duerme)
async function cacheFirstRevalidate(req, isPage) {
const cached = await matchAny(req, { ignoreSearch: true });
const key = req.url.split('?')[0];
if (cached && Date.now() - (_lastCheck.get(key) || 0) < REVALIDATE_EVERY) return cached;
_lastCheck.set(key, Date.now());
const netPromise = netFetch(req).then(r => {
if (r && r.status === 200 && r.type === 'basic') putDynamic(req, r.clone());
return r;
}).catch(() => { _lastCheck.delete(key); return null; });
if (cached) return cached;
const r = await Promise.race([netPromise, timeout(isPage ? 30000 : 12000)]);
if (r) return r;
return fallbackFor(req);
}
async function pagina(event) {
const req = event.request;
const key = req.url.split('?')[0].split('#')[0];
const pre = event.preloadResponse ? Promise.resolve(event.preloadResponse).catch(() => null) : Promise.resolve(null);
const cached = await matchAny(req, { ignoreSearch: true });
if (cached) {
if (Date.now() - (_lastCheck.get(key) || 0) >= REVALIDATE_EVERY) {
_lastCheck.set(key, Date.now());
event.waitUntil((async () => {
try {
const r = (await pre) || await netFetch(req);
if (r && r.status === 200 && r.type === 'basic' && !r.redirected) await putDynamic(req, r.clone());
} catch (e) { _lastCheck.delete(key); }
})());
} else {
event.waitUntil(pre);
}
return cached;
}
try {
const r = await pre;
if (r) {
if (r.status === 200 && r.type === 'basic' && !r.redirected) event.waitUntil(putDynamic(req, r.clone()));
return r;
}
} catch (e) {}
try {
const r = await fetch(req);
if (r && r.status === 200 && r.type === 'basic' && !r.redirected) event.waitUntil(putDynamic(req, r.clone()));
return r;
} catch (e) {
try { return await fetch(req.url, { credentials: 'same-origin' }); }
catch (e2) { return fallbackFor(req); }
}
}
let _warmStarted = false;
async function warmPages() {
const hayNueva = () => !!(self.registration.installing || self.registration.waiting);
for (let k = 0; k < 15 && !hayNueva(); k++) await timeout(1000);   // deja pasar primero lo que la página actual necesita (red móvil)
try {   // v271 · librerías del lector y del mapa (con CORS para que la copia sirva sin conexión)
const ci = await caches.open(CACHE_IMG);
for (const u of CDN_LIBS) { if (hayNueva()) return; if (await caches.match(u)) continue; const r = await fetchTimeout(new Request(u, { mode: 'cors' }), 30000); if (r && r.ok) await ci.put(u, r); }
} catch (e) {}
const cache = await caches.open(CACHE_DYNAMIC);   // estable: no se re-descarga en cada versión
for (const url of CACHE_WARM) {
if (hayNueva()) return;
try {
if (await matchAny(url, { ignoreSearch: true })) continue;
const r = await fetchTimeout(new Request(url, { cache: 'no-cache' }), 30000);
if (r && r.ok) await cache.put(url, r);
} catch(e) { /* se reintenta en la próxima activación del SW */ _warmStarted = false; }
}
}
async function networkFirstTimeout(req, kind, ms) {
const cached = await matchAny(req, { ignoreSearch: true });
const netPromise = netFetch(req).then(r => {
if (r && r.status === 200) putDynamic(req, r.clone());
return r;
}).catch(() => null);
if (cached) {
const r = await Promise.race([netPromise, timeout(ms)]);
return (r && r.ok) ? r : cached;
}
const r = await Promise.race([netPromise, timeout(12000)]);
if (r) return r;
return fallbackFor(req, kind === 'html' ? undefined : kind);   // nunca se sustituye por el index
}
let _cartasPut = 0;
async function cartaCacheFirst(req, url) {
const key = url.origin + url.pathname;
const cache = await caches.open(CACHE_CARTAS);
let c = await cache.match(key);
const desdeRed = () => fetch(key, { cache: 'no-cache' }).then(async r => {
if (r && r.ok) {
try {
await cache.put(key, r.clone());
if (++_cartasPut % 50 === 0) {
const keys = await cache.keys();
if (keys.length > CARTAS_MAX) await Promise.all(keys.slice(0, keys.length - CARTAS_MAX).map(k => cache.delete(k)));
}
} catch(e) {}
}
return r;
}).catch(() => null);
if (!c) {
const old = await matchAny(req, { ignoreSearch: true });
if (old) { try { await cache.put(key, old.clone()); } catch(e) {} c = old; }
}
if (c) {
const d = Date.parse(c.headers.get('date') || '');
if (!d || Date.now() - d > CARTAS_REVISAR) desdeRed();
return c;
}
const r = await desdeRed();
return r || new Response('', { status: 504 });
}
async function medioPrimero(req, url) {
try {
const c = await (await caches.open(CACHE_MEDIOS)).match(url.origin + url.pathname);
if (c) return c;
} catch (e) {}
return cacheFirst(req);
}
async function cacheFirst(req) {
const cached = await caches.match(req);
if (cached) return cached;
try {
const r = await fetchTimeout(req, 20000);   // v10.2 · red móvil atascada: no dejar la imagen colgada para siempre
if (r && (r.status === 200 || r.type === 'opaque')) putLimited(CACHE_IMG, IMG_MAX, req, r.clone());
return r;
} catch(e) {
return new Response('', { status: 504 });
}
}
async function networkOnlyTimeout(req) {
try { return await fetchTimeout(req, 10000); }
catch { return new Response('{}', { status: 504, headers: { 'Content-Type': 'application/json' } }); }
}
async function staleWhileRevalidate(req) {
const c = await caches.match(req);
const fp = fetch(req).then(r => {
if (r && (r.status === 200 || r.type === 'opaque')) putLimited(CACHE_IMG, IMG_MAX, req, r.clone());
return r;
}).catch(() => null);
if (c) return c;
const r = await fp;
return r || new Response('', { status: 504 });
}
const _audioPending = new Map();   // url → Promise<{buf,type}|null> (evita descargas dobles)
const _audioMem     = new Map();   // url → {buf,type}  (máx. 2 pistas en memoria)
function memPut(key, entry) {
_audioMem.delete(key);
_audioMem.set(key, entry);
while (_audioMem.size > 2) _audioMem.delete(_audioMem.keys().next().value);
}
async function getAudioEntry(key) {
if (_audioMem.has(key)) return _audioMem.get(key);
const cached = await caches.match(key, { ignoreSearch: true, ignoreVary: true });
if (cached && cached.status === 200) {
const entry = { buf: await cached.arrayBuffer(), type: cached.headers.get('Content-Type') || 'audio/mpeg' };
memPut(key, entry);
return entry;
}
if (!_audioPending.has(key)) {
_audioPending.set(key, downloadAudio(key).finally(() => _audioPending.delete(key)));
}
return _audioPending.get(key);
}
async function downloadAudio(key) {
try {
const r = await fetch(key);
if (!r || r.status !== 200) return null;
const type = r.headers.get('Content-Type') || 'audio/mpeg';
const buf  = await r.arrayBuffer();
if (!buf.byteLength) return null;
const entry = { buf, type };
memPut(key, entry);
try {
const c = await caches.open(CACHE_AUDIO);
await c.put(key, new Response(buf.slice(0), { status: 200, headers: {
'Content-Type': type, 'Content-Length': String(buf.byteLength)
}}));
} catch(e) { /* cuota: igual se sirve desde memoria */ }
return entry;
} catch(e) {
return null;
}
}
async function audioResponse(event, req) {
const key = req.url.split('#')[0].split('?')[0];
const range = req.headers.get('range');
try {
const entry = await getAudioEntry(key);
if (entry) return rangeResponse(entry.buf, entry.type, range);
} catch(e) {}
try { return await fetch(req); }
catch(e) { return new Response('', { status: 504 }); }
}
function rangeResponse(buf, type, range) {
const total = buf.byteLength;
if (!range) {
return new Response(buf, { status: 200, headers: {
'Content-Type': type, 'Content-Length': String(total), 'Accept-Ranges': 'bytes'
}});
}
const m = /bytes=(\d*)-(\d*)/.exec(range);
let start = 0, end = total - 1;
if (m) {
if (m[1] === '' && m[2] !== '') { start = Math.max(0, total - parseInt(m[2], 10)); }
else {
if (m[1] !== '') start = parseInt(m[1], 10);
if (m[2] !== '') end = Math.min(parseInt(m[2], 10), total - 1);
}
}
if (start >= total || start > end) {
return new Response('', { status: 416, headers: { 'Content-Range': 'bytes */' + total } });
}
return new Response(buf.slice(start, end + 1), { status: 206, headers: {
'Content-Type': type,
'Content-Length': String(end - start + 1),
'Content-Range': 'bytes ' + start + '-' + end + '/' + total,
'Accept-Ranges': 'bytes'
}});
}

// v467: versioned district files are immutable and never served from another version.
const NX_DISTRICT_CORE=[
'./social-nexotlan.js?v=470r20b',
'./social/index-r20b.html?v=470r20b',
'./social/loader-r20b.js?v=470r20b',
'./social/academia/servicio-r19.js?v=466r19b',
'./social/academia/academia-r19.js?v=466r19b',
'./social/academia/academia-r19.css?v=466r19b',
'./social/academia/preguntas-r19.json?v=466r19b'
];
function nxDistrictPath(path){return /\/social-nexotlan\.js$/i.test(path)||/\/social\//i.test(path)||/\/assets\/nexotlan\/(?:personajes|sonidos)\/heroes_distrito\//i.test(path)}
// Binary decoration is optional; never test it for a textual release marker.
function nxAcademiaJpeg(url){return /\/social\/academia\/cards\/poster_[1-6]\.jpg$/i.test(new URL(url,self.location).pathname)}
async function nxJpegValido(r){try{const a=new Uint8Array(await r.clone().arrayBuffer());return a.length>4&&a[0]===255&&a[1]===216&&a[2]===255&&a[a.length-2]===255&&a[a.length-1]===217}catch(e){return false}}
async function nxDistrictExact(event,key){
 const core=await caches.open(CACHE_NAME),dyn=await caches.open(CACHE_DYNAMIC);
 const cached=(await core.match(key))||(await dyn.match(key));
 if(cached&&cached.ok&&(!nxAcademiaJpeg(key)||await nxJpegValido(cached)))return cached;
 try{
  const r=await fetch(key,{cache:'no-cache',credentials:'same-origin'});
  if(r.ok&&r.status===200){
   if(nxAcademiaJpeg(key)&&!(await nxJpegValido(r)))return new Response('Miniatura no disponible',{status:503});
   try{event.waitUntil(dyn.put(key,r.clone()).catch(()=>{}))}catch(e){}
  }
  return r;
 }catch(e){return new Response('Recurso de Distrito no disponible en esta versión',{status:503})}
}
