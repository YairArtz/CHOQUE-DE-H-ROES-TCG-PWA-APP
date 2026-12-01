/* NEXOTLÁN 475 · Actividades del Distrito: encargos diarios, títulos y servicios de Taberna y Taller.
   Corre dentro de Modo Aventura (comparte S, SLOT, leerSlots, nubeSlot…). Todas las recompensas son monedas
   azules de aventura y se guardan igual que la Academia: escritura local + sincronización normal de la partida. */
'use strict';
const NX_ACT_V='483a';
const NX_ACT_MISIONES=[
 {id:'academia',txt:'Completa una prueba de la Academia',premio:5},
 {id:'ojo',txt:'Termina una ronda de Ojo Certero en la Academia',premio:5},
 {id:'memoria',txt:'Completa una partida de Memoria en la Taberna',premio:5},
 {id:'reliquia',txt:'Restaura una reliquia en el Taller',premio:5},
 {id:'expediente',txt:'Cierra una investigación en el Archivo de los Ancestros',premio:5},
 {id:'choque',txt:'Participa en un Choque amistoso en la Arena',premio:10}];
const NX_ACT_TITULOS=[
 {id:'estudiante',nombre:'Estudiante del Nexo',req:'Completa 3 pruebas de la Academia',k:'pruebas',meta:3},
 {id:'sabio',nombre:'Sabio del Multiverso',req:'Obtén 5/5 en 3 pruebas de la Academia',k:'perfectas',meta:3},
 {id:'ojo',nombre:'Ojo Certero',req:'Identifica 25 cartas por su fragmento',k:'ojo_aciertos',meta:25},
 {id:'memoria',nombre:'Maestro de la Memoria',req:'Completa 10 partidas de Memoria',k:'memoria',meta:10},
 {id:'restaurador',nombre:'Restaurador de Reliquias',req:'Restaura 10 reliquias',k:'reliquias',meta:10},
 {id:'investigador',nombre:'Investigador Multiversal',req:'Resuelve 20 expedientes en el Archivo',k:'expedientes',meta:20},
 {id:'campeon',nombre:'Campeón Convergente',req:'Participa en 10 Choques amistosos',k:'choques',meta:10},
 {id:'constante',nombre:'Constancia Heroica',req:'Completa todos los encargos del día en 5 días',k:'dias_completos',meta:5}];
const NX_ACT_SERVICIOS={
 taberna:{js:'social/taberna/memoria-r22.js',global:'NXMemoria',pos:[21,5.4,-13.1],evento:'memoria',premioId:'memoria'},
 atelier:{js:'social/reliquias/rompecabezas-r22.js',global:'NXReliquias',pos:[69,21.6,-78.1],evento:'reliquia',premioId:'reliquia',expansion:'ancestros'},
 archivo_verde:{js:'social/archivo/expediente-r23.js',global:'NXExpediente',pos:[-110,21.6,-114.6],evento:'expediente',premioId:'expediente'}};      // v483
let NX_ACT_ACTIVA=null,NX_ACT_CARGA=null,NX_ACT_IMPORTANDO=false;

