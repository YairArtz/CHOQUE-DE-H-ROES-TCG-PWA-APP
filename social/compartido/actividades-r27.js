/* NEXOTLÁN 475 · Actividades del Distrito: encargos diarios, títulos y servicios de Taberna y Taller.
   Corre dentro de Modo Aventura (comparte S, SLOT, leerSlots, nubeSlot…). Todas las recompensas son monedas
   azules de aventura y se guardan igual que la Academia: escritura local + sincronización normal de la partida. */
'use strict';
const NX_ACT_V='490a';
const NX_ACT_MISIONES=[
 {id:'academia',txt:'Completa una prueba de la Academia',premio:5},
 {id:'ojo',txt:'Termina una ronda de Ojo Certero en la Academia',premio:5},
 {id:'memoria',txt:'Completa una partida de Memoria en la Taberna',premio:5},
 {id:'reliquia',txt:'Restaura una reliquia en el Taller',premio:5},
 {id:'temple',txt:'Templa una pieza en la Forja Dimensional',premio:5},
 {id:'choque',txt:'Participa en un Choque amistoso en la Arena',premio:10}];
const NX_ACT_TITULOS=[
 {id:'estudiante',nombre:'Estudiante del Nexo',req:'Completa 3 pruebas de la Academia',k:'pruebas',meta:3},
 {id:'sabio',nombre:'Sabio del Multiverso',req:'Obtén 5/5 en 3 pruebas de la Academia',k:'perfectas',meta:3},
 {id:'ojo',nombre:'Ojo Certero',req:'Identifica 25 cartas por su fragmento',k:'ojo_aciertos',meta:25},
 {id:'memoria',nombre:'Maestro de la Memoria',req:'Completa 10 partidas de Memoria',k:'memoria',meta:10},
 {id:'restaurador',nombre:'Restaurador de Reliquias',req:'Restaura 10 reliquias',k:'reliquias',meta:10},
 {id:'arcanista',nombre:'Arcanista del Distrito',req:'Abre los 5 sitios de cartas interactivas del Distrito',k:'sitios',meta:5},
 {id:'peregrino',nombre:'Peregrino del Distrito',req:'Enciende los 6 Altares de los Monjes',k:'altares',meta:6},
 {id:'coleccionista',nombre:'Coleccionista del Multiverso',req:'Reúne las 23 portadas de la Galería del Archivo',k:'portadas',meta:23},
 {id:'erudito',nombre:'Erudito del Códice',req:'Desbloquea 30 biografías del Códice de Héroes',k:'biografias',meta:30},
 {id:'herrero',nombre:'Maestro Herrero',req:'Templa 10 piezas en la Forja',k:'temples',meta:10},
 {id:'fundidor',nombre:'Alquimista de la Fundición',req:'Funde 10 cartas en la Forja',k:'fundiciones',meta:10},
 {id:'arcadero',nombre:'Leyenda del Arcade',req:'Vence 3 veces al jefe de Koatl en el Arcade Nexotlan',k:'arcade',meta:3},
 {id:'campeon',nombre:'Campeón Convergente',req:'Participa en 10 Choques amistosos',k:'choques',meta:10},
 {id:'constante',nombre:'Constancia Heroica',req:'Completa todos los encargos del día en 5 días',k:'dias_completos',meta:5}];
const NX_ACT_SERVICIOS={
 taberna:{js:'social/taberna/memoria-r22.js',global:'NXMemoria',pos:[21,5.4,-13.1],evento:'memoria',premioId:'memoria'},
 atelier:{js:'social/reliquias/rompecabezas-r22.js',global:'NXReliquias',pos:[69,21.6,-78.1],evento:'reliquia',premioId:'reliquia',expansion:'ancestros'},
 archivo_verde:{js:'social/archivo/archivo-r26.js',global:'NXArchivo',pos:[-110,21.6,-114.6],evento:'',premioId:''},      // v489 · Códice de Héroes y Galería de portadas
 posada:{js:'social/posada/posada-r24.js',global:'NXPosada',pos:[82,27,-130.1],evento:'',premioId:''},
 forja:{js:'social/forja/forja-r25.js',global:'NXForja',pos:[57.9,27,-119],evento:'temple',premioId:'temple'},
 arcade_koatl:{js:'social/arcades/arcade-r40.js',global:'NXArcade',pos:[116.5,16.2,-76.6],evento:'',premioId:'',juego:'koatl_lite'},
 arcade_mostro:{js:'social/arcades/arcade-r40.js',global:'NXArcade',pos:[127.5,16.2,-76.6],evento:'',premioId:'',juego:'mostroscopy'},
 arcade_dragon:{js:'social/arcades/arcade-r40.js',global:'NXArcade',pos:[116.5,16.2,-79.3],evento:'',premioId:'',juego:'vuelo_dragon'}};      // v506 · Vuelo de Dragón      // v502 · Mostroscopy      // v497 · Arcade Nexotlan (Lonja)      // v488 · Temple perfecto y fundición      // v487 · tablón semanal y sala de trofeos
// v492 · Encargos y retos solo de establecimientos ya abiertos en la Aventura (nxDistAbierto vive en social-nexotlan.js)
const NX_ACT_LUGAR={academia:'academia',ojo:'academia',memoria:'taberna',reliquia:'atelier',temple:'forja',choque:'arena',
 pruebas:'academia',ojo_aciertos:'academia',reliquias:'atelier',temples:'forja',choques:'arena'};
function nxActLugarAbierto(k){const l=NX_ACT_LUGAR[k];return !l||typeof nxDistAbierto!=='function'||nxDistAbierto(l)}
function nxActMisiones(){return NX_ACT_MISIONES.filter(m=>nxActLugarAbierto(m.id))}
let NX_ACT_ACTIVA=null,NX_ACT_CARGA=null,NX_ACT_IMPORTANDO=false;

