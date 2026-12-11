// ================================================================
//  CHOQUE DE HÉROES TCG — Service Worker v10.1
//  v10.1: FIX "La red no respondió" al entrar a módulos con datos móviles.
//         · Navigation Preload: el navegador pide la página a la red AL MISMO TIEMPO que
//           arranca el Service Worker (en red móvil el arranque del SW + la petición desde
//           el SW tardaba demasiado). La página nunca se pide dos veces.
//         · Páginas sin copia: se piden igual que sin Service Worker (sin tiempos límite
//           artificiales). Solo si la red de verdad falla aparece "La red no respondió".
//         · La caché de páginas ya NO se borra al subir CACHE_NAME: los módulos que ya
//           visitaste abren al instante tras cada actualización (antes, cada versión nueva
//           obligaba a descargar de nuevo cada módulo con la red móvil).
//  v10.0: · Se RECUPERA la base v9.6 (los arreglos de datos móviles del 9 de octubre).
//           El 9 de octubre a las 17:45 se subió por error un sw.js v8.2 (del trabajo del
//           simulador) encima del v9.6 y desde entonces volvieron los fallos en red móvil:
//           páginas que regresaban al index, audio que no sonaba y re-descargas completas.
//         · Se conservan todas las novedades de la línea v8.3/v8.4: precache del Simulador y
//           Arcade (rivales1-5, cosmeticos.js, medios.js, gamepad.js), caché permanente de
//           cartas "chh-cartas-v1" y de medios "chh-medios-v1" (sonidos, micas, playmats y arte
//           del Arcade descargados por medios.js).
//         · Una página que no responde NUNCA se sustituye por el index: se espera a la red
//           y, si falla, aparece "La red no respondió" con REINTENTAR.
//  v9.6: imágenes de la Tienda (moneda HP, banner, sobres) en la precarga de segundo plano.
//  v9.5: · FIX "me regresa al index": una página sin copia que tardaba >12 s se
//          sustituía por index.html. Ahora se espera a la red (hasta 30 s) y, si
//          falla, se muestra un aviso con REINTENTAR que reintenta solo al volver la red.
//        · Todos los módulos del menú quedan guardados en el teléfono: tras activarse,
//          el SW los descarga en segundo plano, uno por uno, sin competir con lo que
//          estás viendo. Entrar a cualquier módulo ya no depende de la red.
//  v9.4: · Se quitan los topes de tiempo de imágenes (10 s) y audio (60 s): el
//          reloj corría desde que la petición entraba a la cola del navegador, así
//          que en datos móviles las imágenes y pistas formadas se cancelaban antes
//          de empezar a descargar (imágenes rotas, canciones que no cargaban).
//        · Revalidación en segundo plano limitada: cada HTML/JS/catálogo se revisa
//          con la red como máximo cada 2 min, no en cada navegación. Menos
//          peticiones compitiendo con imágenes y audio en red móvil.
//  v9.3: imágenes sin copia con tope de 10 s (no bloquean el 'load' de la página).
//  v9.2: FIX "Sin conexión" al entrar a módulos. Chrome lanza un TypeError con
//        fetch(peticionDeNavegacion, {cache:'no-cache'}) ("Request whose mode is
//        'navigate' and a non-empty RequestInit"). Ese error se tomaba como falta de
//        red: las páginas sin copia mostraban "Sin conexión" y las páginas con copia
//        nunca se actualizaban. Ahora las navegaciones se piden por URL (netFetch).
//  v9.1: · Audio: el SW descarga la pista COMPLETA con fetch() y la sirve desde
//          caché por rangos. Nunca se deja el audio al reproductor nativo: desde v8
//          (cuando el audio dejó de pasar por el SW) dejó de sonar en datos móviles.
//        · HTML: caché al instante + revalidación en segundo plano (como v8.0).
//          La versión nueva se ve en la siguiente navegación, sin esperar a la red.
//        · Precache con cache:'no-cache' (revalida con ETag): al subir CACHE_NAME
//          solo se descargan los archivos que cambiaron, no los ~4 MB completos.
//  v9:  · Audio: se sirve desde caché con soporte de Range (206). La primera vez
//         va directo a la red y se descarga completo en segundo plano; desde la
//         segunda reproducción carga al instante, también en datos móviles.
//       · Imágenes y PDFs: caché-primero SIN revalidar (antes cada imagen se volvía
//         a descargar en cada visita y saturaba la red móvil).
//       · Imágenes y audio viven en cachés estables que NO se borran al subir
//         CACHE_NAME (antes cada deploy obligaba a re-descargar todo).
//       · HTML: red-primero con timeout de 1.5 s (antes 3 s).
//       · Catálogos JSON pesados (cartas.json, etc.): caché al instante y
//         actualización en segundo plano.
//  v8.2: HTML red-primero, revalidaciones saltan la caché HTTP de GitHub Pages.
//  v8.1: precache de la Simulación v17.
//  v8:   shell cache-first + revalidación, JSON red-primero, fallbacks por tipo.
// ================================================================
try { importScripts('./config.js'); } catch (e) {}   // direcciones de los servidores (config.js)
//  v471: · Se recupera esta base documentada (v443). El Distrito Convergente (beta solo para testers) se integra
//           aparte, al final del archivo: sus archivos grandes NO se descargan para todos los jugadores y
//           ningún archivo del Distrito puede bloquear la instalación o la actualización de la app.
// ================================================================
const CACHE_NAME    = 'chh-tcg-v517';   // v517 · lanzamiento del Modo Aventura (compra nexotlan_aventura = versión completa)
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