function nxActFecha(d=new Date()){const p=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Mexico_City',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(d).reduce((r,x)=>(r[x.type]=x.value,r),{});return `${p.year}-${p.month}-${p.day}`;}
function nxActEstado(){const r=S?.distrito_act;return r&&typeof r==='object'&&!Array.isArray(r)?r:{};}
function nxActHoy(e=nxActEstado()){const hoy=nxActFecha();return e.dia===hoy?(e.hechas||{}):{};}
function nxActAutorizado(){return !!(NX_CIUD_SESSION&&S&&S===NX_R14_PARTIDA&&SLOT===NX_R14_SLOT&&!DEMO&&!EDITOR&&nxSocialHabilitado()&&NX_SOCIAL_ACCESO?.auth?.currentUser?.uid===nxSocialId());}
function nxActCargarScript1(url){return new Promise((resolve,reject)=>{const e=document.createElement('script');let t;const fin=err=>{clearTimeout(t);e.onload=e.onerror=null;if(err){e.remove();reject(err)}else resolve()};e.onload=()=>fin();e.onerror=()=>fin(Error('No se pudo cargar '+url));e.src=url;t=setTimeout(()=>fin(Error('Tiempo de carga excedido')),9000);document.head.appendChild(e)});}
async function nxActCargarScript(url){try{await nxActCargarScript1(url)}catch(e){await nxSocialEspera(400);await nxActCargarScript1(url+(url.includes('?')?'&':'?')+'r='+Date.now())}}
function nxActCargarCss(){if(document.getElementById('nxActEstilo'))return Promise.resolve();return new Promise((resolve,reject)=>{const l=document.createElement('link');l.rel='stylesheet';l.id='nxActEstilo';l.href='social/compartido/marco-r22.css?v='+NX_ACT_V;const t=setTimeout(()=>reject(Error('Estilos no disponibles')),9000);l.onload=()=>{clearTimeout(t);resolve()};l.onerror=()=>{clearTimeout(t);l.remove();reject(Error('Estilos no disponibles'))};document.head.appendChild(l)});}
function nxActTituloNombre(){return String(nxActEstado().titulo_nombre||'').slice(0,32);}
function nxActHud(){try{const h=$('hMon');if(h)h.innerHTML='<i class="mn"></i> '+(S.monedas||0);nxSocialHud()}catch(e){}}

// Guarda un cambio del registro y, si corresponde, abona monedas. mut(e) modifica una copia y devuelve las monedas a abonar.
function nxActGuardar(mut){
 if(!nxActAutorizado())return {ok:false,txt:'Sesión terminada. No se guardó el resultado.'};
 const ant=S.distrito_act,mon=S.monedas,u=S.u;
 try{
  const slots=leerSlots();const stored=slots[SLOT];
  if(stored&&Number(stored.u)>Number(S.u))return {ok:false,txt:'Hay una partida más reciente. Vuelve a cargar tu progreso.'};
  const e=JSON.parse(JSON.stringify(nxActEstado()));const extra=Math.max(0,Math.floor(Number(mut(e))||0));
  const saldo=Number(mon||0);if(!Number.isSafeInteger(saldo)||saldo<0||saldo>Number.MAX_SAFE_INTEGER-extra)return {ok:false,txt:'No se pudo validar el saldo.'};
  S.distrito_act=e;S.monedas=saldo+extra;S.u=Date.now();slots[SLOT]=S;localStorage.setItem(SLOTS_KEY,JSON.stringify(slots));
  try{if(!window.CHH_STEAM&&typeof nubeSlot==='function')nubeSlot(SLOT,S)}catch(_){}
  nxActHud();if(extra&&!MUTE)try{sonMonedas()}catch(_){}
  return {ok:true,extra,e};
 }catch(err){if(ant===undefined)delete S.distrito_act;else S.distrito_act=ant;S.monedas=mon;S.u=u;return {ok:false,txt:'No se pudo guardar. No se abonaron monedas.'};}
}

// Registra una actividad terminada: contadores de títulos, encargo del día y premio diario de la actividad (si aplica).
// datos: {perfecta, aciertos, premio, premioId}. Devuelve {ok, txt, monedas}.
function nxActRegistrar(evento,datos={}){
 const hoy=nxActFecha();let msgMision='',premioAct=0,nuevos=[],completo=false;
 const r=nxActGuardar(e=>{
  e.cont=e.cont&&typeof e.cont==='object'?e.cont:{};e.premios=e.premios&&typeof e.premios==='object'?e.premios:{};
  if(e.dia!==hoy){e.dia=hoy;e.hechas={};e.completo=false;}
  e.hechas=e.hechas||{};
  const antes=NX_ACT_TITULOS.filter(t=>(Number(e.cont[t.k])||0)>=t.meta).map(t=>t.id);
  const inc=(k,n=1)=>{e.cont[k]=(Number(e.cont[k])||0)+n};
  if(evento==='academia'){inc('pruebas');if(datos.perfecta)inc('perfectas')}
  else if(evento==='ojo'){inc('ojo_aciertos',Math.max(0,Math.min(10,Number(datos.aciertos)||0)));if((Number(datos.racha)||0)>(Number(e.cont.ojo_racha)||0))e.cont.ojo_racha=Number(datos.racha)}
  else if(evento==='memoria')inc('memoria');
  else if(evento==='reliquia')inc('reliquias');
  else if(evento==='expediente')inc('expedientes',Math.max(0,Math.min(5,Number(datos.aciertos)||0)));
  else if(evento==='choque')inc('choques');
  let monedas=0;
  const m=NX_ACT_MISIONES.find(x=>x.id===evento);
  if(m&&!e.hechas[evento]){e.hechas[evento]=1;monedas+=m.premio;msgMision=`Encargo cumplido: +${m.premio}`;}
  if(!e.completo&&NX_ACT_MISIONES.every(x=>e.hechas[x.id])){e.completo=true;inc('dias_completos');completo=true;}
  const pid=datos.premioId;
  if(pid&&Number.isInteger(datos.premio)&&datos.premio>0&&datos.premio<=15&&e.premios[pid]!==hoy){e.premios[pid]=hoy;premioAct=datos.premio;monedas+=premioAct;}
  nuevos=NX_ACT_TITULOS.filter(t=>(Number(e.cont[t.k])||0)>=t.meta&&!antes.includes(t.id));
  if(nuevos.length&&!e.titulo){e.titulo=nuevos[0].id;e.titulo_nombre=nuevos[0].nombre;}
  return monedas;
 });
 if(!r.ok)return {ok:false,txt:r.txt,monedas:0};
 const partes=[];if(premioAct)partes.push(`+${premioAct} monedas por la partida`);if(msgMision)partes.push(msgMision);
 if(!partes.length)partes.push(datos.premioId?'Práctica completada · sin recompensa adicional hoy.':'Progreso guardado.');
 try{if(msgMision)toast('📜 '+msgMision+' monedas');nuevos.forEach(t=>toast('🏅 Nuevo título: '+t.nombre));if(completo)toast('✦ ¡Completaste todos los encargos de hoy!')}catch(_){}
 return {ok:true,txt:partes.join(' · '),monedas:r.extra};
}
function nxActPremioDisponible(id){const e=nxActEstado();return nxActAutorizado()&&(e.premios||{})[id]!==nxActFecha();}
function nxActElegirTitulo(id){
 const t=NX_ACT_TITULOS.find(x=>x.id===id);const e=nxActEstado();
 if(id&&(!t||(Number((e.cont||{})[t.k])||0)<t.meta))return false;
 const r=nxActGuardar(x=>{x.titulo=id||'';x.titulo_nombre=t?t.nombre:'';return 0});return r.ok;
}

// v476 · Reliquias: ilustraciones de una expansión concreta (ANCESTROS, la primera del juego) tomadas de la galería.
// Solo se muestran como arte, no se regalan; aun así se excluye Ateotl y los avisos/banners.
function nxActCartasExp(exp,n){
 const out=[],vistos=new Set();
 try{for(const g of Object.values(GALI)){if(!g||g.expansion!==exp)continue;const t=String(g.tipo||'').toUpperCase(),nom=String(g.nombre||'');
  if(!nom||/BANNER/.test(t)||/AGOTADA|ateotl/i.test(nom)||vistos.has(nom))continue;const img=galPath(g.ampliada||g.miniatura);if(!img)continue;vistos.add(nom);out.push({id:String(g.id),nombre:nom,tipo:t,img});}}catch(e){console.warn('Actividades: galería',e)}
 for(let i=out.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[out[i],out[j]]=[out[j],out[i]];}
 return out.length?out.slice(0,n):nxActCartas(n);
}
// Cartas para los minijuegos: solo premiables (sin Ateotl, BOSS ni expansiones prohibidas), personaje o amalgama.
function nxActCartas(n){
 const vistos=new Set(),out=[];
 try{for(const id of Object.keys(CARD)){const c=CARD[id];if(!c||!(c.tipo==='pj'||c.tipo==='amalgama'))continue;if(typeof premiable==='function'&&!premiable(id))continue;
  const nom=String(c.nombre||'');if(!nom||/ateotl/i.test(nom)||vistos.has(nom))continue;const img=cartaImg(id,true);if(!img)continue;vistos.add(nom);out.push({id,nombre:nom,tipo:c.tipo,img});}}catch(e){console.warn('Actividades: catálogo',e)}
 for(let i=out.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[out[i],out[j]]=[out[j],out[i]];}
 return out.slice(0,n);
}

// v483 · Datos de una carta para las pistas del Archivo (sin el nombre; la página del juego los tiene en CARD/GALI)
function nxActDatos(id){
 const c=CARD[id];if(!c)return {};
 let exp='';try{const g=GALI[String(c.galeriaId||'')];exp=String((g&&g.expansion)||c.expansion||'')}catch(_){}
 exp=exp.replace(/^sobre_/,'').replace(/_/g,' ').trim();exp=exp?exp.replace(/\b\w/g,x=>x.toUpperCase()):'';
 const rz={comun:'común',poco_comun:'poco común',rara:'rara',foil:'foil',foil_poco_comun:'foil poco común',secreta:'secreta'};
 return {tipo:c.tipo,rareza:rz[c.rareza]||'',coste:c.coste,fue:c.fue,res:c.res,cor:c.cor,imp:c.imp,texto:String(c.texto||''),invitado:!!c.invitado,expansion:exp,alias:Array.isArray(c.alias)?c.alias:[]};
}
function nxActSonido(t){try{if(MUTE)return;
 if(t==='victoria'){nxSocialSon('aceptar');setTimeout(()=>{try{sonMonedas()}catch(_){}},260);nxSocialVib(220,.6);return}
 if(t==='monedas'){sonMonedas();return}
 nxSocialSon(t==='par'?'abrir':t==='pieza'?'aceptar':'mover');if(t==='par')nxSocialVib(40,.3);}catch(_){}}
function nxActCerrar(){if(NX_ACT_ACTIVA){try{NX_ACT_ACTIVA.cerrar()}catch(_){}NX_ACT_ACTIVA=null;}NX_ACT_CARGA=null;}
async function nxActAbrir(id,m){
 const cfg=NX_ACT_SERVICIOS[id];if(!cfg||NX_ACT_CARGA||NX_ACT_ACTIVA||NX_ACT_IMPORTANDO)return;if(!nxActAutorizado()){toast('🔒 Actividad: la sesión del Distrito no está autorizada. Sal y vuelve a entrar.');return}
 const p=m?.pos;if(!Array.isArray(p)||p.length!==3||!p.every(Number.isFinite)||Math.abs(p[1]-cfg.pos[1])>1.2||Math.hypot(p[0]-cfg.pos[0],p[2]-cfg.pos[2])>4.5){console.warn('Actividad: posición fuera de rango',id,p);toast('Acércate un poco más al mostrador.');return}
 const session=NX_CIUD_SESSION,partida=S;NX_CIUD_RETORNO=p.slice();NX_CIUD_SERVICIO=id;NX_CIUD_SUSPENDIDO=false;
 const c=nxSocialInicioCarga('servicio');NX_ACT_CARGA=c;window.nxSocialCargaLigera?.(c);nxSocialMostrarCarga();session.send({tipo:'servicio_suspend'});
 try{
  const limite=Date.now()+2500;while(!NX_CIUD_SUSPENDIDO&&Date.now()<limite&&NX_CIUD_CARGA===c)await nxSocialEspera(25);
  if(NX_CIUD_CARGA!==c)return;if(!NX_CIUD_SUSPENDIDO)throw Error('La escena no confirmó la pausa');
  try{await nxActCargarCss()}catch(e){console.warn('Actividad: estilos',e)}      // sin estilos la actividad sigue funcionando
  if(!window.NXMarco)await nxActCargarScript('social/compartido/marco-r22.js?v='+NX_ACT_V);
  if(window[cfg.global]?.UI!==NX_ACT_V)await nxActCargarScript(cfg.js+'?v='+NX_ACT_V);
  if(NX_CIUD_CARGA!==c||NX_CIUD_SESSION!==session)return;if(S!==partida||!nxActAutorizado())throw Error('Sesión cambiada');
  const fuente=n=>cfg.expansion?nxActCartasExp(cfg.expansion,n):nxActCartas(n);
  const muestras=fuente(4).map(x=>x.img);
  NX_ACT_ACTIVA=window[cfg.global].montar(document.getElementById('stage'),{
   estado:()=>nxActPremioDisponible(cfg.premioId),
   cartas:n=>fuente(n),muestra:k=>muestras[k]||'',trato:()=>{try{return esHeroina()?'Heroína':'Héroe'}catch(_){return 'Héroe'}},
   sonido:nxActSonido,
   datos:nxActDatos,
   finalizar:async d=>{if(!NX_ACT_ACTIVA||NX_CIUD_SERVICIO!==id)return {ok:false,txt:'Sesión terminada.'};return nxActRegistrar(cfg.evento,{premioId:cfg.premioId,premio:Number(d?.premio)||0,aciertos:Number(d?.aciertos)||0});},
   salir:()=>{if(NX_CIUD_SERVICIO===id&&NX_CIUD_RETORNO)nxSocialRegreso();}});
  NX_ACT_CARGA=null;await nxSocialTerminarCarga(false);
 }catch(e){console.warn('Actividad del Distrito',e);NX_ACT_CARGA=null;if(NX_CIUD_SESSION===session&&NX_CIUD_SERVICIO===id&&NX_CIUD_RETORNO){nxSocialRegreso();toast('Actividad no disponible ('+String(e?.message||e).slice(0,80)+'). Intenta nuevamente.');}}
}

// Panel de PROGRESO del menú de pausa: encargos del día y títulos.
function nxActPintarProgreso(host){
 if(!host||!S)return;const e=nxActEstado(),h=nxActHoy(e),cont=e.cont||{};
 const hechas=NX_ACT_MISIONES.filter(m=>h[m.id]).length,total=NX_ACT_MISIONES.reduce((a,m)=>a+m.premio,0),ganado=NX_ACT_MISIONES.reduce((a,m)=>a+(h[m.id]?m.premio:0),0);
 const esc2=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 host.innerHTML=`<div class="mp-sub">ENCARGOS DEL DÍA · ${hechas}/${NX_ACT_MISIONES.length} · <i class="mn"></i> ${ganado}/${total}</div>
 <div class="nx-act-lista">${NX_ACT_MISIONES.map(m=>`<div class="nx-act-mis${h[m.id]?' ok':''}"><b>${h[m.id]?'✔':'◇'}</b><span>${esc2(m.txt)}</span><em><i class="mn"></i> ${m.premio}</em></div>`).join('')}</div>
 <div class="mp-sub">TÍTULOS · se muestran en tu ficha del Distrito</div>
 <div class="nx-act-tit">${NX_ACT_TITULOS.map(t=>{const v=Math.min(t.meta,Number(cont[t.k])||0),ok=v>=t.meta,on=e.titulo===t.id;return `<button class="nx-act-t${ok?' ok':''}${on?' on':''}" data-tit="${t.id}" ${ok?'':'disabled'}><b>${esc2(t.nombre)}</b><small>${ok?(on?'EN USO':'ELEGIR'):esc2(t.req)}</small><span class="nx-act-bar"><i style="width:${v/t.meta*100}%"></i></span><em>${v}/${t.meta}</em></button>`}).join('')}</div>`;
 host.querySelectorAll('[data-tit]').forEach(b=>b.onclick=()=>{const id=b.dataset.tit;const act=nxActEstado().titulo===id;if(nxActElegirTitulo(act?'':id)){nxActPintarProgreso(host);try{toast(act?'Título retirado':'🏅 Título en uso: '+NX_ACT_TITULOS.find(t=>t.id===id).nombre)}catch(_){}}});
}
(function(){if(document.getElementById('nxActPausaEstilo'))return;const s=document.createElement('style');s.id='nxActPausaEstilo';s.textContent=`
#mPausa .nx-act-lista{display:grid;gap:5px;margin:4px 0 12px}
#mPausa .nx-act-mis{display:grid;grid-template-columns:22px 1fr auto;align-items:center;gap:8px;padding:7px 10px;background:rgba(8,17,42,.65);border-left:3px solid #36d6ff;font:600 clamp(12px,1.3vw,15px) Rajdhani,system-ui,sans-serif;color:#dbe6ff}
#mPausa .nx-act-mis b{color:#36d6ff;font-size:14px}#mPausa .nx-act-mis em{font:700 11px Orbitron,monospace;color:#ffd166;font-style:normal;white-space:nowrap}
#mPausa .nx-act-mis.ok{border-left-color:#2ee59d;color:#a9f5d4}#mPausa .nx-act-mis.ok b{color:#2ee59d}#mPausa .nx-act-mis.ok span{text-decoration:line-through;opacity:.8}
#mPausa .nx-act-tit{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:6px;margin:4px 0 12px}
#mPausa .nx-act-t{position:relative;display:grid;gap:3px;text-align:left;padding:8px 10px 8px;min-height:64px;background:rgba(8,17,42,.65);border:1px solid rgba(70,120,200,.4);color:#8ea3c4;cursor:default}
#mPausa .nx-act-t b{font:700 12px Orbitron,monospace;letter-spacing:.04em}#mPausa .nx-act-t small{font:600 12px Rajdhani,system-ui,sans-serif;opacity:.9}
#mPausa .nx-act-t em{position:absolute;right:8px;bottom:5px;font:700 10px Orbitron,monospace;font-style:normal;opacity:.8}
#mPausa .nx-act-bar{height:4px;background:#22355f;margin-right:40px}#mPausa .nx-act-bar i{display:block;height:100%;background:linear-gradient(90deg,#36d6ff,#f5a623)}
#mPausa .nx-act-t.ok{color:#eef2ff;border-color:rgba(245,166,35,.6);cursor:pointer}#mPausa .nx-act-t.ok b{color:#ffd166}
#mPausa .nx-act-t.on{background:linear-gradient(110deg,rgba(245,166,35,.25),rgba(8,17,42,.7));border-color:#ffd166;box-shadow:inset 3px 0 0 #ffd166}`;document.head.appendChild(s);})();
window.nxActSonido=nxActSonido;window.nxActRegistrar=nxActRegistrar;window.nxActAbrir=nxActAbrir;window.nxActCerrar=nxActCerrar;window.nxActPintarProgreso=nxActPintarProgreso;window.nxActCartas=nxActCartas;window.nxActPremioDisponible=nxActPremioDisponible;