function nxActFecha(d=new Date()){const p=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Mexico_City',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(d).reduce((r,x)=>(r[x.type]=x.value,r),{});return `${p.year}-${p.month}-${p.day}`;}
function nxActEstado(){const r=S?.distrito_act;return r&&typeof r==='object'&&!Array.isArray(r)?r:{};}
function nxActHoy(e=nxActEstado()){const hoy=nxActFecha();return e.dia===hoy?(e.hechas||{}):{};}
function nxActAutorizado(){return !!(NX_CIUD_SESSION&&S&&S===NX_R14_PARTIDA&&SLOT===NX_R14_SLOT&&!EDITOR&&nxSocialHabilitado()&&NX_SOCIAL_ACCESO?.auth?.currentUser?.uid===nxSocialId());}
function nxActCargarScript1(url){return new Promise((resolve,reject)=>{const e=document.createElement('script');let t;const fin=err=>{clearTimeout(t);e.onload=e.onerror=null;if(err){e.remove();reject(err)}else resolve()};e.onload=()=>fin();e.onerror=()=>fin(Error('No se pudo cargar '+url));e.src=url;t=setTimeout(()=>fin(Error('Tiempo de carga excedido')),25000);document.head.appendChild(e)});}
async function nxActCargarScript(url){try{await nxActCargarScript1(url)}catch(e){await nxSocialEspera(400);await nxActCargarScript1(url+(url.includes('?')?'&':'?')+'r='+Date.now())}}
function nxActCargarCss(){if(document.getElementById('nxActEstilo27'))return Promise.resolve();return new Promise((resolve,reject)=>{const l=document.createElement('link');l.rel='stylesheet';l.id='nxActEstilo27';l.href='social/compartido/marco-r27.css?v='+NX_ACT_V;const t=setTimeout(()=>reject(Error('Estilos no disponibles')),15000);l.onload=()=>{clearTimeout(t);resolve()};l.onerror=()=>{clearTimeout(t);l.remove();reject(Error('Estilos no disponibles'))};document.head.appendChild(l)});}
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
 const hoy=nxActFecha();let msgMision='',premioAct=0,nuevos=[],completo=false,bonoDesc=0;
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
  else if(evento==='temple'){inc('temples');if((Number(datos.puntos)||0)>=40)inc('temple_s');}
  else if(evento==='choque')inc('choques');
  let monedas=0;
  const m=nxActMisiones().find(x=>x.id===evento);
  if(m&&!e.hechas[evento]){e.hechas[evento]=1;monedas+=m.premio;msgMision=`Encargo cumplido: +${m.premio}`;}
  if(!e.completo&&nxActMisiones().every(x=>e.hechas[x.id])){e.completo=true;inc('dias_completos');completo=true;}
  const pid=datos.premioId;
  if(pid&&Number.isInteger(datos.premio)&&datos.premio>0&&datos.premio<=15&&e.premios[pid]!==hoy){e.premios[pid]=hoy;premioAct=datos.premio;monedas+=premioAct;
   if(e.descanso===hoy&&e.descanso_usado!==hoy){bonoDesc=Math.ceil(premioAct*.5);monedas+=bonoDesc;e.descanso_usado=hoy;}}      // v487 · bien descansado: +50 %
  nuevos=NX_ACT_TITULOS.filter(t=>(Number(e.cont[t.k])||0)>=t.meta&&!antes.includes(t.id));
  if(nuevos.length&&!e.titulo){e.titulo=nuevos[0].id;e.titulo_nombre=nuevos[0].nombre;}
  return monedas;
 });
 if(!r.ok)return {ok:false,txt:r.txt,monedas:0};
 const partes=[];if(premioAct)partes.push(`+${premioAct} monedas por la partida`);if(bonoDesc)partes.push(`+${bonoDesc} por haber descansado`);if(msgMision)partes.push(msgMision);
 if(!partes.length)partes.push(datos.premioId?'Práctica completada · sin recompensa adicional hoy.':'Progreso guardado.');
 try{if(msgMision)toast('📜 '+msgMision+' monedas');nuevos.forEach(t=>toast('🏅 Nuevo título: '+t.nombre));if(completo)toast('✦ ¡Completaste todos los encargos de hoy!')}catch(_){}
 setTimeout(nxActRevisarPortadas,900);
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
 try{for(const id of Object.keys(CARD)){const c=CARD[id];if(!c||!(c.tipo==='pj'||c.tipo==='amalgama'))continue;if(typeof premiable==='function'&&!premiable(id))continue;if(DEMO&&typeof esSecreta==='function'&&esSecreta(id))continue;      /* v492 · la demo no tiene Secretas */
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
   datos:nxActDatos,semanal:nxActSemanal,mudo:()=>{try{return !!MUTE}catch(_){return false}},fundibles:nxActFundibles,fundir:nxActFundir,archivo:nxActArchivo,cobrarSemanal:nxActCobrarSemanal,trofeos:nxActTrofeos,
   finalizar:async d=>{if(!NX_ACT_ACTIVA||NX_CIUD_SERVICIO!==id)return {ok:false,txt:'Sesión terminada.'};return nxActRegistrar(cfg.evento,{premioId:cfg.premioId,premio:Number(d?.premio)||0,aciertos:Number(d?.aciertos)||0,puntos:Number(d?.puntos)||0});},
   juego:cfg.juego||'',arcade:r=>NX_ACT_ACTIVA&&NX_CIUD_SERVICIO===id?nxActArcade(r,cfg.juego):{ok:false},
   salir:()=>{if(NX_CIUD_SERVICIO===id&&NX_CIUD_RETORNO)nxSocialRegreso();}});
  NX_ACT_CARGA=null;await nxSocialTerminarCarga(false);
 }catch(e){console.warn('Actividad del Distrito',e);NX_ACT_CARGA=null;if(NX_CIUD_SESSION===session&&NX_CIUD_SERVICIO===id&&NX_CIUD_RETORNO){nxSocialRegreso();toast('Actividad no disponible ('+String(e?.message||e).slice(0,80)+'). Intenta nuevamente.');}}
}

