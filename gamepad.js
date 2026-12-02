// ════════════════════════════════════════════════════════════════════
//  CONTROL (Xbox / PlayStation / genérico) — Simulación y Arcade
//  Gamepad API del navegador. No cambia nada del juego: solo "toca" los mismos
//  botones y cartas que tocarías con el dedo.
//
//  Cruceta / stick izq.  mover el marco de selección (foco)
//  A                      tocar / seleccionar
//  B                      atrás / cancelar / cerrar
//  X                      ir a las acciones de la carta (Simulación)
//  Y                      acción principal (fase / combate / fin de turno · siguiente combate)
//  LB / RB                saltar entre zonas
//  LT / RT                desplazar listas y el registro
//  Stick derecho          puntero libre (A toca lo que esté debajo)
//  Start                  menú de la pantalla (Apariencia…)
//  View / Select          silenciar música
//  Campos de texto: A abre un teclado en pantalla (B borra · X mayúsculas · Y espacio · LB/RB cursor · Start listo)
//
//  Cada página puede definir window.GP_CFG = { zonas, principal, atras, start, select, acciones, clicables, ambito, moverLogico(dx,dy,foco),
//    sinDestino(dx,dy), gatillo(dir), stickDerecho(rx,ry) }  (los tres últimos devuelven true si la página usó la entrada).
//  (ambito(foco): devuelve un elemento para limitar la cruceta a esa zona, p. ej. un menú abierto)
//  (clicables: selector CSS extra de elementos tocables que usan addEventListener en vez de onclick)
//  El control se activa al presionar cualquier botón; tocar la pantalla lo oculta.
// ════════════════════════════════════════════════════════════════════
(function () {
  if (!('getGamepads' in navigator) || window.GP) return;   // (settings.js también lo carga: evita doble)
  const CFG = () => window.GP_CFG || {};
  const B = { A: 0, B: 1, X: 2, Y: 3, LB: 4, RB: 5, LT: 6, RT: 7, VIEW: 8, START: 9, LS: 10, RS: 11, UP: 12, DOWN: 13, LEFT: 14, RIGHT: 15 };
  const DZ = 0.5, DZ_R = 0.22, REP0 = 330, REP = 110;

  let _pausado = false;
  let activo = false, foco = null, prev = [], repT = {}, modoPuntero = false, px = 0, py = 0, raf = 0, ultimaTecla = 0;

  // ── Estilos y elementos visuales ──
  const css = document.createElement('style');
  css.textContent = `
  #gpRing{position:fixed;z-index:2147483646;pointer-events:none;border-radius:10px;display:none;
    box-shadow:0 0 0 3px #f5c842,0 0 0 5px rgba(0,0,0,.6),0 0 22px 6px rgba(245,200,66,.65);transition:left .09s,top .09s,width .09s,height .09s}
  #gpRing.pulse{animation:gpP .9s ease-in-out infinite}
  @keyframes gpP{50%{box-shadow:0 0 0 3px #fff3c4,0 0 0 5px rgba(0,0,0,.6),0 0 30px 10px rgba(245,200,66,.9)}}
  #gpPtr{position:fixed;z-index:2147483647;pointer-events:none;width:26px;height:26px;margin:-13px 0 0 -13px;border-radius:50%;display:none;
    border:3px solid #00ff9d;box-shadow:0 0 12px #00ff9d,inset 0 0 6px rgba(0,255,157,.6);background:rgba(0,255,157,.12)}
  #gpHud{position:fixed;z-index:2147483645;left:50%;bottom:6px;transform:translateX(-50%);display:none;gap:10px;align-items:center;
    padding:5px 12px;border-radius:20px;background:rgba(3,5,10,.82);border:1px solid rgba(245,166,35,.35);
    font:600 11px 'Rajdhani',sans-serif;color:#cfd8e6;white-space:nowrap;pointer-events:none;letter-spacing:.3px}
  #gpHud i{font-style:normal;display:inline-flex;align-items:center;justify-content:center;width:17px;height:17px;border-radius:50%;
    font:900 9px 'Orbitron',sans-serif;color:#000;margin-right:3px}
  #gpHud i.a{background:#5dd55d}#gpHud i.b{background:#ff5d5d}#gpHud i.x{background:#4fa3ff}#gpHud i.y{background:#f5c842}
  #gpHud i.l{background:#9fb3cc;width:auto;padding:0 5px;border-radius:5px}
  html.gp-on, html.gp-on *{cursor:none!important}`;
  document.head.appendChild(css);
  const ring = document.createElement('div'); ring.id = 'gpRing';
  const ptr = document.createElement('div'); ptr.id = 'gpPtr';
  const hud = document.createElement('div'); hud.id = 'gpHud';
  // El anillo y el puntero van en coordenadas de pantalla; la barra de ayuda va dentro del escenario
  // (#stage) para que gire junto con el juego cuando la vista está rotada.
  const montar = () => { document.body.appendChild(ring); document.body.appendChild(ptr); (document.getElementById('stage') || document.body).appendChild(hud); };
  if (document.body) montar(); else addEventListener('DOMContentLoaded', montar);

  function pintarHud() {
    const c = CFG();
    hud.innerHTML = '<span><i class="a">A</i>Elegir</span><span><i class="b">B</i>Atrás</span>' +
      (c.acciones ? '<span><i class="x">X</i>Acciones</span>' : '') +
      '<span><i class="y">Y</i>' + (c.principalTxt || 'Continuar') + '</span>' +
      (c.zonas ? '<span><i class="l">LB RB</i>Zona</span>' : '') +
      '<span><i class="l">R</i>Puntero</span>';
  }

  // ── Activar / desactivar (el táctil manda) ──
  function activar() {
    if (activo) return;
    activo = true; document.documentElement.classList.add('gp-on');
    pintarHud(); hud.style.display = 'flex';
    clearTimeout(activar._t); activar._t = setTimeout(() => { hud.style.display = 'none'; }, 7000);   // la ayuda se oculta sola
    if (!valido(foco)) enfocar(inicial());
    bucleVisual();
  }
  function desactivar() {
    if (!activo) return;
    activo = false; modoPuntero = false;
    document.documentElement.classList.remove('gp-on');
    ring.style.display = 'none'; ptr.style.display = 'none'; hud.style.display = 'none'; try { marcar(null); } catch (e) {}
    cancelAnimationFrame(raf);
  }
  addEventListener('pointerdown', e => { if (e.isTrusted && !e._gp) desactivar(); }, true);
  addEventListener('touchstart', () => desactivar(), { passive: true, capture: true });

  // ── Vista girada (la Simulación y el Arcade se dibujan girados 90° si el teléfono está vertical) ──
  function aPantalla(dx, dy) {
    const r = document.documentElement.classList;
    if (!r.contains('rot')) return [dx, dy];
    return r.contains('flip') ? [dy, -dx] : [-dy, dx];
  }

  // ── Elementos que se pueden tocar ──
  function clicable(el) {
    if (!el || el.nodeType !== 1) return false;
    if (el.disabled || el.getAttribute('aria-disabled') === 'true') return false;
    const t = el.tagName;
    if (t === 'BUTTON' || t === 'SELECT' || (t === 'A' && el.hasAttribute('href'))) return true;
    if (t === 'INPUT' && el.type !== 'hidden') return true;
    if (t === 'TEXTAREA') return true;
    const extra = CFG().clicables; if (extra && el.matches(extra)) return true;   // elementos con addEventListener (por página)
    return typeof el.onclick === 'function' || el.hasAttribute('onclick') || el.getAttribute('role') === 'button';
  }
  function vw() { return innerWidth; } function vh() { return innerHeight; }
  // v202: si la página tiene zoom (escala para TV), los elementos del body se dibujan multiplicados por ese zoom,
  // pero getBoundingClientRect y los clics ya vienen en píxeles de pantalla. Aquí se convierte para colocar el anillo y el puntero.
  function zm() { const z = parseFloat(document.documentElement.style.zoom); return z > 0 ? z : 1; }
  function ponerPuntero() { const z = zm(); ptr.style.left = (px / z) + 'px'; ptr.style.top = (py / z) + 'px'; }
  addEventListener('resize', () => { px = Math.min(Math.max(px, 0), vw() - 1); py = Math.min(Math.max(py, 0), vh() - 1); if (modoPuntero && ptr.style.display !== 'none') ponerPuntero(); });
  function scrollPadre(el) {
    for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
      const s = getComputedStyle(p);
      if ((/(auto|scroll)/.test(s.overflowY) && p.scrollHeight > p.clientHeight + 2) ||
          (/(auto|scroll)/.test(s.overflowX) && p.scrollWidth > p.clientWidth + 2)) return p;
    }
    return null;
  }
  function encima(el, x, y) {
    const h = document.elementFromPoint(x, y);
    return !!h && (h === el || el.contains(h) || (h.contains(el) && !clicable(h)));
  }
  function valido(el) {
    if (!el || !el.isConnected || !clicable(el)) return false;
    const r = el.getBoundingClientRect();
    if (r.width < 4 || r.height < 4) return false;
    const s = getComputedStyle(el);
    if (s.visibility === 'hidden' || s.pointerEvents === 'none') return false;
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    if (cx >= 0 && cy >= 0 && cx <= vw() && cy <= vh()) return encima(el, cx, cy);
    // Fuera de pantalla: válido si su contenedor con scroll está visible y arriba de todo
    const sp = scrollPadre(el);
    if (!sp) return fueraEnPagina(el, r);
    const q = sp.getBoundingClientRect();
    const qx = Math.min(Math.max(q.left + q.width / 2, 1), vw() - 1), qy = Math.min(Math.max(q.top + q.height / 2, 1), vh() - 1);
    const h = document.elementFromPoint(qx, qy);
    return !!h && sp.contains(h);
  }
  // Páginas largas (perfil, tienda, ranking…): lo que está abajo del borde también se puede alcanzar
  // con la cruceta (la página se desplaza sola), salvo que haya una ventana encima.
  function fueraEnPagina(el, r) {
    const se = document.scrollingElement || document.documentElement;
    if (se.scrollHeight <= vh() + 2 && se.scrollWidth <= vw() + 2) return false;   // pantalla fija (Simulación/Arcade)
    if (r.left + r.width / 2 < 0 || r.left + r.width / 2 > vw()) return false;     // (sólo desplazamiento vertical)
    try { if (el.checkVisibility && !el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) return false; } catch (e) {}
    for (let p = el; p && p !== document.body; p = p.parentElement) if (getComputedStyle(p).position === 'fixed') return false;
    const capa = capaEncima(); return !capa;
  }
  // ¿Hay una ventana (capa fija grande) cubriendo la pantalla?
  function capaEncima() {
    const h = document.elementFromPoint(vw() / 2, vh() / 2);
    for (let p = h; p && p !== document.body && p !== document.documentElement; p = p.parentElement) {
      if (getComputedStyle(p).position !== 'fixed') continue;
      const q = p.getBoundingClientRect();
      if (q.width * q.height > vw() * vh() * 0.5) return p;
    }
    return null;
  }
  function candidatos(raiz) {
    const out = [];
    (raiz || document.body).querySelectorAll('*').forEach(el => {
      if (el.id && el.id.indexOf('gp') === 0) return;
      if (!clicable(el)) return;
      if (!valido(el)) return;
      // Fondos de modal que cierran al tocarlos (grandes y con botones adentro): no cuentan
      const r = el.getBoundingClientRect();
      if (r.width * r.height > vw() * vh() * 0.3 && [...el.querySelectorAll('*')].some(clicable)) return;
      out.push(el);
    });
    return out;
  }
  function centro(el) { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2, r]; }

  function inicial() {
    if (OSK.abierto()) { const k = OSK.panel.querySelector('button'); if (k) return k; }
    if (SELP.abierto()) { const k = SELP.panel.querySelector('button.sel') || SELP.panel.querySelector('button'); if (k) return k; }
    const c = CFG();
    const pref = c.inicial && c.inicial();
    if (valido(pref)) return pref;
    const L = candidatos();
    // El botón principal visible, o el primero más cerca del centro de la pantalla
    const pr = c.principal && c.principal(); if (valido(pr)) return pr;
    let best = null, bd = 1e9;
    L.forEach(el => { const [x, y] = centro(el); const d = Math.hypot(x - vw() / 2, y - vh() / 2); if (d < bd) { bd = d; best = el; } });
    return best;
  }

  // ── Mover el foco en una dirección (pantalla) ──
  // Navegación espacial por bordes (como en consolas/TV):
  //  1) se prefiere lo que está en la misma fila/columna (se solapa en el otro eje), el más cercano;
  //  2) si no hay, lo que cae dentro de un cono de ~60° hacia esa dirección;
  //  3) si tampoco, lo más cercano por delante (comportamiento anterior).
  // Sliders (input range): izquierda/derecha cambian el valor (dirección lógica, también con la pantalla girada)
  function esRango(el) { return !!el && el.tagName === 'INPUT' && el.type === 'range' && !el.disabled; }
  function ajustarRango(el, dir) {
    const mn = parseFloat(el.min || 0), mx = parseFloat(el.max || 100), st = parseFloat(el.step) || (mx - mn) / 20 || 1;
    const v0 = parseFloat(el.value), v = Math.max(mn, Math.min(mx, Math.round((v0 + dir * st) / st) * st));
    if (v === v0) { vibrar(25, .2); return; }
    el.value = String(+v.toFixed(4));
    el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true }));
    vibrar(15, .15); dibujarAnillo();
  }
  function mover(dx, dy) {
    if (!valido(foco)) { enfocar(inicial()); return; }
    const [fx, fy, fr] = centro(foco);
    let b1 = null, s1 = 1e12, b2 = null, s2 = 1e12, b3 = null, s3 = 1e12;
    // Un menú abierto puede limitar el movimiento a su zona (GP_CFG.ambito)
    const c = CFG(); let raiz = null;
    try { raiz = OSK.abierto() ? OSK.panel : SELP.abierto() ? SELP.panel : (c.ambito && c.ambito(foco)); } catch (e) {}
    const antes = (a, b) => !!(a && b && (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING));   // ¿a va antes que b?
    candidatos(raiz || undefined).forEach(el => {
      if (el === foco || el.contains(foco) || foco.contains(el)) return;
      const [x, y, r] = centro(el);
      const along = (x - fx) * dx + (y - fy) * dy;
      if (along <= 4) return;
      // separación entre bordes en la dirección pedida (0 si se enciman)
      const gap = Math.max(0, dx > 0 ? r.left - fr.right : dx < 0 ? fr.left - r.right : dy > 0 ? r.top - fr.bottom : fr.top - r.bottom);
      // separación en el eje perpendicular (0 si se solapan)
      const perp = dx ? Math.max(0, r.top - fr.bottom, fr.top - r.bottom) : Math.max(0, r.left - fr.right, fr.left - r.right);
      const desv = dx ? Math.abs(y - fy) : Math.abs(x - fx);   // desvío de centros (desempate)
      // empate (≈ misma distancia): gana el que va primero en la página (lectura natural)
      if (perp === 0) { const sc = gap + desv * 0.2; if (sc < s1 - 3 || (sc <= s1 + 3 && antes(el, b1))) { s1 = Math.min(sc, s1); b1 = el; } }
      else if (perp <= (gap + 20) * 1.7) { const sc = gap + perp * 2 + desv * 0.1; if (sc < s2) { s2 = sc; b2 = el; } }
      const sc3 = along + Math.abs((x - fx) * dy - (y - fy) * dx) * 2.4; if (sc3 < s3) { s3 = sc3; b3 = el; }
    });
    // Lo de la misma fila gana salvo que algo del cono esté mucho más cerca
    let best = b1 && (!b2 || s1 <= s2 * 1.6 + 40) ? b1 : (b2 || b1 || b3);
    if (best) enfocar(best);
    else { let h = false; try { h = c.sinDestino && c.sinDestino(dx, dy, foco); } catch (e) {} if (!h) vibrar(25, .2); }   // la página puede usarlo (p. ej. mover un mapa)
  }

  // Historial corto: al cerrarse una ventana, el foco regresa a donde estabas (no al inicio)
  const hist = [];
  function regreso() { for (let i = hist.length - 1; i >= 0; i--) { if (hist[i] !== foco && valido(hist[i])) return hist[i]; } return null; }
  function enfocar(el) {
    if (!el) return;
    if (foco && foco !== el) { hist.push(foco); if (hist.length > 8) hist.shift(); }
    foco = el; modoPuntero = false; ptr.style.display = 'none';
    try {
      // En páginas largas: si queda pegado al borde o fuera de la pantalla, se centra para ver lo que sigue.
      // (Pantallas fijas como Simulación/Arcade y listas internas: igual que antes)
      const se = document.scrollingElement || document.documentElement, r = el.getBoundingClientRect();
      const pagina = !scrollPadre(el) && se.scrollHeight > vh() + 2;
      const fuera = pagina && (r.top < 70 || r.bottom > vh() - 70) && r.height < vh() * .6;
      el.scrollIntoView(fuera ? { block: 'center', inline: 'nearest', behavior: 'smooth' } : { block: 'nearest', inline: 'nearest' });
    } catch (e) {}
    const c = CFG(); if (c.alEnfocar) try { c.alEnfocar(el); } catch (e) {}
    dibujarAnillo();
  }
  // El elemento enfocado lleva la clase "gp-foco" (las páginas pueden dibujar su propio marco, p. ej. en un tablero en perspectiva)
  let marcado = null;
  function marcar(el) {
    if (marcado === el) return;
    if (marcado) marcado.classList.remove('gp-foco');
    marcado = el; if (el) el.classList.add('gp-foco');
  }
  function dibujarAnillo() {
    if (!activo || modoPuntero || !foco || !foco.isConnected) { ring.style.display = 'none'; marcar(null); return; }
    marcar(foco);
    const c = CFG(); if (c.sinAnillo) { let no = false; try { no = c.sinAnillo(foco); } catch (e) {} if (no) { ring.style.display = 'none'; return; } }
    const r = foco.getBoundingClientRect();
    if (r.width < 2) { ring.style.display = 'none'; return; }
    ring.style.display = 'block';
    const z = zm();
    ring.style.left = ((r.left - 3) / z) + 'px'; ring.style.top = ((r.top - 3) / z) + 'px';
    ring.style.width = ((r.width + 6) / z) + 'px'; ring.style.height = ((r.height + 6) / z) + 'px';
    const br = getComputedStyle(foco).borderRadius; ring.style.borderRadius = br && br !== '0px' ? br : '8px';
  }
  function bucleVisual() {
    cancelAnimationFrame(raf);
    const paso = () => {
      if (!activo) return;
      if (!modoPuntero) {
        if (foco && !valido(foco)) { const n = regreso() || inicial(); if (n) { if (foco.isConnected) { hist.push(foco); if (hist.length > 8) hist.shift(); } foco = n; } }   // se cerró/abrió una ventana o la carta desapareció
        dibujarAnillo();
      }
      raf = requestAnimationFrame(paso);
    };
    raf = requestAnimationFrame(paso);
  }

  // ── Acciones ──
  function tocar(el) {
    if (!el) return;
    const [x, y] = centro(el);
    const opt = { bubbles: true, cancelable: true, clientX: x, clientY: y, view: window };
    try { const ev = new PointerEvent('pointerdown', opt); ev._gp = true; el.dispatchEvent(ev); } catch (e) {}
    if (activo && OSK.esTexto(el)) { vibrar(18, .25); OSK.abrir(el); return; }   // v193 · teclado en pantalla
    if (el.tagName === 'SELECT' && activo && !el.disabled) { vibrar(18, .25); SELP.abrir(el); return; }   // v234 · la lista nativa no responde al control: se abre una propia
    if (el.tagName === 'INPUT' || el.tagName === 'SELECT') { el.focus(); if (el.tagName === 'SELECT') try { el.showPicker(); } catch (e) {} return; }
    vibrar(18, .25);   // antes del clic: si el clic cambia de página, la vibración ya terminó
    el.click();
  }
  function tocarPuntero() {
    const h = document.elementFromPoint(px, py); if (!h) return;
    let el = h; while (el && !clicable(el)) el = el.parentElement;
    if (el) { tocar(el); foco = el; }
  }
  const RX_ATRAS = /^\s*(✕|×|x(?=\s|$)|←|◀|‹|cancelar|cerrar|atr[aá]s|volver|no\b|salir de|regresar)/i;   // 'x' sola (no nombres que empiezan con X, como Xolo)
  function atras() {
    if (OSK.abierto()) { OSK.borrar(); return; }
    if (SELP.abierto()) { SELP.cerrar(); return; }
    const c = CFG();
    if (c.atras && c.atras() === true) return;
    const L = candidatos();
    const pref = L.find(el => el.matches('.ds-close,.bs-cancel,.cb-close,#apX,[data-gp-back],.sec-back,.x'));
    const txt = pref || L.find(el => RX_ATRAS.test((el.textContent || el.getAttribute('title') || '').trim()));
    if (txt) { tocar(txt); return; }
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
  }
  function principal() {
    if (OSK.abierto()) { OSK.espacio(); return; }
    const c = CFG(); const el = c.principal && c.principal();
    if (valido(el)) { tocar(el); return; }
    // Si no hay, el primer botón dorado/primario visible
    const L = candidatos().filter(e => e.tagName === 'BUTTON' && !/ghost|sec\b/.test(e.className));
    if (L[0]) tocar(L[0]);
  }
  function zona(dir) {
    const c = CFG();
    if (!c.zonas) {   // sin zonas: recorre los elementos en orden
      const L = candidatos(); if (!L.length) return;
      const i = L.indexOf(foco); enfocar(L[(i + dir + L.length) % L.length]); return;
    }
    const Z = c.zonas.map(s => document.querySelector(s)).filter(Boolean);
    const conCand = Z.map(z => clicable(z) ? (valido(z) ? [z] : []) : candidatos(z)).map((L, i) => ({ z: Z[i], L })).filter(x => x.L.length);
    if (!conCand.length) { const L = candidatos(); if (!L.length) return; const k = L.indexOf(foco); enfocar(L[(k + dir + L.length) % L.length]); return; }
    let i = conCand.findIndex(x => foco && x.z.contains(foco));
    i = (i + dir + conCand.length) % conCand.length;
    // Dentro de la zona, el elemento más cercano a donde estabas
    let L = conCand[i].L, el = L[0];
    if (foco && foco.isConnected) { const [fx, fy] = centro(foco); let bd = 1e12; L.forEach(e => { const [x, y] = centro(e); const d = Math.hypot(x - fx, y - fy); if (d < bd) { bd = d; el = e; } }); }
    enfocar(el);
  }
  function desplazar(dir) {
    const c = CFG();
    let s = foco && scrollPadre(foco);
    if (!s && c.scroll) s = document.querySelector(c.scroll);
    if (!s) s = document.scrollingElement;
    const horiz = s.scrollWidth > s.clientWidth + 2 && !(s.scrollHeight > s.clientHeight + 2);
    if (horiz) s.scrollBy({ left: dir * 160, behavior: 'smooth' }); else s.scrollBy({ top: dir * 120, behavior: 'smooth' });
  }
  // v264 · Vibración con prioridad: un golpe suave ya no corta a uno fuerte que sigue sonando
  //   (antes cada llamada reemplazaba a la anterior y su "apagado" de seguridad cortaba los impactos largos).
  //   · Toques suaves (< .35) solo usan el motor ligero: se sienten como un clic.
  //   · Golpes fuertes usan los dos motores; el pesado lleva la intensidad.
  let _vbFin = 0, _vbM = 0, _vbStop = 0;
  function vibrar(ms, f) {
    try {
      const pads = [...(navigator.getGamepads ? navigator.getGamepads() : [])].filter(g => g && g.vibrationActuator);
      if (!pads.length) return false;
      const d = Math.round(Math.max(20, Math.min(2000, ms || 120))), m = Math.max(.12, Math.min(1, f || .6)), ahora = performance.now();
      // Si sigue sonando uno más fuerte y este terminaría antes, no lo interrumpe
      if (ahora < _vbFin && m < _vbM - .05) {
        // …y si dura más, su resto suena cuando termine el fuerte
        const resto = ahora + d - _vbFin;
        if (resto > 40) setTimeout(() => vibrar(resto, m), _vbFin - ahora);
        return true;
      }
      const fuerte = m < .35 ? 0 : m, ligero = Math.min(1, m < .35 ? m + .15 : m * .75 + .2);
      pads.forEach(g => {
        const v = g.vibrationActuator;
        const tipo = v.effects && !v.effects.includes('dual-rumble') && v.effects.includes('trigger-rumble') ? 'trigger-rumble' : 'dual-rumble';
        if (v.playEffect) v.playEffect(tipo, { startDelay: 0, duration: d, strongMagnitude: fuerte, weakMagnitude: ligero,
            leftTrigger: tipo === 'trigger-rumble' ? m * .6 : undefined, rightTrigger: tipo === 'trigger-rumble' ? m * .6 : undefined }).catch(() => {});
        else if (v.pulse) v.pulse(m, d).catch(() => {});   // navegadores con la API anterior
      });
      _vbM = m; _vbFin = ahora + d;
      // Seguro: apaga el motor cuando termina el ÚLTIMO efecto (algunos controles se quedan vibrando si la página cambia)
      clearTimeout(_vbStop); _vbStop = setTimeout(() => { if (performance.now() >= _vbFin - 5) { _vbFin = 0; _vbM = 0; parar(); } }, d + 150);
      return true;
    } catch (e) { return false; }
  }
  // Detiene la vibración de todos los controles
  function parar() {
    _vbFin = 0; _vbM = 0;
    try {
      [...navigator.getGamepads()].filter(Boolean).forEach(g => {
        const v = g.vibrationActuator; if (!v) return;
        if (v.reset) v.reset().catch(() => {});
        else if (v.playEffect) v.playEffect('dual-rumble', { duration: 1, strongMagnitude: 0, weakMagnitude: 0 }).catch(() => {});
      });
    } catch (e) {}
  }
  addEventListener('pagehide', parar);
  addEventListener('beforeunload', parar);
  document.addEventListener('visibilitychange', () => { if (document.hidden) parar(); });

  // ── Teclado en pantalla (v193) ──
  // Al tocar con A un campo de texto se abre un teclado que se maneja con el control
  // (PC sin teclado, TV o una versión instalada como juego). Con el dedo o el teclado físico no aparece.
  //   Cruceta: mover · A: escribir · B: borrar · X: mayúsculas · Y: espacio · LB/RB: mover el cursor · Start: listo
  // ── v234 · Lista para <select> manejable con el control (la lista nativa del sistema no recibe el gamepad) ──
  const SELP = (function () {
    let panel = null, sel = null;
    function cerrar() {
      if (panel) { panel.remove(); panel = null; }
      const e = sel; sel = null;
      if (e && e.isConnected && activo) { foco = e; try { dibujarAnillo(); } catch (er) {} }
    }
    function abrir(s) {
      cerrar(); sel = s;
      panel = document.createElement('div'); panel.id = 'gpSel';
      panel.style.cssText = 'position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(0,0,0,.62)';
      const box = document.createElement('div');
      box.style.cssText = 'background:#0d1530;border:1px solid rgba(0,207,255,.55);border-radius:14px;padding:10px;max-height:80vh;overflow:auto;width:min(360px,92vw);display:flex;flex-direction:column;gap:6px;box-shadow:0 12px 44px rgba(0,0,0,.65)';
      const tit = document.createElement('div');
      tit.textContent = s.getAttribute('aria-label') || s.title || 'Elige una opción';
      tit.style.cssText = "font:700 12px 'Orbitron',system-ui,sans-serif;color:#9fd8ff;letter-spacing:.08em;padding:4px 6px 6px;text-transform:uppercase";
      box.appendChild(tit);
      [...s.options].forEach((o, i) => {
        if (o.disabled || o.hidden) return;
        const b = document.createElement('button'), act = i === s.selectedIndex;
        b.type = 'button'; b.textContent = (act ? '✓ ' : '') + o.textContent; b.dataset.i = i; if (act) b.className = 'sel';
        b.style.cssText = 'text-align:left;font:600 14px system-ui,sans-serif;color:#fff;cursor:pointer;border-radius:9px;padding:10px 12px;flex:none;' +
          (act ? 'background:rgba(0,207,255,.22);border:1px solid #00cfff' : 'background:rgba(255,255,255,.06);border:1px solid transparent');
        b.onclick = ev => { ev.stopPropagation(); const cambio = s.selectedIndex !== i; s.selectedIndex = i;
          if (cambio) { s.dispatchEvent(new Event('input', { bubbles: true })); s.dispatchEvent(new Event('change', { bubbles: true })); } cerrar(); };
        box.appendChild(b);
      });
      panel.appendChild(box);
      panel.addEventListener('click', e => { if (e.target === panel) cerrar(); });
      document.body.appendChild(panel);
      const k = box.querySelector('button.sel') || box.querySelector('button');
      if (k) { try { k.scrollIntoView({ block: 'center' }); } catch (e) {} foco = k; modoPuntero = false; try { dibujarAnillo(); } catch (e) {} }
    }
    return { abrir, cerrar, abierto: () => !!panel && panel.isConnected, get panel() { return panel; } };
  })();
  const OSK = (function () {
    const st = document.createElement('style');
    st.textContent = `
  #gpOsk{position:fixed;left:0;right:0;bottom:0;z-index:2147483640;display:none;justify-content:center;padding:0 8px 8px;
    background:linear-gradient(transparent,rgba(2,4,8,.72) 30%);font-family:'Rajdhani',sans-serif}
  #gpOsk.on{display:flex}
  #gpOsk .k-caja{width:min(760px,100%);background:linear-gradient(180deg,rgba(18,24,38,.98),rgba(8,11,18,.98));border:1px solid rgba(245,166,35,.45);
    border-radius:16px;padding:10px;box-shadow:0 -10px 40px rgba(0,0,0,.6)}
  #gpOsk .k-tit{display:flex;justify-content:space-between;gap:10px;font:700 10px 'Orbitron',sans-serif;letter-spacing:.12em;color:#f5c842;margin:0 4px 6px}
  #gpOsk .k-tit span:last-child{color:#7a8290;font-weight:600;letter-spacing:.06em}
  #gpOsk .k-val{min-height:42px;display:flex;align-items:center;padding:6px 12px;margin-bottom:8px;border-radius:10px;background:#03050a;
    border:1px solid rgba(255,255,255,.12);font:700 22px 'Rajdhani',sans-serif;color:#fff;white-space:pre;overflow:hidden;letter-spacing:.04em}
  #gpOsk .k-val .ph{color:#4a5262;font-weight:600}
  #gpOsk .k-val i{display:inline-block;width:2px;height:1.1em;background:#f5c842;margin:0 1px;vertical-align:middle;animation:kCur 1s steps(1) infinite}
  @keyframes kCur{50%{opacity:0}}
  #gpOsk .k-fila{display:flex;gap:5px;margin-top:5px}
  #gpOsk button{flex:1 1 0;min-width:0;height:44px;border-radius:9px;border:1px solid rgba(255,255,255,.1);background:rgba(255,255,255,.06);
    color:#e8ecf0;font:700 19px 'Rajdhani',sans-serif;cursor:pointer;padding:0}
  #gpOsk button:active{transform:translateY(1px)}
  #gpOsk button.esp{font:700 11px 'Orbitron',sans-serif;letter-spacing:.06em;color:#cfd8e6;background:rgba(255,255,255,.1)}
  #gpOsk button.on{background:rgba(245,166,35,.25);color:#ffd166;border-color:rgba(245,166,35,.6)}
  #gpOsk button.ok{background:linear-gradient(180deg,#ffd166,#e59a1c);color:#1a1205;border:0}
  #gpOsk button.ancho{flex-grow:3}
  #gpOsk button.medio{flex-grow:1.6}
  #gpOsk .k-ayuda{display:flex;flex-wrap:wrap;justify-content:center;gap:4px 12px;margin-top:8px;font:600 11px 'Rajdhani',sans-serif;color:#8a93a2}
  #gpOsk .k-ayuda b{display:inline-flex;align-items:center;justify-content:center;min-width:16px;height:16px;padding:0 4px;border-radius:8px;font:900 9px 'Orbitron',sans-serif;color:#000;margin-right:3px}
  #gpOsk .k-ayuda .a{background:#5dd55d}#gpOsk .k-ayuda .b{background:#ff5d5d}#gpOsk .k-ayuda .x{background:#4fa3ff}#gpOsk .k-ayuda .y{background:#f5c842}#gpOsk .k-ayuda .l{background:#9fb3cc;border-radius:4px}
  #gpOsk.num .k-caja{width:min(340px,100%)}
  #gpOsk.num button{height:50px;font-size:22px}
  @media (max-height:460px){#gpOsk button{height:34px;font-size:16px}#gpOsk .k-val{min-height:34px;font-size:18px;margin-bottom:4px}#gpOsk .k-ayuda{display:none}#gpOsk .k-fila{margin-top:4px}}`;
    document.head.appendChild(st);
    const P = document.createElement('div'); P.id = 'gpOsk';
    let el = null, txt = '', pos = 0, may = false, num = false, mail = false;
    const LETRAS = ['1234567890', 'qwertyuiop', 'asdfghjklñ', 'zxcvbnm-_.'];
    function tipoDe(e) {
      const t = (e.type || 'text').toLowerCase(), im = (e.getAttribute('inputmode') || '').toLowerCase();
      return { num: t === 'number' || t === 'tel' || im === 'numeric' || im === 'decimal' || /^\[?\\d|^\[0-9\]/.test(e.getAttribute('pattern') || ''), mail: t === 'email' };
    }
    function etiqueta(e) {
      let l = '';
      try { if (e.id) { const lb = document.querySelector('label[for="' + CSS.escape(e.id) + '"]'); if (lb) l = lb.textContent; } } catch (_) {}
      if (!l) { const f = e.closest('label,.field,.campo,.fld'); const lb = f && (f.tagName === 'LABEL' ? f : f.querySelector('label')); if (lb) l = lb.textContent; }
      return (l || e.getAttribute('aria-label') || e.placeholder || 'Escribe').trim().replace(/\s+/g, ' ').slice(0, 40);
    }
    const max = () => (el && el.maxLength > 0 ? el.maxLength : 200);
    function escribir() {
      if (!el) return;
      const proto = el.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
      try { Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, txt); } catch (_) { el.value = txt; }
      el.dispatchEvent(new Event('input', { bubbles: true }));
      pintarValor();
    }
    function pintarValor() {
      const v = P.querySelector('.k-val'); if (!v) return;
      const ver = s => (el && el.type === 'password' ? '•'.repeat(s.length) : s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
      v.innerHTML = !txt ? '<i></i><span class="ph">' + ver(el && el.placeholder || '') + '</span>' : ver(txt.slice(0, pos)) + '<i></i>' + ver(txt.slice(pos));
    }
    function poner(s) {
      if (num && !/^[0-9.+\-]$/.test(s)) return;
      if (txt.length + s.length > max()) { vibrar(40, .3); return; }
      txt = txt.slice(0, pos) + s + txt.slice(pos); pos += s.length; escribir();
    }
    function borrar() {
      if (!txt.length) { cerrar(false); return; }
      if (pos === 0) { vibrar(25, .2); return; }
      txt = txt.slice(0, pos - 1) + txt.slice(pos); pos--; escribir();
    }
    function cursor(d) { pos = Math.max(0, Math.min(txt.length, pos + d)); pintarValor(); }
    function mayus() { may = !may; armar(true); }
    function boton(lbl, fn, cls) { const b = document.createElement('button'); b.type = 'button'; b.textContent = lbl; if (cls) b.className = cls; b.onclick = e => { e.stopPropagation(); fn(); }; return b; }
    function armar(conservarFoco) {
      const idx = conservarFoco && foco && P.contains(foco) ? [...P.querySelectorAll('button')].indexOf(foco) : -1;
      P.className = 'on' + (num ? ' num' : '');
      P.innerHTML = '<div class="k-caja"><div class="k-tit"><span></span><span>' + (el && el.maxLength > 0 ? 'máx. ' + el.maxLength : '') + '</span></div><div class="k-val"></div><div class="k-teclas"></div>' +
        '<div class="k-ayuda"><span><b class="a">A</b>Escribir</span><span><b class="b">B</b>Borrar</span>' + (num ? '' : '<span><b class="x">X</b>Mayús.</span><span><b class="y">Y</b>Espacio</span>') +
        '<span><b class="l">LB RB</b>Cursor</span><span><b class="l">START</b>Listo</span></div></div>';
      P.querySelector('.k-tit span').textContent = etiqueta(el);
      const K = P.querySelector('.k-teclas');
      const fila = items => { const f = document.createElement('div'); f.className = 'k-fila'; items.forEach(b => f.appendChild(b)); K.appendChild(f); };
      if (num) {
        ['123', '456', '789'].forEach(r => fila([...r].map(c => boton(c, () => poner(c)))));
        fila([boton('⌫', borrar, 'esp'), boton('0', () => poner('0')), boton('✓', listo, 'esp ok')]);
      } else {
        LETRAS.forEach(r => fila([...r].map(c => { const k = may ? c.toUpperCase() : c; return boton(k, () => poner(k)); })));
        fila([boton('⇧ MAYÚS', mayus, 'esp medio' + (may ? ' on' : '')), mail ? boton('@', () => poner('@')) : boton(',', () => poner(',')),
          boton('ESPACIO', () => poner(' '), 'esp ancho'), mail ? boton('.com', () => poner('.com'), 'esp') : boton('?', () => poner('?')),
          boton('⌫ BORRAR', borrar, 'esp medio'), boton('✓ LISTO', listo, 'esp ok medio')]);
      }
      pintarValor();
      const L = [...P.querySelectorAll('button')];
      enfocar(L[idx >= 0 ? idx : (num ? 0 : 10)] || L[0]);
    }
    function abrir(e) {
      el = e; txt = String(e.value || ''); pos = txt.length;
      const t = tipoDe(e); num = t.num; mail = t.mail;
      may = /uppercase/i.test(getComputedStyle(e).textTransform) || /^[A-Z0-9\-]+$/.test(e.placeholder || '');
      (document.getElementById('stage') || document.body).appendChild(P);
      armar(false);
      hud.style.display = 'none';
      try { e.blur(); } catch (_) {}
    }
    function cerrar(ok) {
      if (!el) return;
      const e = el; el = null; P.className = ''; P.innerHTML = '';
      if (ok) {
        e.dispatchEvent(new Event('change', { bubbles: true }));
        ['keydown', 'keypress', 'keyup'].forEach(t => e.dispatchEvent(new KeyboardEvent(t, { key: 'Enter', code: 'Enter', keyCode: 13, which: 13, bubbles: true, cancelable: true })));
      }
      if (e.isConnected && valido(e)) enfocar(e);
    }
    function listo() { cerrar(true); }
    return {
      abierto: () => !!el, panel: P, abrir, cerrar, borrar, mayus, cursor, listo,
      espacio: () => { if (!num) poner(' '); },
      esTexto: e => !!e && ((e.tagName === 'INPUT' && /^(text|search|email|password|tel|url|number|)$/i.test(e.type || '')) || e.tagName === 'TEXTAREA') && !e.readOnly && !e.disabled
    };
  })();

  // ── Lectura del control ──
  function pulsado(g, i) { const b = g.buttons[i]; return !!b && (b.pressed || b.value > .5); }
  function bucle() {
    // v281 · window.GP_PAUSA(): la página puede ceder el control a otra cosa (p. ej. el tramo 3D de Nexotlan dentro de un iframe)
    try { if (window.GP_PAUSA && window.GP_PAUSA()) { _pausado = true; requestAnimationFrame(bucle); return; } } catch (e) {}
    const pads = navigator.getGamepads ? [...navigator.getGamepads()].filter(Boolean) : [];
    const g = pads[0];
    if (g) {
      const now = performance.now();
      const ax = g.axes[0] || 0, ay = g.axes[1] || 0, rx = g.axes[2] || 0, ry = g.axes[3] || 0;
      const est = {
        up: pulsado(g, B.UP) || ay < -DZ, down: pulsado(g, B.DOWN) || ay > DZ,
        left: pulsado(g, B.LEFT) || ax < -DZ, right: pulsado(g, B.RIGHT) || ax > DZ
      };
      for (let i = 0; i < g.buttons.length; i++) est['b' + i] = pulsado(g, i);
      if (_pausado) { _pausado = false; prev = est; requestAnimationFrame(bucle); return; }   // al recuperar el control, lo que ya estaba presionado no cuenta
      const algo = Object.values(est).some(Boolean) || Math.hypot(rx, ry) > DZ_R;
      if (algo && !activo) { activar(); prev = est; ultimaTecla = now; requestAnimationFrame(bucle); return; }   // la primera pulsación solo despierta

      if (activo) {
        // Direcciones con repetición al mantener
        [['up', 0, -1], ['down', 0, 1], ['left', -1, 0], ['right', 1, 0]].forEach(([k, dx, dy]) => {
          if (est[k]) {
            const ir = () => { if (dx && !modoPuntero && esRango(foco) && valido(foco)) { ajustarRango(foco, dx); return; }
              // v198 · GP_CFG.moverLogico(dx, dy, foco): la página puede mover el foco con su propia lógica (dirección lógica, sin girar); true = la usó
              if (!modoPuntero && !OSK.abierto()) { const c = CFG(); let h = false; try { h = !!(c.moverLogico && c.moverLogico(dx, dy, foco)); } catch (e) {} if (h) return; }
              const [sx, sy] = aPantalla(dx, dy); mover(sx, sy); };
            if (!prev[k]) { repT[k] = now + REP0; ir(); }
            else if (now >= repT[k]) { repT[k] = now + REP; ir(); }
          }
        });
        const nuevo = i => est['b' + i] && !prev['b' + i];
        if (nuevo(B.A)) { if (modoPuntero) tocarPuntero(); else tocar(valido(foco) ? foco : inicial()); }
        if (nuevo(B.B)) atras();
        if (nuevo(B.X) && OSK.abierto()) OSK.mayus();
        else if (nuevo(B.X)) { const c = CFG(); const el = c.acciones && c.acciones(); if (el) enfocar(el); }
        if (nuevo(B.Y)) principal();
        // GP_CFG.lbrb(dir): la página puede usar LB/RB (p. ej. noticia anterior / siguiente); si no, saltan entre zonas
        const lr = d => { if (OSK.abierto()) { OSK.cursor(d); return; } const c = CFG(); let h = false; try { h = c.lbrb && c.lbrb(d); } catch (e) {} if (!h) zona(d); };
        if (nuevo(B.LB)) lr(-1);
        if (nuevo(B.RB)) lr(1);
        if (nuevo(B.START) && OSK.abierto()) OSK.listo();
        else if (nuevo(B.START)) { const c = CFG(); const el = c.start && c.start(); if (valido(el)) tocar(el); }
        if (nuevo(B.VIEW)) { const c = CFG(); const el = c.select && c.select(); if (el) tocar(el); }
        if (nuevo(B.RS) && modoPuntero) tocarPuntero();
        // Gatillos: desplazamiento continuo
        const gat = d => { const c = CFG(); let h = false; try { h = c.gatillo && c.gatillo(d); } catch (e) {} if (!h) desplazar(d); };   // GP_CFG.gatillo(dir): la página puede usar LT/RT (p. ej. zoom)
        if (est['b' + B.LT] && (!prev['b' + B.LT] || now >= (repT.lt || 0))) { repT.lt = now + 140; gat(-1); }
        if (est['b' + B.RT] && (!prev['b' + B.RT] || now >= (repT.rt || 0))) { repT.rt = now + 140; gat(1); }
        // Stick derecho: puntero libre
        let stickPag = false;   // GP_CFG.stickDerecho(rx, ry): la página puede usar el stick derecho (p. ej. recorrer un mapa)
        if (Math.hypot(rx, ry) > DZ_R) { const c = CFG(); try { stickPag = !!(c.stickDerecho && c.stickDerecho(rx, ry)); } catch (e) {} if (stickPag) dibujarAnillo(); }
        if (!stickPag && Math.hypot(rx, ry) > DZ_R) {
          if (!modoPuntero) {
            modoPuntero = true; ring.style.display = 'none'; marcar(null);
            if (foco && foco.isConnected) { const [x, y] = centro(foco); px = x; py = y; } else { px = vw() / 2; py = vh() / 2; }
          }
          const [sx, sy] = aPantalla(rx, ry), v = 11;
          px = Math.min(Math.max(px + sx * v, 0), vw() - 1); py = Math.min(Math.max(py + sy * v, 0), vh() - 1);
          ptr.style.display = 'block'; ponerPuntero();
        }
      }
      prev = est;
    }
    requestAnimationFrame(bucle);
  }
  addEventListener('gamepadconnected', () => { if (!bucle._on) { bucle._on = true; requestAnimationFrame(bucle); } });
  // Algunos navegadores no avisan "gamepadconnected" si el control ya estaba conectado
  if (navigator.getGamepads && [...navigator.getGamepads()].some(Boolean)) { bucle._on = true; requestAnimationFrame(bucle); }

  window.GP = { activo: () => activo, vibrar, parar, enfocar, valido, foco: () => foco, refrescarHud: pintarHud, teclado: OSK };
})();