// JSON de catálogo: cambian poco y pesan mucho → caché al instante + revalidación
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

// Resto de módulos del menú + sus datos: se guardan en segundo plano tras activar
// (no en install, para que la versión nueva se active rápido).
const CACHE_WARM = [
  './galeria.html', './academia.html', './reglamento.html', './tutorial.html', './tutorial-reglas.html',
  './mapa-tiendas.html', './registro-jugadores.html', './registro-tiendas.html',
  './publicar-torneo.html', './videos.html', './musica.html', './mercado/mercado.html',
  './musica_config.json', './videos.json', './cartas-limitadas.json', './mercado/precios.json',
  // Tienda: moneda, banner y sobres (agrega aquí cada sobre nuevo)
  './hero_pesos/hp_coin.png', './hero_pesos/banner_sobres.jpg',
  './hero_pesos/sobres/sobre_difunto.jpg', './hero_pesos/sobres/sobre_dimensional.png',
  './hero_pesos/sobres/sobre_mx26.jpg', './hero_pesos/sobres/sobre_nexo.png',
  './hero_pesos/sobres/sobre_omniversal.png',
  // Modo Online (copia del simulador + módulo de salas)
  './online.html', './online.js', './nube.js',
  // v509 · módulos del Arcade/actividades del Distrito: así abren aunque los datos móviles vayan lentos
  './social/compartido/actividades-r27.js', './social/compartido/marco-r22.js', './social/compartido/marco-r27.css', './social/arcades/arcade-r40.js'
];