// v497 · ARCADE NEXOTLAN · El resultado del minijuego es telemetría del cliente: se valida contra el contrato del juego,
// se deduplica por id de partida y se acredita con tope diario de monedas recogidas (hora del centro de México).
// v498 · El bono del jefe (+200) se paga SOLO la primera vez que lo vences; después, solo lo que recolectas.
const NX_ARC_TOPE_DIA=100,NX_ARC_BONO_JEFE=200,NX_ARC_TOPES_NIVEL=[16,36,58,80,100],NX_ARC_TIEMPO_MIN_VICTORIA=40;
// v502 · MOSTROSCOPY · Circuito de 4 rivales (3 distintos + tu espejo), 2 rounds por rival, escenarios en rotación.
// Bono de 100 por circuito completado, el primero de cada día. Validación portada de la integración del juego.
const NX_MOS_BONO=100,NX_MOS_PAGOS_DIA=1,NX_MOS_PJ=['piscuario','charro','luzbelle','vampiro'],NX_MOS_ESC=['dance','lab','castillo'];
function nxMosValido(r){
 const ent=(n,a,b)=>Number.isInteger(n)&&n>=a&&n<=b,F=NX_MOS_PJ,A=NX_MOS_ESC;
 if(!r||typeof r.id_partida!=='string'||!/^[\w-]{8,80}$/.test(r.id_partida)||!F.includes(r.personaje)||!F.includes(r.rival)||!A.includes(r.escenario)||
  !ent(r.rounds_ganados,0,2)||!ent(r.rounds_perdidos,0,2)||!ent(r.score,0,400000)||!ent(r.tiempo,0,14400)||!Array.isArray(r.victorias)||r.victorias.length>4)return false;
 const W=r.victorias,uni=new Set();
 for(const [i,w] of W.entries()){
  if(!w||!F.includes(w.rival)||uni.has(w.rival)||!A.includes(w.escenario)||w.ganados!==2||!ent(w.perdidos,0,1)||(w.rival===r.personaje)!==(i===3)||
   (i&&w.escenario!==A[(A.indexOf(W[i-1].escenario)+1)%3]))return false;
  uni.add(w.rival);}
 const u=W[W.length-1];
 if(r.rounds_ganados===2&&(!u||u.rival!==r.rival||u.escenario!==r.escenario||u.perdidos!==r.rounds_perdidos))return false;
 if(r.rounds_ganados<2&&uni.has(r.rival))return false;
 if(r.motivo==='victoria')return r.completado===true&&W.length===4&&r.rounds_ganados===2&&r.monedas_azules===NX_MOS_BONO&&r.tiempo>=40;
 return r.monedas_azules===0&&W.length<4&&((r.motivo==='salida'&&r.completado===false&&r.rounds_perdidos<2)||(r.motivo==='derrota'&&r.completado===true&&r.rounds_perdidos===2&&r.rounds_ganados<2));
}
function nxActMostro(r){
 if(!nxMosValido(r))return {ok:false};
 const hoy=nxActFecha(),gano=r.motivo==='victoria';let bono=0,ya=false;
 const res=nxActGuardar(e=>{
  const a=e.mostro&&typeof e.mostro==='object'?e.mostro:{};const ids=Array.isArray(a.ids)?a.ids.slice(-40):[];
  if(ids.includes(r.id_partida)){ya=true;return 0}
  if(a.dia!==hoy){a.dia=hoy;a.pagos=0}
  if(gano){a.circuitos=(Number(a.circuitos)||0)+1;if((Number(a.pagos)||0)<NX_MOS_PAGOS_DIA){bono=NX_MOS_BONO;a.pagos=(Number(a.pagos)||0)+1}}
  a.record=Math.max(Number(a.record)||0,r.score);a.mejor_rivales=Math.max(Number(a.mejor_rivales)||0,r.victorias.length);
  ids.push(r.id_partida);a.ids=ids;e.mostro=a;return bono;
 });
 if(!res.ok||ya)return {ok:!!res.ok&&!ya};
 if(gano)window.NX_ARC_AVISO=bono?'🕹️ Mostroscopy · ¡Circuito completado! +'+bono+' monedas':'🕹️ Mostroscopy · Circuito completado. El bono ya se cobró hoy: vuelve mañana.';
 return {ok:true,monedas:bono};
}
// v506 · EL CABALLERO DE CRISTAL · VUELO DE DRAGÓN · 4 etapas (25 monedas por etapa) y bono de 100 al ganar.
// Igual que Koatl: las monedas recogidas se suman (tope 100 al día) y el bono de victoria solo la PRIMERA vez.
const NX_DRA_TOPE_DIA=100,NX_DRA_BONO=100;
function nxActDragon(r){
 const ent=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b;
 if(!r||typeof r.id_partida!=='string'||!/^[\w-]{8,80}$/.test(r.id_partida))return {ok:false};
 if(!ent(r.nivel_maximo,1,4)||!ent(r.monedas_recogidas,0,25*r.nivel_maximo)||![0,NX_DRA_BONO].includes(r.bono_final)||r.monedas_azules!==r.monedas_recogidas+r.bono_final||
  !ent(r.score,0,500000)||!ent(r.tiempo,0,14400)||!ent(r.dragones_rebasados??0,0,44)||!ent(r.aros??0,0,200)||!['victoria','derrota','salida'].includes(r.motivo))return {ok:false};
 const gano=r.motivo==='victoria';
 if(gano!==(r.bono_final===NX_DRA_BONO)||(gano&&(r.completado!==true||r.nivel_maximo!==4||r.tiempo<150)))return {ok:false};
 const hoy=nxActFecha();let monedas=0,bono=0,ya=false;
 const res=nxActGuardar(e=>{
  const a=e.dragon&&typeof e.dragon==='object'?e.dragon:{};const ids=Array.isArray(a.ids)?a.ids.slice(-40):[];
  if(ids.includes(r.id_partida)){ya=true;return 0}
  if(a.dia!==hoy){a.dia=hoy;a.monedas=0}
  monedas=Math.max(0,Math.min(r.monedas_recogidas,NX_DRA_TOPE_DIA-(Number(a.monedas)||0)));a.monedas=(Number(a.monedas)||0)+monedas;
  if(gano){a.victorias=(Number(a.victorias)||0)+1;if(!a.bono_cobrado){bono=NX_DRA_BONO;a.bono_cobrado=true}}
  a.record=Math.max(Number(a.record)||0,r.score);a.mejor_etapa=Math.max(Number(a.mejor_etapa)||0,r.nivel_maximo);
  ids.push(r.id_partida);a.ids=ids;e.dragon=a;return monedas+bono;
 });
 if(!res.ok||ya)return {ok:!!res.ok&&!ya};
 const total=monedas+bono;
 const tx=total>0?'🕹️ Vuelo de Dragón · +'+total+' monedas'+(bono?' (¡bono por cruzar Phorus!)':''):r.monedas_recogidas>0?'🕹️ Vuelo de Dragón · Tope de monedas del día alcanzado.':'';
 if(tx)window.NX_ARC_AVISO=tx;
 return {ok:true,monedas:total};
}
function nxActArcade(r,juego){
 if(juego==='mostroscopy')return nxActMostro(r);
 if(juego==='vuelo_dragon')return nxActDragon(r);
 if(juego!=='koatl_lite'||!r||typeof r!=='object')return {ok:false};
 const ent=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b;
 const id=String(r.id_partida||'').slice(0,64);if(!/^[a-z0-9-]{8,64}$/i.test(id))return {ok:false};
 if(!ent(r.nivel_maximo,1,5)||!ent(r.monedas_recogidas,0,NX_ARC_TOPES_NIVEL[r.nivel_maximo-1])||![0,200].includes(r.bono_jefe)||!ent(r.tiempo,0,36000)||typeof r.completado!=='boolean')return {ok:false};
 if(r.jefe_vencido!==(r.bono_jefe===200)||r.monedas_azules!==r.monedas_recogidas+r.bono_jefe||!['victoria','derrota','salida'].includes(r.motivo))return {ok:false};
 const jefe=r.bono_jefe===200&&r.completado&&r.motivo==='victoria'&&r.nivel_maximo===5&&r.tiempo>=NX_ARC_TIEMPO_MIN_VICTORIA;
 const hoy=nxActFecha();let monedas=0,bono=0,ya=false,victorias=0;
 const res=nxActGuardar(e=>{
  const a=e.arcade&&typeof e.arcade==='object'?e.arcade:{};const ids=Array.isArray(a.ids)?a.ids.slice(-40):[];
  if(ids.includes(id)){ya=true;return 0}
  if(a.jefe&&!a.jefe_cobrado)a.jefe_cobrado=true;delete a.jefe;      // v497 lo marcaba por día
  if(a.dia!==hoy){a.dia=hoy;a.monedas=0}
  monedas=Math.max(0,Math.min(r.monedas_recogidas,NX_ARC_TOPE_DIA-(Number(a.monedas)||0)));
  bono=jefe&&!a.jefe_cobrado?NX_ARC_BONO_JEFE:0;
  a.monedas=(Number(a.monedas)||0)+monedas;if(bono)a.jefe_cobrado=true;ids.push(id);a.ids=ids;
  if(jefe){a.victorias=(Number(a.victorias)||0)+1}a.record=Math.max(Number(a.record)||0,Number.isInteger(r.score)?r.score:0);
  e.arcade=a;victorias=Number(a.victorias)||0;return monedas+bono;
 });
 if(res.ok&&!ya&&jefe){const t=nxActContar('arcade',victorias);if(t)window.NX_ARC_AVISO_TIT='🏅 Nuevo título: '+t.nombre}
 if(!res.ok||ya)return {ok:!!res.ok&&!ya};
 const total=monedas+bono;
 // El aviso se muestra al volver al Distrito (durante el juego el iframe lo taparía).
 const tx=total>0?'🕹️ Arcade · +'+total+' monedas'+(bono?' (¡bono por vencer al jefe!)':''):r.monedas_recogidas>0?'🕹️ Arcade · Tope del día alcanzado. Vuelve mañana por más monedas.':'';
 if(tx)window.NX_ARC_AVISO=tx;
 return {ok:true,monedas:total};
}
window.nxActArcade=nxActArcade;

