/* NEXOTLÁN 489 · Archivo de los Ancestros · Códice de Héroes y Galería de portadas.
   CÓDICE: biografías de los héroes; cada ficha se desbloquea al tener cualquier versión de su carta en el cofre.
   GALERÍA: portadas de cómic por serie (15 escondidas en el Distrito y 8 de premio), con logros que pagan monedas.
   Los datos vienen de actividades-r27.js (api.archivo): codice.txt + NX_PORTADAS. */
(function(root){'use strict';
const UI='490a';
const DECO=['koatl1','cristal1','koatl_conv','xiuh1','fatima','meteorix30','codices1','bb6','kokoro','twoqueens'];
function montar(host,api){
  const M=root.NXMarco.crear(host,{titulo:'ARCHIVO DE LOS ANCESTROS',sub:'DISTRITO CONVERGENTE',clase:'archivo',salir:api.salir});
  const {node,btn,panel,focus,hud}=M;
  let D=null,uni=0,tabFoco=null;
  const barra=(v,t,cls='')=>{const b=node('div','arc-bar '+cls);const i=node('i');i.style.width=(t?v/t*100:0)+'%';b.append(i);return b;};
  const hudDe=(pares)=>{hud.replaceChildren();pares.forEach(([a,b])=>{const s=node('span','',a);s.append(node('b','',b));hud.append(s)})};
  async function datos(){D=await api.archivo();return D;}
  function muro(p){
    const m=node('div','arc-muro');m.setAttribute('aria-hidden','true');
    DECO.forEach((id,i)=>{const c=node('i');c.style.backgroundImage=`url("social/portadas/${id}.webp")`;c.style.setProperty('--r',((i%2?1:-1)*(3+i%3*2))+'deg');m.append(c)});p.prepend(m);
  }
  // ── Portada del Archivo ──
  function inicio(){
    M.setNav(null);hudDe([['BIOGRAFÍAS',`${D.abiertas}/${D.total}`],['PORTADAS',`${D.n}/${D.portadas.length}`]]);
    const p=panel('nxm-dos arc-inicio');muro(p);
    const izq=node('div','nxm-col'),der=node('div','nxm-col');
    const t1=node('div','arc-tomo codice');const i1=node('div','arc-tomo-ic');i1.append(node('span','','✦'));
    const c1=node('div','arc-tomo-tx');c1.append(node('small','','TOMO I'),node('b','','CÓDICE DE HÉROES'),node('p','','Biografías de los héroes de Choque de Héroes. Consigue la carta de un personaje para leer su historia.'),barra(D.abiertas,D.total),node('em','',`${D.abiertas} de ${D.total} biografías`));
    const b1=btn('ABRIR CÓDICE',()=>codice(),true);c1.append(b1);t1.append(i1,c1);
    const t2=node('div','arc-tomo galeria');const i2=node('div','arc-tomo-ic arc-mini');
    const ult=D.portadas.filter(x=>x.tengo).slice(-3);
    if(ult.length)ult.forEach(x=>{const c=node('i');c.style.backgroundImage=`url("${x.img}")`;i2.append(c)});else i2.append(node('span','','?'));
    const c2=node('div','arc-tomo-tx');c2.append(node('small','','TOMO II'),node('b','','GALERÍA DE PORTADAS'),node('p','','Portadas de los cómics del Multiverso. Algunas están escondidas por el Distrito; otras se ganan en las actividades.'),barra(D.n,D.portadas.length,'oro'),node('em','',`${D.n} de ${D.portadas.length} portadas`));
    c2.append(btn('VER GALERÍA',()=>galeria(),true));t2.append(i2,c2);
    izq.append(t1,t2);
    der.append(node('div','nxm-badge','EL ARCHIVISTA'),node('h2','',`La memoria del Multiverso, ${api.trato()}`),
      node('p','','Cada héroe que conoces deja una huella en este Archivo. Reúne sus cartas para despertar sus historias y busca las portadas que se perdieron entre las calles del Distrito.'));
    const inf=node('div','nxm-info');inf.append(node('strong','','PISTA'),node('p','','Las portadas brillan y giran en lugares apartados. Explora rincones, interiores y las zonas más altas: no están en los techos.'));der.append(inf);
    const acc=node('div','nxm-actions');acc.append(btn('VOLVER AL DISTRITO',M.salir));der.append(acc);
    p.append(izq,der);focus(b1);
  }
  // ── Códice de Héroes ──
  function codice(foco){
    M.setNav(null);
    const u=D.universos[uni];hudDe([['BIOGRAFÍAS',`${D.abiertas}/${D.total}`]]);
    const p=panel('arc-codice');
    const cab=node('div','arc-cab');cab.append(node('div','nxm-badge','CÓDICE DE HÉROES'),node('div','arc-cred',u.c));p.append(cab);
    const tabs=node('div','arc-tabs');
    D.universos.forEach((x,i)=>{const ok=x.fichas.filter(f=>f.ok).length;const b=btn(`${x.n}`,()=>{if(uni===i)return;uni=i;codice('tab')});b.classList.add('arc-tab');if(i===uni)b.classList.add('on');
      b.append(node('em','',`${ok}/${x.fichas.length}`));b.dataset.i=i;tabs.append(b)});
    p.append(tabs);
    const grid=node('div','arc-fichas');
    u.fichas.forEach((f,i)=>{
      const b=node('button','arc-ficha'+(f.ok?'':' cerrada'));b.type='button';b.dataset.i=i;
      const im=node('span','arc-ficha-img');if(f.ok)im.style.backgroundImage=`url("${f.img}")`;else im.append(node('i','','?'));
      b.append(im,node('b','',f.ok?f.n:'???'),node('small','',f.ok?(f.versiones>1?`${f.versiones} versiones`:'1 versión'):'BLOQUEADA'));
      b.onclick=()=>{if(f.ok){api.sonido?.('pieza');ficha(f,i)}else{nota.textContent='Consigue cualquier versión de su carta (en Choques, sobres o la Fundición) para leer su historia.';nota.classList.add('ver');}};
      grid.append(b);});
    p.append(grid);
    const nota=node('p','arc-nota','Selecciona un héroe para leer su biografía.');p.append(nota);
    const acc=node('div','nxm-actions');const v=btn('VOLVER AL ARCHIVO',inicio);acc.append(v);p.append(acc);
    const f=foco==='tab'?tabs.querySelector('.on'):foco!=null?grid.querySelector(`[data-i="${foco}"]`):null;
    focus(f||grid.querySelector('.arc-ficha:not(.cerrada)')||tabs.querySelector('.on'));
    try{tabs.querySelector('.on')?.scrollIntoView({inline:'center',block:'nearest'})}catch(_){}
  }
  function ficha(f,i){
    const u=D.universos[uni];let k=0;
    const p=panel('nxm-dos arc-bio');
    const izq=node('div','nxm-col arc-bio-carta'),der=node('div','nxm-col');
    const c=node('div','arc-carta');c.style.backgroundImage=`url("${f.todas[0].img}")`;c.append(node('i','arc-brillo'));izq.append(c);
    const ver=node('div','arc-ver');
    if(f.todas.length>1){const nm=node('small','',f.todas[0].nombre);
      const mover=d=>{k=(k+d+f.todas.length)%f.todas.length;c.style.backgroundImage=`url("${f.todas[k].img}")`;nm.textContent=f.todas[k].nombre;c.classList.remove('cambia');void c.offsetWidth;c.classList.add('cambia');};
      const a=btn('◀',()=>mover(-1));const b=btn('▶',()=>mover(1));a.classList.add('arc-flecha');b.classList.add('arc-flecha');ver.append(a,nm,b);}
    else ver.append(node('small','',f.todas[0].nombre));
    izq.append(ver);
    der.append(node('div','nxm-badge',u.n.toUpperCase()),node('h2','',f.n),node('div','arc-cred',u.c));
    const txt=node('div','arc-texto');f.bio.forEach(l=>txt.append(node('p','',l)));der.append(txt);
    const met=node('div','arc-datos');met.append(node('span','',`VERSIONES EN TU COFRE · ${f.versiones}`),node('span','',`COPIAS · ${f.copias}`));der.append(met);
    const acc=node('div','nxm-actions');const v=btn('VOLVER AL CÓDICE',()=>codice(i),true);acc.append(v);der.append(acc);
    p.append(izq,der);focus(v);
  }
  // ── Galería de portadas ──
  function galeria(foco){
    M.setNav(null);hudDe([['PORTADAS',`${D.n}/${D.portadas.length}`]]);
    const p=panel('arc-galeria');
    const cab=node('div','arc-gcab');
    const tot=node('div','arc-total');tot.append(node('div','nxm-badge','GALERÍA DE PORTADAS'),node('strong','',`${D.n} / ${D.portadas.length}`),barra(D.n,D.portadas.length,'oro grande'));
    const lg=node('div','arc-logros');
    D.logros.forEach(l=>{const e=node('div','arc-logro'+(l.cobrado?' hecho':l.listo?' listo':''));e.append(node('b','',l.txt),node('small','',`+${l.premio} monedas`));
      if(l.listo&&!l.cobrado){const c=btn('COBRAR',()=>cobrar(l.id,c),true);c.classList.add('arc-cobrar');e.append(c);}else e.append(node('em','',l.cobrado?'✔ COBRADO':`${Math.min(D.n,l.n)}/${l.n}`));lg.append(e)});
    cab.append(tot,lg);p.append(cab);
    const cuerpo=node('div','arc-series');
    D.series.forEach(s=>{
      const sec=node('section','arc-serie'+(s.tengo===s.total?' completa':''));
      const h=node('div','arc-sh');h.append(node('b','',s.n),barra(s.tengo,s.total),node('em','',`${s.tengo}/${s.total}`));
      if(s.tengo===s.total&&!s.cobrado){const c=btn('+15',()=>cobrar('s_'+s.id,c),true);c.classList.add('arc-cobrar','mini');h.append(c);}
      else if(s.cobrado)h.append(node('small','arc-ok','✔ SERIE'));
      sec.append(h);
      const g=node('div','arc-portadas');
      D.portadas.filter(x=>x.g===s.id).forEach(x=>{
        const b=node('button','arc-port'+(x.tengo?'':' falta'));b.type='button';b.dataset.id=x.id;
        const im=node('span','arc-port-img');if(x.tengo)im.style.backgroundImage=`url("${x.img}")`;else im.append(node('i','','?'));
        b.append(im,node('b','',x.tengo?x.t:'Portada perdida'),node('small','',x.tengo?x.c:x.pista));
        b.onclick=()=>{if(x.tengo){api.sonido?.('pieza');visor(x)}};g.append(b);});
      sec.append(g);cuerpo.append(sec);});
    p.append(cuerpo);
    const acc=node('div','nxm-actions');const v=btn('VOLVER AL ARCHIVO',inicio);acc.append(v);p.append(acc);
    const fc=(foco&&p.querySelector(`[data-id="${foco}"]`))||p.querySelector('.arc-cobrar')||p.querySelector('.arc-port:not(.falta)')||v;focus(fc);
    if(!foco&&fc.classList.contains('arc-port'))cuerpo.scrollTop=0;      // que se vea la primera serie al entrar
  }
  async function cobrar(id,b){
    const r=D.cobrar(id);if(r.ok){api.sonido?.('monedas');M.monedas(b,r.monedas);}
    await datos();setTimeout(()=>{if(M.vivo())galeria()},r.ok?900:0);
  }
  function visor(x){
    const ov=node('div','arc-visor');ov.setAttribute('role','dialog');
    const f=node('div','arc-visor-f');const im=node('img');im.src=x.img;im.alt=x.t;f.append(im);
    const tx=node('div','arc-visor-tx');tx.append(node('div','nxm-badge',x.p?'ENCONTRADA EN EL DISTRITO':'PORTADA DE PREMIO'),node('h2','',x.t));
    if(x.s)tx.append(node('p','arc-sub',x.s));tx.append(node('p','arc-cred',x.c),node('p','arc-pista',x.p?`Estaba escondida en ${x.z}.`:`Premio: ${x.r[2]}.`));
    const c=btn('CERRAR',()=>{ov.remove();focus(M.el.querySelector(`[data-id="${x.id}"]`))},true);tx.append(c);
    ov.append(f,tx);M.el.append(ov);ov.addEventListener('pointerdown',e=>{if(e.target===ov){ov.remove();focus(M.el.querySelector(`[data-id="${x.id}"]`))}});focus(c);
  }
  // Carga inicial
  const pc=panel('arc-cargando');pc.append(node('p','','Abriendo el Archivo…'));
  datos().then(()=>{if(M.vivo())inicio()}).catch(e=>{console.warn('Archivo',e);if(!M.vivo())return;const p=panel('');p.append(node('h2','','El Archivo no está disponible'),node('p','','No se pudieron leer los registros. Intenta de nuevo más tarde.'));const a=btn('VOLVER AL DISTRITO',M.salir,true);p.append(a);focus(a)});
  return {cerrar:M.cerrar};
}
root.NXArchivo={UI,montar};
})(typeof window!=='undefined'?window:globalThis);