// v492 · Barras de desplazamiento con el estilo del juego (antes salía la barra genérica de Windows en el Distrito,
//        la pausa, las actividades…). Se inyecta aquí porque este archivo lo cargan casi todas las pantallas.
//        · En todas partes: barra delgada dorada sobre azul noche (propiedades estándar; las que una pantalla ya
//          define —p. ej. barras ocultas con scrollbar-width:none— se respetan porque son más específicas).
//        · En la pausa y en las actividades del Distrito: barra completa con degradado y brillo (-webkit-). En Chrome
//          nuevo las propiedades estándar anulan a las -webkit-, por eso ahí se regresan a "auto".
(function () {
  if (document.getElementById('chhBarras')) return;
  const st = document.createElement('style'); st.id = 'chhBarras';
  const A = '#mpCu,#mpCu *,.nxm,.nxm *';
  const sel = s => A.split(',').map(x => x + s).join(',');
  st.textContent = `
*{scrollbar-width:thin;scrollbar-color:#f0a52c rgba(9,18,48,.92)}
${A}{scrollbar-width:auto;scrollbar-color:auto}
${sel('::-webkit-scrollbar')}{width:11px;height:11px}
${sel('::-webkit-scrollbar-track')}{background:linear-gradient(90deg,rgba(4,10,30,.85),rgba(14,30,80,.75) 50%,rgba(4,10,30,.85));border-radius:8px;box-shadow:inset 0 0 0 1px rgba(54,104,170,.45)}
${sel('::-webkit-scrollbar-thumb')}{border-radius:8px;border:2px solid rgba(4,10,30,.95);background:linear-gradient(90deg,#c97a10,#ffd166 45%,#f5a623 70%,#b86a08);box-shadow:inset 0 0 0 1px rgba(255,243,196,.35),0 0 8px rgba(245,166,35,.45)}
${sel('::-webkit-scrollbar-thumb:horizontal')}{background:linear-gradient(180deg,#c97a10,#ffd166 45%,#f5a623 70%,#b86a08)}
${sel('::-webkit-scrollbar-thumb:hover')}{background:linear-gradient(90deg,#e08f1c,#fff0c0 45%,#ffc14d 70%,#cf7a10)}
${sel('::-webkit-scrollbar-thumb:active')}{background:linear-gradient(90deg,#1a8fb5,#bdf3ff 45%,#36d6ff 70%,#1a8fb5)}
${sel('::-webkit-scrollbar-button')}{display:none;width:0;height:0}
${sel('::-webkit-scrollbar-corner')}{background:transparent}`;
  (document.head || document.documentElement).appendChild(st);
})();