// v498 · Bloque ARCADE NEXOTLAN del panel de Progreso: récord, victorias, monedas de hoy y bono del jefe.
function nxActArcadeHtml(e,esc2){
 const a=e.arcade&&typeof e.arcade==='object'?e.arcade:{},hoy=a.dia===nxActFecha()?Number(a.monedas)||0:0,cob=!!(a.jefe_cobrado||a.jefe);
 const dr=e.dragon&&typeof e.dragon==='object'?e.dragon:{},drHoy=dr.dia===nxActFecha()?Number(dr.monedas)||0:0;
 const m=e.mostro&&typeof e.mostro==='object'?e.mostro:{},mHoy=m.dia===nxActFecha()&&(Number(m.pagos)||0)>=NX_MOS_PAGOS_DIA;
 const fila=(ic,tit,txt,em,ok)=>`<div class="nx-act-mis nx-act-lug${ok?' ok':''}"><b>${ic}</b><span><strong>${esc2(tit)}</strong> · ${esc2(txt)}</span><em>${esc2(em)}</em></div>`;
 const lk=id=>typeof nxArcadeAbierta==='function'&&!nxArcadeAbierta(id),req=id=>typeof nxArcadeRequisito==='function'?nxArcadeRequisito(id):'';
 const cerrada=(nom,id)=>`<div class="nx-act-mis nx-act-lug lock"><b>🔒</b><span><strong>${esc2(nom)}</strong><small>${esc2(req(id).replace(/^./,c=>c.toUpperCase()))}</small></span><em>BLOQUEADA</em></div>`;
 return `<div class="mp-sub">ARCADE NEXOTLAN · Lonja del Distrito</div><div class="nx-act-lista">
 ${lk('arcade_koatl')?cerrada('Koatl · Los Túneles Perdidos','arcade_koatl'):`${fila('🕹️','Koatl · Los Túneles Perdidos','Récord '+(Number(a.record)||0).toLocaleString('es-MX')+' pts · '+(Number(a.victorias)||0)+' victorias',(Number(a.victorias)||0)>0?'JUGADO':'NUEVO',(Number(a.victorias)||0)>0)}
 ${fila('◈','Monedas recolectadas hoy','se suman a tus monedas de Nexotlan',hoy+'/'+NX_ARC_TOPE_DIA,hoy>=NX_ARC_TOPE_DIA)}
 ${fila('★','Bono del jefe',cob?'Ya lo cobraste: ahora solo cuentan las monedas que recolectas':'+'+NX_ARC_BONO_JEFE+' monedas la primera vez que vences al jefe',cob?'COBRADO':'+'+NX_ARC_BONO_JEFE,cob)}
`}
 ${lk('arcade_mostro')?cerrada('Mostroscopy','arcade_mostro'):`${fila('▣','Mostroscopy','Récord '+(Number(m.record)||0).toLocaleString('es-MX')+' pts · '+(Number(m.circuitos)||0)+' circuitos completados',(Number(m.circuitos)||0)>0?'JUGADO':'NUEVO',(Number(m.circuitos)||0)>0)}
 ${fila('◆','Bono de Mostroscopy','+'+NX_MOS_BONO+' monedas por el primer circuito completado de cada día',mHoy?'COBRADO HOY':'+'+NX_MOS_BONO,mHoy)}`}
 ${lk('arcade_dragon')?cerrada('El Caballero de Cristal · Vuelo de Dragón','arcade_dragon'):`${fila('🐉','El Caballero de Cristal','Récord '+(Number(dr.record)||0).toLocaleString('es-MX')+' pts · '+(Number(dr.victorias)||0)+' vuelos completados',(Number(dr.victorias)||0)>0?'JUGADO':'NUEVO',(Number(dr.victorias)||0)>0)}
 ${fila('◈','Monedas de Vuelo de Dragón hoy','las de los 4 cielos se suman a tus monedas',drHoy+'/'+NX_DRA_TOPE_DIA,drHoy>=NX_DRA_TOPE_DIA)}
 ${fila('★','Bono de Phorus',dr.bono_cobrado?'Ya lo cobraste: ahora solo cuentan las monedas':'+'+NX_DRA_BONO+' monedas la primera vez que ganas las 4 etapas',dr.bono_cobrado?'COBRADO':'+'+NX_DRA_BONO,!!dr.bono_cobrado)}`}</div>`;
}