const CACHE_SIM = [
  './simulacion.html',
  // v471 · el Modo Aventura carga estos dos scripts del Distrito (pequeños); el resto del Distrito se guarda solo al usarlo
  './social-ciudadela.js', './social-nexotlan.js',
  './arcade.html', './nexotlan.html', './carga.js', './assets/tips.txt', './assets/nexotlan/mapa.txt', './assets/nexotlan/testers.txt', './assets/nexotlan/demo.txt', './assets/nexotlan/comerciante.txt',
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

// v271 · Librerías externas de versión fija (lector de cómics, mapa de tiendas): se guardan para que funcionen sin internet
const CDN_LIBS = [
  'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js',
  'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js',
  'https://cdn.jsdelivr.net/npm/page-flip@2.0.7/dist/js/page-flip.browser.js',
  'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js',
  'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css'
];
const CDN_HOSTS = /^(cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net|unpkg\.com)$/;
const NO_CACHE_ORIGINS = ['script.google.com', 'script.googleusercontent.com', 'docs.google.com'];

// v242 · Avisa el avance a las pantallas abiertas (actualizar.js muestra la barra de progreso)
async function avisar(m) { try { (await self.clients.matchAll({ includeUncontrolled: true, type: 'window' })).forEach(c => c.postMessage(Object.assign({ type: 'SW_PROG' }, m))); } catch (e) {} }
self.addEventListener('install', event => {
  self.skipWaiting();
  const lista = [...CACHE_CORE, ...CACHE_SIM]; let hechos = 0;
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache =>
      Promise.allSettled(lista.map(url =>
        fetchTimeout(new Request(url, { cache: 'no-cache' }), 30000)
          .then(r => { if (r.ok) return cache.put(url, r); })
          .finally(() => { hechos++; if (hechos % 4 === 0 || hechos === lista.length) avisar({ fase: 'instalar', n: hechos, t: lista.length }); })
      )).then(async () => {
        // Lo recién precargado manda: se quita su copia vieja de la caché de páginas
        try {
          const dyn = await caches.open(CACHE_DYNAMIC);
          await Promise.all([...CACHE_CORE, ...CACHE_SIM].map(u => dyn.delete(new URL(u, self.location).href, { ignoreSearch: true })));
        } catch (e) {}
      })
    )
  );
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    try { if (self.registration.navigationPreload) await self.registration.navigationPreload.enable(); } catch (e) {}
    const keys = await caches.keys();
    // Migración: las páginas ya visitadas (cachés dinámicas viejas) pasan a la estable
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
    await Promise.all(keys.filter(k => !KEEP_CACHES.includes(k)).map(k => caches.delete(k)));
    // v242 · Las páginas, scripts y datos guardados fuera de la precarga (p. ej. visitados antes) se renuevan ahora,
    // para que ninguna pantalla se quede con la versión anterior. Si una falla (sin red), se conserva la copia que había.
    try {
      const dyn = await caches.open(CACHE_DYNAMIC);
      const rqs = (await dyn.keys()).filter(rq => new URL(rq.url).origin === self.location.origin && /\.(html|js|json|txt|pck|glb)$|\/$/.test(new URL(rq.url).pathname));   // v285b · también el .pck de los tramos y los modelos .glb
      let i = 0, hechos = 0;
      const uno = async () => { while (i < rqs.length) { const rq = rqs[i++];
        try { const r = await fetchTimeout(new Request(rq.url, { cache: 'no-cache' }), 12000); if (r && r.ok) await dyn.put(rq, r); } catch (e) {}
        hechos++; if (hechos % 3 === 0 || hechos === rqs.length) avisar({ fase: 'renovar', n: hechos, t: rqs.length }); } };
      // v244 · Con tope de 20 s: la activación nunca se queda colgada (lo que falte se renueva solo al visitarlo)
      await Promise.race([Promise.all([uno(), uno(), uno(), uno(), uno(), uno()]), new Promise(r => setTimeout(r, 20000))]);
      i = rqs.length;
    } catch (e) {}
    // v471 · Distrito: borra de los teléfonos los paquetes de versiones anteriores (~10-23 MB cada uno)
    try { await nxDistritoLimpiar(); } catch (e) {}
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

  // Fuentes: los .woff2 de gstatic son inmutables → caché-primero; el CSS se revalida
  if (url.hostname.includes('fonts.gstatic.com')) { event.respondWith(cacheFirst(req)); return; }
  if (url.hostname.includes('fonts.googleapis.com')) { event.respondWith(staleWhileRevalidate(req)); return; }

  // Librerías de CDN con versión en la ruta: caché primero (no cambian nunca)
  if (CDN_HOSTS.test(url.hostname) && /@\d|\/\d+\.\d+(\.\d+)?\//.test(url.pathname)) { event.respondWith(cacheFirst(req)); return; }

  if (url.origin !== self.location.origin) return;

  const path = url.pathname;
  // v242 · sw.js siempre directo a la red (actualizar.js compara con él la versión del sitio)
  if (/\/sw\.js$/.test(path)) return;

  // Audio: caché con soporte de Range; la primera vez, red + descarga en segundo plano
  if (/\.(mp3|m4a|ogg|wav)$/i.test(path)) {
    event.respondWith(audioResponse(event, req));
    return;
  }

  // Otras peticiones parciales (PDF.js pide rangos del PDF): directo a la red
  if (req.headers.has('range')) return;

  if (url.searchParams.has('_t')) {
    event.respondWith(networkOnlyTimeout(req));
    return;
  }

  // Imágenes de cartas: caché permanente primero (la llena simulacion.html)
  if (/\/cartas(_\d+)?\/[^/]+\.(jpe?g|png|webp|gif)$/i.test(path)) {
    event.respondWith(cartaCacheFirst(req, url));
    return;
  }
  // Arte personalizable (micas, playmats, Arcade): primero la copia descargada por medios.js
  if (/\/assets\/.+\.(jpe?g|png|webp|gif)$/i.test(path)) {
    event.respondWith(medioPrimero(req, url));
    return;
  }

  // v281 · Motor 3D de los tramos de Nexotlan (Godot): se guarda al bajarlo la primera vez y se revalida en segundo plano
  // v471 · Distrito Convergente: sus archivos llevan la versión en el nombre (index-r20b.pck, recursos-r20b.pck…):
  //        se guardan al usarlos y nunca se revalidan (una versión nueva = un archivo nuevo)
  if (/\/social\/(?:index|loader|recursos)-r[0-9]+[a-z0-9]*\.(?:html|pck|js)$/i.test(path)) { event.respondWith(nxDistritoFijo(req)); return; }
  // v506 · páginas de los arcades (social/arcades/<juego>/index.html): primero la red. Servirlas desde caché mezclaba
  //        un index.html viejo con scripts nuevos y el juego se quedaba en el menú (Mostroscopy tras el título).
  if (/\/social\/arcades\/[^/]+\/index\.html$/i.test(path)) { event.respondWith(networkFirstTimeout(req, 'html', 4000)); return; }
  if (/\/tramo\/[^/]+\.(wasm|pck|p\d)$/i.test(path)) { event.respondWith(cacheFirstRevalidate(req)); return; }
  // v332 · modelos 3D (personajes, casas): la copia guardada al instante; con red se revisa en segundo plano
  if (/\/assets\/.+\.glb$/i.test(path)) { event.respondWith(cacheFirstRevalidate(req)); return; }

  // v489 · Módulos del Distrito con ?v= (actividades, marco, minijuegos): la versión SÍ cuenta. Antes se ignoraba la
  //        consulta y un CSS viejo guardado en el teléfono/PC se usaba con el JS nuevo (Forja con scroll infinito).
  if (/\/social\/.+\.(?:js|css)$/i.test(path) && url.searchParams.has('v')) { event.respondWith(nxVersionado(req)); return; }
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

// ── Notificaciones ──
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
    data:    { url: primera.link ? './' + String(primera.link).replace(/^\.?\//, '') : './noticias.html' },   // v517 · al tocarla abre el enlace de la noticia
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

// ── IndexedDB helpers ──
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

// ── Utilidades de caché ──
function fetchTimeout(req, ms) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), ms);
  return fetch(req, { signal: ctrl.signal }).finally(() => clearTimeout(t));
}

// Petición a red saltando la caché HTTP de GitHub Pages (max-age=600).
// Las navegaciones NO aceptan RequestInit en Chrome: se piden por URL.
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

// HTML/JSON/JS: primero la dinámica (más reciente), luego el precache
async function matchAny(req, opts) {
  const dyn = await caches.open(CACHE_DYNAMIC);
  const d = await dyn.match(req, opts);
  if (d) return d;
  const core = await caches.open(CACHE_NAME);
  const k = await core.match(req, opts);
  if (k) return k;
  // v332 · lo que bajó el botón de descargas de Nexotlan (rutas 3D, modelos, texturas) también cuenta como copia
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

// ── Estrategias ──

// HTML/JS/CSS/catálogos: caché al instante, se actualiza en segundo plano.
const _lastCheck = new Map();   // url → última revalidación (se reinicia si el SW duerme)

async function cacheFirstRevalidate(req, isPage) {
  const cached = await matchAny(req, { ignoreSearch: true });
  const key = req.url.split('?')[0];

  // Con copia y revisado hace poco: no se toca la red
  if (cached && Date.now() - (_lastCheck.get(key) || 0) < REVALIDATE_EVERY) return cached;
  _lastCheck.set(key, Date.now());

  const netPromise = netFetch(req).then(r => {
    if (r && r.status === 200 && r.type === 'basic') putDynamic(req, r.clone());
    return r;
  }).catch(() => { _lastCheck.delete(key); return null; });

  if (cached) return cached;

  // Sin copia: se espera a la red (nunca se sustituye por otra página)
  const r = await Promise.race([netPromise, timeout(isPage ? 30000 : 12000)]);
  if (r) return r;
  return fallbackFor(req);
}

// Páginas (navegación): copia al instante; sin copia, la red como si no hubiera SW.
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
  // Sin copia: la respuesta que el navegador ya pidió en paralelo (navigation preload)
  try {
    const r = await pre;
    if (r) {
      if (r.status === 200 && r.type === 'basic' && !r.redirected) event.waitUntil(putDynamic(req, r.clone()));
      return r;
    }
  } catch (e) {}
  // Sin preload: la misma petición del navegador, sin tiempos límite
  try {
    const r = await fetch(req);
    if (r && r.status === 200 && r.type === 'basic' && !r.redirected) event.waitUntil(putDynamic(req, r.clone()));
    return r;
  } catch (e) {
    try { return await fetch(req.url, { credentials: 'same-origin' }); }
    catch (e2) { return fallbackFor(req); }
  }
}

// ── Precarga en segundo plano de los módulos (uno por uno) ──
let _warmStarted = false;
async function warmPages() {
  // v244 · Si llega una versión nueva se suelta de inmediato: mientras esta tarea sigue viva el navegador no deja
  // activar la versión nueva (era lo que dejaba "Buscando la versión nueva…" trabado en la pantalla de actualización)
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

// Páginas y datos: red primero; si tarda más de `ms` y hay copia, sirve la copia.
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

// Imágenes de cartas: caché permanente primero; red solo si falta (o revisión cada 7 días)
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
    // Migración: copia que haya quedado en la caché dinámica o en la de la versión anterior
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

// Imágenes de assets/: copia descargada por medios.js → si no, caché normal de imágenes
async function medioPrimero(req, url) {
  try {
    const c = await (await caches.open(CACHE_MEDIOS)).match(url.origin + url.pathname);
    if (c) return c;
  } catch (e) {}
  return cacheFirst(req);
}

// Imágenes, fuentes y PDFs: si está en caché se usa sin volver a descargar.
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

// ── Audio ──
// El SW descarga la pista completa (fetch normal, igual que JSON o imágenes, que sí
// funcionan en datos móviles), la guarda en CACHE_AUDIO y responde cada rango que
// pide el reproductor desde memoria. Si la descarga falla, cae a la red directa.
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
  // Último recurso: red directa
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

// ── v471 · Distrito Convergente (beta para testers) ──
// Versión vigente: la del cargador que usa social-nexotlan.js. Al publicar una versión nueva del Distrito
// solo hay que actualizar esta lista (y subir CACHE_NAME); nada del Distrito puede impedir que la app se actualice.
async function nxVersionado(req) {
  const exacta = await caches.match(req);
  if (exacta) return exacta;
  // v509 · Archivos con la versión en el nombre (marco-r22.js, arcade-r40.js…): si hay copia con otra ?v= se sirve
  //        al instante y se renueva en segundo plano. Con datos móviles saturados la red tardaba >45 s.
  if (/-r[0-9]+[a-z]?\.(?:js|css)$/i.test(new URL(req.url).pathname)) {
    const otra = await matchAny(req, { ignoreSearch: true });
    if (otra) { netFetch(req).then(r => { if (r && r.status === 200 && r.type === 'basic') putDynamic(req, r); }).catch(() => {}); return otra; }
  }
  try {
    const r = await netFetch(req);
    if (r && r.status === 200 && r.type === 'basic') putDynamic(req, r.clone());
    return r;
  } catch (e) {
    return (await matchAny(req, { ignoreSearch: true })) || fallbackFor(req);
  }
}
// Archivos vigentes del Distrito (todo lo demás de social/index-*, loader-* y recursos-* se borra de los teléfonos)
const NX_DISTRITO_VIGENTES = ['index-r21b', 'loader-r21b', 'recursos-r20g'];
async function nxDistritoFijo(req) {
  const dyn = await caches.open(CACHE_DYNAMIC), key = req.url.split('?')[0];
  const cached = await dyn.match(key);
  if (cached) return cached;
  try { const r = await netFetch(req); if (r && r.status === 200 && r.type === 'basic') { try { await dyn.put(key, r.clone()); } catch (e) {} } return r; }
  catch (e) { return new Response('Distrito no disponible sin conexión', { status: 503 }); }
}
async function nxDistritoLimpiar() {
  for (const nombre of await caches.keys()) {
    const c = await caches.open(nombre);
    for (const rq of await c.keys()) {
      const pa = new URL(rq.url).pathname;
      if (/\/social\/(?:index|loader|recursos)(?:-r[0-9]+[a-z0-9]*)?\.(?:pck|html|js)$/i.test(pa) && !NX_DISTRITO_VIGENTES.some(v => pa.includes('/' + v + '.'))) await c.delete(rq);
    }
  }
}