// Panel de PROGRESO del menú de pausa: encargos del día y títulos.
function nxActPintarProgreso(host){
 try{const na=typeof nxAltaresEncendidos==='function'?nxAltaresEncendidos():0;if(na>(Number(nxActEstado().cont?.altares)||0))nxActContar('altares',na);const ns=typeof nxSitiosReg==='function'?Object.keys(nxSitiosReg()).length:0;if(ns>(Number(nxActEstado().cont?.sitios)||0))nxActContar('sitios',ns)}catch(e){}      // v496
 if(!host||!S)return;const e=nxActEstado(),h=nxActHoy(e),cont=e.cont||{};
 const MIS=nxActMisiones(),hechas=MIS.filter(m=>h[m.id]).length,total=MIS.reduce((a,m)=>a+m.premio,0),ganado=MIS.reduce((a,m)=>a+(h[m.id]?m.premio:0),0);
 const esc2=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 host.innerHTML=`<div class="mp-sub">ENCARGOS DEL DÍA · ${hechas}/${MIS.length} · <i class="mn"></i> ${ganado}/${total}</div>
 <div class="nx-act-lista">${MIS.map(m=>`<div class="nx-act-mis${h[m.id]?' ok':''}"><b>${h[m.id]?'✔':'◇'}</b><span>${esc2(m.txt)}</span><em><i class="mn"></i> ${m.premio}</em></div>`).join('')}</div>
 <div class="mp-sub">ESTABLECIMIENTOS · se abren al avanzar en la Aventura</div>
 <div class="nx-act-lista">${(typeof NX_DIST_LUGARES!=='undefined'?NX_DIST_LUGARES:[]).map(l=>{const ok=nxDistAbierto(l.id);return `<div class="nx-act-mis nx-act-lug${ok?' ok':' lock'}"><b>${ok?esc2(l.ic):'🔒'}</b><span><strong>${esc2(l.nombre)}</strong> · ${esc2(l.txt)}${ok?'':`<small>${esc2(nxDistRequisito(l.id))}</small>`}</span><em>${ok?'ABIERTO':'CERRADO'}</em></div>`}).join('')}</div>
 ${nxActArcadeHtml(e,esc2)}
 <div class="mp-sub">TÍTULOS · se muestran en tu ficha del Distrito</div>
 <div class="nx-act-tit">${NX_ACT_TITULOS.map(t=>{const v=Math.min(t.meta,Number(cont[t.k])||0),ok=v>=t.meta,on=e.titulo===t.id;return `<button class="nx-act-t${ok?' ok':''}${on?' on':''}" data-tit="${t.id}" ${ok?'':'disabled'}><b>${esc2(t.nombre)}</b><small>${ok?(on?'EN USO':'ELEGIR'):esc2(t.req)}</small><span class="nx-act-bar"><i style="width:${v/t.meta*100}%"></i></span><em>${v}/${t.meta}</em></button>`}).join('')}</div>`;
 host.querySelectorAll('[data-tit]').forEach(b=>b.onclick=()=>{const id=b.dataset.tit;const act=nxActEstado().titulo===id;if(nxActElegirTitulo(act?'':id)){nxActPintarProgreso(host);try{toast(act?'Título retirado':'🏅 Título en uso: '+NX_ACT_TITULOS.find(t=>t.id===id).nombre)}catch(_){}}});
}
(function(){if(document.getElementById('nxActPausaEstilo'))return;const s=document.createElement('style');s.id='nxActPausaEstilo';s.textContent=`
#mPausa .nx-act-lista{display:grid;gap:5px;margin:4px 0 12px}
#mPausa .nx-act-mis{display:grid;grid-template-columns:22px 1fr auto;align-items:center;gap:8px;padding:7px 10px;background:rgba(8,17,42,.65);border-left:3px solid #36d6ff;font:600 clamp(12px,1.3vw,15px) Rajdhani,system-ui,sans-serif;color:#dbe6ff}
#mPausa .nx-act-mis b{color:#36d6ff;font-size:14px}#mPausa .nx-act-mis em{font:700 11px Orbitron,monospace;color:#ffd166;font-style:normal;white-space:nowrap}
#mPausa .nx-act-mis.ok{border-left-color:#2ee59d;color:#a9f5d4}#mPausa .nx-act-mis.ok b{color:#2ee59d}#mPausa .nx-act-mis.ok span{text-decoration:line-through;opacity:.8}
#mPausa .nx-act-lug span{text-decoration:none!important;opacity:1!important}#mPausa .nx-act-lug strong{font-weight:700;color:#fff}#mPausa .nx-act-lug.ok em{color:#2ee59d}
#mPausa .nx-act-lug.lock{border-left-color:#6b7a9c;color:#8ea3c4}#mPausa .nx-act-lug.lock b{color:#8ea3c4;font-size:12px}#mPausa .nx-act-lug.lock strong{color:#b9c6e0}#mPausa .nx-act-lug.lock em{color:#8ea3c4}#mPausa .nx-act-lug small{display:block;margin-top:2px;font:700 10px Orbitron,monospace;letter-spacing:.06em;color:#ffb347}
#mPausa .nx-act-tit{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:6px;margin:4px 0 12px}
#mPausa .nx-act-t{position:relative;display:grid;gap:3px;text-align:left;padding:8px 10px 8px;min-height:64px;background:rgba(8,17,42,.65);border:1px solid rgba(70,120,200,.4);color:#8ea3c4;cursor:default}
#mPausa .nx-act-t b{font:700 12px Orbitron,monospace;letter-spacing:.04em}#mPausa .nx-act-t small{font:600 12px Rajdhani,system-ui,sans-serif;opacity:.9}
#mPausa .nx-act-t em{position:absolute;right:8px;bottom:5px;font:700 10px Orbitron,monospace;font-style:normal;opacity:.8}
#mPausa .nx-act-bar{height:4px;background:#22355f;margin-right:40px}#mPausa .nx-act-bar i{display:block;height:100%;background:linear-gradient(90deg,#36d6ff,#f5a623)}
#mPausa .nx-act-t.ok{color:#eef2ff;border-color:rgba(245,166,35,.6);cursor:pointer}#mPausa .nx-act-t.ok b{color:#ffd166}
#mPausa .nx-act-t.on{background:linear-gradient(110deg,rgba(245,166,35,.25),rgba(8,17,42,.7));border-color:#ffd166;box-shadow:inset 3px 0 0 #ffd166}`;document.head.appendChild(s);})();
window.nxActSonido=nxActSonido;window.nxActRegistrar=nxActRegistrar;window.nxActAbrir=nxActAbrir;window.nxActCerrar=nxActCerrar;window.nxActPintarProgreso=nxActPintarProgreso;window.nxActCartas=nxActCartas;window.nxActPremioDisponible=nxActPremioDisponible;

// ── v487 · POSADA DE LOS VIAJEROS ────────────────────────────────────────────────────────────────────────────
// Tablón semanal: 3 retos de la semana (lunes a domingo, hora del centro de México) que se miden con los mismos
// contadores de los encargos y títulos. El avance cuenta desde que inicia la semana (o desde que lo ves por primera vez).
const NX_ACT_SEMANALES=[
 {id:'s_choques',txt:'Participa en 5 Choques amistosos en la Arena',k:'choques',meta:5,premio:30},
 {id:'s_memoria',txt:'Completa 5 partidas de Memoria en la Taberna',k:'memoria',meta:5,premio:20},
 {id:'s_reliquias',txt:'Restaura 4 reliquias en el Taller',k:'reliquias',meta:4,premio:20},
 {id:'s_temples',txt:'Templa 4 piezas en la Forja Dimensional',k:'temples',meta:4,premio:25},
 {id:'s_pruebas',txt:'Completa 4 pruebas de la Academia',k:'pruebas',meta:4,premio:20},
 {id:'s_ojo',txt:'Identifica 20 cartas en Ojo Certero',k:'ojo_aciertos',meta:20,premio:20},
 {id:'s_dias',txt:'Completa todos los encargos del día 2 veces',k:'dias_completos',meta:2,premio:30}];
function nxActSemana(){const [y,m,d]=nxActFecha().split('-').map(Number);const t=new Date(Date.UTC(y,m-1,d));const dw=(t.getUTCDay()+6)%7;t.setUTCDate(t.getUTCDate()-dw+3);const y0=new Date(Date.UTC(t.getUTCFullYear(),0,4));const w=1+Math.round(((t-y0)/864e5-3+((y0.getUTCDay()+6)%7))/7);return t.getUTCFullYear()+'-S'+String(w).padStart(2,'0');}
function nxActRetosDe(sem){let h=2166136261;for(const ch of sem){h^=ch.charCodeAt(0);h=Math.imul(h,16777619)>>>0}const a=NX_ACT_SEMANALES.filter(r=>nxActLugarAbierto(r.k));for(let i=a.length-1;i>0;i--){h=Math.imul(h^(h>>>13),1103515245)>>>0;const j=h%(i+1);[a[i],a[j]]=[a[j],a[i]]}return a.slice(0,3);}
function nxActSemanal(){
 const sem=nxActSemana(),e=nxActEstado();let w=e.sem;
 if(!w||w.id!==sem){const base={};NX_ACT_SEMANALES.forEach(r=>base[r.k]=Number((e.cont||{})[r.k])||0);nxActGuardar(x=>{x.sem={id:sem,base,cobrado:{}};return 0});w=nxActEstado().sem||{id:sem,base,cobrado:{}};}
 const cont=nxActEstado().cont||{};
 return {semana:sem,retos:nxActRetosDe(sem).map(r=>{const v=Math.max(0,(Number(cont[r.k])||0)-(Number((w.base||{})[r.k])||0));return {...r,valor:Math.min(r.meta,v),listo:v>=r.meta,cobrado:!!(w.cobrado||{})[r.id]};})};
}
function nxActCobrarSemanal(id){
 const sem=nxActSemana(),info=nxActSemanal(),r=info.retos.find(x=>x.id===id);
 if(!r||!r.listo||r.cobrado)return {ok:false,txt:'Este reto aún no está completo.'};
 const g=nxActGuardar(e=>{if(!e.sem||e.sem.id!==sem)return 0;e.sem.cobrado=e.sem.cobrado||{};if(e.sem.cobrado[id])return 0;e.sem.cobrado[id]=1;
  if(!e.sem.completa&&nxActRetosDe(sem).every(x=>e.sem.cobrado[x.id])){e.sem.completa=1;e.cont=e.cont||{};e.cont.semanas_completas=(Number(e.cont.semanas_completas)||0)+1;}return r.premio;});
 if(!g.ok)return g;try{toast('📜 Reto semanal cumplido: +'+r.premio+' monedas')}catch(_){}setTimeout(nxActRevisarPortadas,900);
 return {ok:true,txt:'+'+r.premio+' monedas',monedas:r.premio};
}
// Sala de trofeos: títulos, cartas BOSS y récords de la partida (las cartas BOSS que aún no tienes no se revelan).
function nxActTrofeos(){
 const e=nxActEstado(),cont=e.cont||{};let boss=[];
 try{boss=(typeof fisicasDef==='function'?fisicasDef():[]).map(f=>{const tiene=!!(S.fisicas&&S.fisicas[f.id]);return {tiene,nombre:tiene?nomC(f.id):'???',img:tiene?cartaImg(f.id,true):'',de:tiene?String(f.quien||''):'Derrota a un guardián para descubrirla'};});}catch(_){}
 return {titulos:NX_ACT_TITULOS.map(t=>({nombre:t.nombre,req:t.req,ok:(Number(cont[t.k])||0)>=t.meta,v:Math.min(t.meta,Number(cont[t.k])||0),meta:t.meta,uso:e.titulo===t.id})),boss,
  records:[['Victorias',Number(S.victorias)||0],['Choques perdidos',Number(S.perdidas)||0],['Días de viaje',(Number(S.dia)||0)+1],['Portadas encontradas',Number(cont.portadas)||0],['Reliquias restauradas',Number(cont.reliquias)||0],['Partidas de Memoria',Number(cont.memoria)||0]]};
}
// Descansar en una cama de la Posada: pasa un día (como el botón Descansar de la aventura) y, una vez al día real,
// deja "bien descansado": la próxima recompensa diaria de un minijuego da +50 %.
function nxActDescansar(){
 const hoy=nxActFecha();let bono=false;
 const g=nxActGuardar(e=>{S.dia=(Number(S.dia)||0)+1;if(e.descanso!==hoy){e.descanso=hoy;bono=e.descanso_usado!==hoy;}return 0;});
 return {ok:g.ok,txt:g.txt,dia:(Number(S.dia)||0)+1,nombre:(()=>{try{return diaNombre(S.dia)}catch(_){return ''}})(),bono};
}

// ── v488 · FORJA DIMENSIONAL · Fundición de cartas ───────────────────────────────────────────────────────────
// Tres copias SOBRANTES de la misma rareza (fuera de tu baraja y sin tocar la última copia) se funden en 1 carta
// al azar de la rareza siguiente: Común → Rara, Rara → Joya. Nunca entran ni salen secretas, BOSS, Ateotl,
// cartas interactivas ni almas básicas. Se prefieren cartas que todavía no tienes completas.
function nxActFundible(id){const c=CARD[id];return !!c&&premiable(id)&&!esSecreta(id)&&!almaRegular(id)&&!(typeof esInteractiva==='function'&&esInteractiva(id))&&!/ateotl/i.test(String(c.nombre||''));}
function nxActSobrantes(id){const n=Number((S.col||{})[id])||0;return Math.max(0,Math.min(n-enMazo(S.mazo||{},id),n-1));}
function nxActFundibles(){
 const out=[];try{asegurarColeccion();for(const id of Object.keys(S.col||{})){const libres=nxActSobrantes(id);if(libres<=0||!nxActFundible(id))continue;const rz=RAREZA(id);if(rz<1||rz>2)continue;out.push({id,nombre:nomC(id),img:cartaImg(id,true),rz,libres});}}catch(e){console.warn('Fundición',e)}
 return out.sort((a,b)=>a.rz-b.rz||b.libres-a.libres||a.nombre.localeCompare(b.nombre));
}
function nxActFundir(ids){
 if(!nxActAutorizado())return {ok:false,txt:'Sesión terminada.'};
 if(!Array.isArray(ids)||ids.length!==3)return {ok:false,txt:'Elige tres cartas.'};
 try{asegurarColeccion()}catch(_){}
 const usa={};ids.forEach(id=>usa[id]=(usa[id]||0)+1);
 for(const id of Object.keys(usa))if(!nxActFundible(id)||nxActSobrantes(id)<usa[id])return {ok:false,txt:'Ya no tienes copias sobrantes de '+nomC(id)+'.'};
 const rz=RAREZA(ids[0]);if(rz<1||rz>2||ids.some(id=>RAREZA(id)!==rz))return {ok:false,txt:'Las tres cartas deben ser de la misma rareza.'};
 let bolsa=Object.keys(CARD).filter(id=>nxActFundible(id)&&RAREZA(id)===rz+1&&cartaImg(id,true));
 if(!bolsa.length)return {ok:false,txt:'La fragua no encontró cartas de esa rareza.'};
 const utiles=bolsa.filter(id=>tieneNombre(id)<topeDe(id));if(utiles.length)bolsa=utiles;
 let res=bolsa[Math.floor(Math.random()*bolsa.length)];
 if(esJoya(res)&&Math.random()>NEXO_PROB){const otras=bolsa.filter(x=>!esJoya(x));if(otras.length)res=otras[Math.floor(Math.random()*otras.length)];}
 const col0={...S.col},nue0={...(S.nuevas||{})};
 Object.keys(usa).forEach(id=>{S.col[id]-=usa[id];if(S.col[id]<=0){delete S.col[id];if(S.nuevas)delete S.nuevas[id];}});
 if((S.col[res]||0)<MAX_COFRE)S.col[res]=(S.col[res]||0)+1;S.nuevas=S.nuevas||{};S.nuevas[res]=1;
 let nuevo=null;
 const g=nxActGuardar(e=>{e.cont=e.cont&&typeof e.cont==='object'?e.cont:{};const antes=NX_ACT_TITULOS.filter(t=>(Number(e.cont[t.k])||0)>=t.meta).map(t=>t.id);e.cont.fundiciones=(Number(e.cont.fundiciones)||0)+1;
  const t=NX_ACT_TITULOS.find(t=>t.k==='fundiciones'&&e.cont.fundiciones>=t.meta&&!antes.includes(t.id));if(t){nuevo=t;if(!e.titulo){e.titulo=t.id;e.titulo_nombre=t.nombre;}}return 0;});
 if(!g.ok){S.col=col0;S.nuevas=nue0;return {ok:false,txt:g.txt};}
 try{pintarNuevas()}catch(_){}try{if(nuevo)toast('🏅 Nuevo título: '+nuevo.nombre)}catch(_){}setTimeout(nxActRevisarPortadas,7000);
 return {ok:true,id:res,nombre:nomC(res),img:cartaImg(res,true),rz:rz+1,extra:tieneNombre(res)>topeDe(res)};
}

// ── v489 · ARCHIVO DE LOS ANCESTROS · Códice de Héroes y Galería de portadas ────────────────────────────────
// Portadas de premio: se entregan solas al cumplir su meta (contadores de las actividades).
let NX_ACT_AVISOS=[];
function nxActRevisarPortadas(){
 if(typeof NX_PORTADAS==='undefined'||!nxActAutorizado())return [];
 let e=nxActEstado();
 // v490 · las metas de premio subieron: se retiran las portadas de premio entregadas con las metas fáciles de v489
 if(!e.port_v490){const quitar=NX_PORTADAS.filter(o=>o.r&&(e.portadas||{})[o.id]&&(Number((e.cont||{})[o.r[0]])||0)<o.r[1]).map(o=>o.id);
  nxActGuardar(x=>{x.port_v490=1;if(x.portadas&&typeof x.portadas==='object'){quitar.forEach(id=>delete x.portadas[id]);x.cont=x.cont||{};x.cont.portadas=Object.keys(x.portadas).length;}return 0;});e=nxActEstado();}
 const cont=e.cont||{},t=e.portadas||{};
 const nuevas=NX_PORTADAS.filter(o=>o.r&&!t[o.id]&&(Number(cont[o.r[0]])||0)>=o.r[1]).map(o=>o.id);
 if(!nuevas.length)return [];
 const g=nxActGuardar(x=>{x.portadas=x.portadas&&typeof x.portadas==='object'?x.portadas:{};nuevas.forEach(id=>{if(!x.portadas[id])x.portadas[id]=Date.now()});x.cont=x.cont||{};x.cont.portadas=Object.keys(x.portadas).length;return 0;});
 if(!g.ok)return [];
 NX_ACT_AVISOS.push(...nuevas);nxActMostrarAvisos();return nuevas;
}
function nxActMostrarAvisos(){
 if(!NX_ACT_AVISOS.length||document.getElementById('nxPortadaAviso'))return;
 const id=NX_ACT_AVISOS.shift();try{window.nxPortadaAviso?.(id,'PREMIO')}catch(_){}
 if(NX_ACT_AVISOS.length)setTimeout(nxActMostrarAvisos,4700);
}
const NX_ACT_LOGROS=[{id:'l25',n:6,premio:20,txt:'Reúne 6 portadas'},{id:'l50',n:12,premio:30,txt:'Reúne 12 portadas'},{id:'l75',n:17,premio:40,txt:'Reúne 17 portadas'},{id:'l100',n:23,premio:60,txt:'Reúne las 23 portadas'}];
let NX_CODICE=null;
async function nxActCodice(){
 if(NX_CODICE)return NX_CODICE;
 const r=await fetch('social/archivo/codice.txt?v='+NX_ACT_V);if(!r.ok)throw Error('Códice no disponible');
 const out=[];let u=null,f=null;
 for(const raw of (await r.text()).split(/\r?\n/)){
  const l=raw.trim();if(!l||l.startsWith('#'))continue;
  if(l.startsWith('==')){const [n,c]=l.slice(2).split('|').map(x=>x.trim());u={n,c:c||'',fichas:[]};out.push(u);f=null;continue}
  const m=l.match(/^\[(.+)\]$/);if(m&&u){f={n:m[1],cartas:[],bio:[]};u.fichas.push(f);continue}
  if(f&&/^cartas\s*=/.test(l)){f.cartas=l.split('=')[1].split(',').map(x=>x.trim()).filter(Boolean);continue}
  if(f)f.bio.push(l);
 }
 return NX_CODICE=out;
}
// Datos del Archivo para la actividad: universos con fichas (desbloqueadas si tienes al menos una de sus cartas), portadas y logros.
async function nxActArchivo(){
 const cod=await nxActCodice();try{asegurarColeccion()}catch(_){}
 const col=S.col||{};let abiertas=0,total=0;
 const universos=cod.map(u=>({n:u.n,c:u.c,fichas:u.fichas.map(f=>{total++;const mias=f.cartas.filter(id=>(col[id]||0)>0&&CARD[id]);const ok=mias.length>0;if(ok)abiertas++;
  const id0=ok?mias[0]:'';return {n:f.n,ok,bio:ok?f.bio:[],copias:mias.reduce((a,id)=>a+(col[id]||0),0),versiones:mias.length,img:ok?cartaImg(id0,true):'',
   todas:ok?mias.map(id=>({nombre:nomC(id),img:cartaImg(id,true)})):[]};})}));
 const e=nxActEstado();
 if((Number((e.cont||{}).biografias)||0)!==abiertas)nxActGuardar(x=>{x.cont=x.cont||{};x.cont.biografias=abiertas;return 0});
 nxActRevisarPortadas();
 const t=nxActEstado().portadas||{};
 const portadas=NX_PORTADAS.map(o=>({...o,tengo:!!t[o.id],img:'social/portadas/'+o.id+'.webp',pista:o.p?'Escondida en '+o.z:'Premio: '+o.r[2]}));
 const n=portadas.filter(x=>x.tengo).length,cob=nxActEstado().port_logros||{};
 const series=NX_PORTADAS_SERIES.map(s=>{const l=portadas.filter(x=>x.g===s.id);return {...s,total:l.length,tengo:l.filter(x=>x.tengo).length,cobrado:!!cob['s_'+s.id],premio:15}});
 const logros=NX_ACT_LOGROS.map(l=>({...l,listo:n>=l.n,cobrado:!!cob[l.id]}));
 return {universos,abiertas,total,portadas,n,series,logros,cobrar:nxActCobrarLogro};
}
function nxActCobrarLogro(id){
 const t=nxActEstado().portadas||{},n=NX_PORTADAS.filter(o=>t[o.id]).length;
 let premio=0;
 const l=NX_ACT_LOGROS.find(x=>x.id===id);
 if(l){if(n<l.n)return {ok:false,txt:'Aún no reúnes suficientes portadas.'};premio=l.premio;}
 else if(id.startsWith('s_')){const sid=id.slice(2),lst=NX_PORTADAS.filter(o=>o.g===sid);if(!lst.length||!lst.every(o=>t[o.id]))return {ok:false,txt:'Serie incompleta.'};premio=15;}
 else return {ok:false,txt:'Logro desconocido.'};
 const g=nxActGuardar(e=>{e.port_logros=e.port_logros||{};if(e.port_logros[id])return 0;e.port_logros[id]=1;return premio;});
 if(!g.ok)return g;if(!g.extra)return {ok:false,txt:'Ya lo cobraste.'};try{toast('📚 Logro de la Galería: +'+premio+' monedas')}catch(_){}
 return {ok:true,monedas:premio,txt:'+'+premio+' monedas'};
}

// v496 · Contador que se lleva fuera de las actividades (Altares de los Monjes): lo fija y, si toca, otorga el título.
function nxActContar(k,v){try{let nuevo=null;nxActGuardar(e=>{e.cont=e.cont&&typeof e.cont==='object'?e.cont:{};const antes=NX_ACT_TITULOS.filter(t=>(Number(e.cont[t.k])||0)>=t.meta).map(t=>t.id);e.cont[k]=Math.max(Number(e.cont[k])||0,Number(v)||0);
 const t=NX_ACT_TITULOS.find(t=>t.k===k&&e.cont[k]>=t.meta&&!antes.includes(t.id));if(t){nuevo=t;if(!e.titulo){e.titulo=t.id;e.titulo_nombre=t.nombre;}}return 0;});
 if(nuevo)try{nxSocialHud()}catch(e){}return nuevo}catch(e){return null}}
