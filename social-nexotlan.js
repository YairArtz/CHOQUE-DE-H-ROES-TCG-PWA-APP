'use strict';
// Se ejecuta dentro del Modo Aventura. No crea partidas nuevas ni altera su economía.
let NX_CIUD_PORTAL=false,NX_CIUD_SESSION=null,NX_CIUD_METRICAS=[],NX_CIUD_TRANSICIONES=[],NX_CIUD_GP_ANTES=null,NX_CIUD_GP_PROPIO=null;
function nxSocialCederControl(){
 if(NX_CIUD_GP_PROPIO)return;
 NX_CIUD_GP_ANTES=window.GP_PAUSA;
 NX_CIUD_GP_PROPIO=()=>{const activo=document.getElementById('sSocial')?.classList.contains('on');return (activo&&!document.querySelector('.modal.on,.sob.on,.dlg.on')&&!(typeof cargaVisible==='function'&&cargaVisible()))||!!NX_CIUD_GP_ANTES?.()};
 window.GP_PAUSA=NX_CIUD_GP_PROPIO;
 const bar=document.querySelector('#sSocial .nx-social-bar');if(bar)bar.style.display='none';
}
function nxSocialRestaurarControl(){if(NX_CIUD_GP_PROPIO&&window.GP_PAUSA===NX_CIUD_GP_PROPIO)window.GP_PAUSA=NX_CIUD_GP_ANTES;NX_CIUD_GP_PROPIO=null;NX_CIUD_GP_ANTES=null;}
let NX_SOCIAL_TESTERS=new Set(), NX_SOCIAL_TESTERS_LISTA=false, NX_SOCIAL_AUTORIZANDO=false, NX_SOCIAL_ACCESO=null;
function nxSocialId(){try{return String(sesionJug()?.id||'').trim().toUpperCase()}catch(e){return ''}}
function nxSocialHabilitado(){try{return !DEMO&&NX_SOCIAL_TESTERS_LISTA&&NX_SOCIAL_TESTERS.has(nxSocialId())}catch(e){return false}}
function nxSocialTestersConfig(lista){
 NX_SOCIAL_TESTERS=new Set((Array.isArray(lista)?lista:[]).map(x=>String(x).trim().toUpperCase()).filter(x=>/^CHH-[0-9]+$/.test(x)));NX_SOCIAL_TESTERS_LISTA=true;
 const menu=document.getElementById('sMenu');const btn=document.getElementById('mnCiudadela');
 if(btn&&!nxSocialHabilitado())btn.remove();
 else if(!btn&&menu?.classList.contains('on')&&nxSocialHabilitado()&&typeof pintarMenu==='function'){pintarMenu()}
}
async function nxSocialLeerTesters(){try{const r=await fetch('assets/nexotlan/testers.txt',{cache:'no-cache'});if(!r.ok)throw Error('Lista no disponible');nxSocialTestersConfig((await r.text()).split(/\r?\n/).map(x=>x.replace(/#.*/,'').trim()))}catch(e){if(!NX_SOCIAL_TESTERS_LISTA)nxSocialTestersConfig([])}}
// Repaired PC HTML has no boot hook. This fetch also covers it without changing its access patch.
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',nxSocialLeerTesters,{once:true});else nxSocialLeerTesters();
function nxSocialFrameAutorizado(w){const f=document.getElementById('nxSocialFrame');return !!(NX_SOCIAL_ACCESO&&NX_CIUD_SESSION&&f?.contentWindow===w&&NX_SOCIAL_ACCESO.uid===nxSocialId()&&nxSocialHabilitado())}

function nxSocialCerrar(force=false){if(NX_CIUD_RETORNO&&!force)return;nxSocialDesmontarArena();nxSocialCancelarVoz();NX_CIUD_CHAT=false;NX_CIUD_PORTAL=false;NX_CIUD_RETORNO=null;NX_CIUD_SERVICIO=null;nxSocialCancelarCarga();if(NX_CIUD_VOLVER_ORIGINAL){window.volver=NX_CIUD_VOLVER_ORIGINAL;NX_CIUD_VOLVER_ORIGINAL=null}nxSocialPausa(false,true);nxSocialRestaurarControl();if(NX_CIUD_SESSION){NX_CIUD_SESSION.close();NX_CIUD_SESSION=null}NX_SOCIAL_ACCESO=null;const f=document.getElementById('nxSocialFrame');if(f&&f.getAttribute('src')!=='about:blank')f.src='about:blank'}
function nxSocialRopa(){try{return ropaJSON()||null}catch(e){console.warn("Distrito: ropa no disponible",e);return null}}
async function nxSocialAbrir(pos=null){
 if(!Array.isArray(pos))pos=null;
 if(!S||!nxSocialHabilitado()||NX_SOCIAL_AUTORIZANDO)return;
 NX_SOCIAL_AUTORIZANDO=true;const id=nxSocialId(),btn=document.getElementById('mnCiudadela');if(btn)btn.disabled=true;
 let acceso;
 try{try{window.nxPaso?.('__pre');nxSocialPrecargarVoces()}catch(e){};acceso=await NXSocial.authorize(id);
  if(!nxSocialHabilitado()||nxSocialId()!==id||!document.getElementById('sMenu')?.classList.contains('on')){await acceso.app.delete().catch(()=>{});return}
 }catch(e){toast('🔒 Distrito Convergente: '+String(e?.message||e).slice(0,130));return}finally{NX_SOCIAL_AUTORIZANDO=false;if(btn)btn.disabled=false}
 nxSocialCerrar(true);NX_SOCIAL_ACCESO=acceso;if(!pos){NX_CIUD_METRICAS=[];NX_CIUD_TRANSICIONES=[];}NX_CIUD_PAUSA_T=-Infinity;try{window.nxPaso?.("__pre");nxSocialPrecargarVoces()}catch(e){};musica("assets/nexotlan/musica/atrio.mp3");nxSocialInicioCarga('inicio');irA('sSocial');nxSocialMostrarCarga();nxSocialCederControl();
 const f=document.getElementById('nxSocialFrame'),m=document.getElementById('nxSocialMetrica');m.textContent='Cargando…';
 NX_CIUD_SESSION=NXSocial.open({frame:f,acceso,perfil:{nombre:String(S.nombre||'Nexotl').slice(0,18),modelo:esHeroina()?'heroina':'heroe',monedas:S.monedas||0,dia:(S.dia||0)+1,dia_nombre:diaNombre(S.dia),avatar:avatarPerfil()?new URL(avatarPerfil(),location.href).href:'',pos,ropa:nxSocialRopa()},onSalir:()=>{nxSocialCerrar(true);abrirMenu()},onServicio:nxSocialServicio,onArena:nxSocialPartidaArena,onArenaCancelar:nxSocialCancelarArena,onEscenaLista:m=>{if(NX_CIUD_CARGA&&m.fase===NX_CIUD_CARGA.fase)nxSocialTerminarCarga(true)},onSuspendido:()=>{NX_CIUD_SUSPENDIDO=true},onError:m=>nxSocialErrorCarga(m.mensaje||'Error de carga'),onPausa:nxSocialTogglePausa,onVoz:nxSocialVoz,onChatSelector:on=>{NX_CIUD_CHAT=on},onPortal:m=>{NX_CIUD_PORTAL=m.on===true},onPaso:s=>{try{window.nxPaso?.(s)}catch(e){}},onExportar:nxSocialDescargarMetricas,onMetricas:v=>{if(![v.fps,v.ms,v.draw,v.remotos].every(Number.isFinite))return;m.textContent=`${Math.round(v.fps)} FPS · ${v.ms.toFixed(1)} ms · ${Math.round(v.draw)} llamadas · ${v.remotos} jugadores`;NX_CIUD_METRICAS.push({t:new Date().toISOString(),fps:v.fps,ms:v.ms,draw:v.draw,remotos:v.remotos,x:Number.isFinite(v.x)?v.x:null,y:Number.isFinite(v.y)?v.y:null,z:Number.isFinite(v.z)?v.z:null,interior:typeof v.interior==='string'?v.interior:'',anim:typeof v.anim==='string'?v.anim:'',carrera:v.carrera===true,cam_y:Number.isFinite(v.cam_y)?v.cam_y:null,efectos:Number.isFinite(v.efectos)?v.efectos:null,max_frame_ms:v.max_frame_ms,frames_lentos:v.frames_lentos,pasos:v.pasos,npc_activos:v.npc_activos});if(NX_CIUD_METRICAS.length>3600)NX_CIUD_METRICAS.shift()}});
 f.src='social/index.html?v=445r10';nxSocialCrearPausa();
}
let NX_CIUD_RETORNO=null,NX_CIUD_VOLVER_ORIGINAL=null,NX_CIUD_SERVICIO=null,NX_CIUD_SUSPENDIDO=false,NX_CIUD_CARGA=null;
const nxSocialEspera=ms=>new Promise(r=>setTimeout(r,ms));
function nxSocialVelo(){
 let v=document.getElementById('nxCiudadVelo');if(v)return v;
 v=document.createElement('div');v.id='nxCiudadVelo';v.setAttribute('aria-hidden','true');v.style.cssText='position:absolute;inset:0;z-index:189;background:#000;opacity:0;display:none;pointer-events:none;transition:opacity .32s ease';document.getElementById('stage').appendChild(v);return v;
}
function nxSocialInicioCarga(fase){
 nxSocialCancelarCarga();const v=nxSocialVelo();v.style.transition='none';v.style.display='block';v.style.opacity='1';v.style.pointerEvents='auto';void v.offsetWidth;
 const c={fase,inicio:performance.now(),terminando:false,timer:setTimeout(()=>nxSocialErrorCarga('La escena no terminó de preparar los recursos'),45000)};NX_CIUD_CARGA=c;return c;
}
function nxSocialMostrarCarga(){try{mostrarCarga(500)}catch(e){console.warn('Ciudadela: carga oficial no disponible',e)}}
function nxSocialCancelarCarga(){
 if(NX_CIUD_CARGA)clearTimeout(NX_CIUD_CARGA.timer);NX_CIUD_CARGA=null;const v=document.getElementById('nxCiudadVelo');if(v){v.style.display='none';v.style.pointerEvents='none';v.style.opacity='0'}
}
function nxSocialErrorCarga(msg){if(!NX_CIUD_CARGA)return;if(NX_CIUD_CARGA.fase==='arena'&&NX_CIUD_AR_PARTIDA){const a=NX_CIUD_AR_PARTIDA;a.ctx.abort(String(msg));if(NX_CIUD_AR_PARTIDA===a)nxSocialCancelarArena(msg);return;}NX_CIUD_TRANSICIONES.push({fase:NX_CIUD_CARGA.fase,ms_total:performance.now()-NX_CIUD_CARGA.inicio,error:String(msg)});nxSocialCerrar(true);try{quitarCarga(true)}catch(e){};abrirMenu();toast('⚠ Distrito Convergente: '+String(msg).slice(0,150))}
async function nxSocialTerminarCarga(revelar){
 const c=NX_CIUD_CARGA;if(!c||c.terminando)return;c.terminando=true;c.preparacion=performance.now()-c.inicio;
 try{quitarCarga();await esperaCarga()}catch(e){};await nxSocialEspera(460);if(NX_CIUD_CARGA!==c)return;
 const v=nxSocialVelo();v.style.transition='opacity .32s ease';v.style.opacity='0';await nxSocialEspera(350);if(NX_CIUD_CARGA!==c)return;
 NX_CIUD_TRANSICIONES.push({fase:c.fase,ms_preparacion:c.preparacion,ms_total:performance.now()-c.inicio,fecha:new Date().toISOString()});nxSocialCancelarCarga();if(revelar){NX_CIUD_SESSION?.send({tipo:'visual_revelada'});nxSocialFocus()}
}
function nxSocialRegreso(){
 if(!NX_CIUD_RETORNO||!NX_CIUD_SESSION)return;
 const orig=NX_CIUD_VOLVER_ORIGINAL;NX_CIUD_VOLVER_ORIGINAL=null;if(orig)window.volver=orig;
 NX_CIUD_RETORNO=null;NX_CIUD_SERVICIO=null;NX_CIUD_SUSPENDIDO=false;nxSocialInicioCarga('retorno');musica('assets/nexotlan/musica/atrio.mp3');irA('sSocial');nxSocialMostrarCarga();nxSocialCederControl();VOLVER='sSocial';
 NX_CIUD_SESSION.send({tipo:'servicio_resume',nombre:String(S.nombre||'Nexotl').slice(0,18),monedas:S.monedas||0,dia:(S.dia||0)+1,dia_nombre:diaNombre(S.dia),avatar:avatarPerfil()?new URL(avatarPerfil(),location.href).href:'',ropa:nxSocialRopa()});
}
async function nxSocialServicio(id,m={}){
 if(!NX_CIUD_SESSION||!S||DEMO||NX_CIUD_RETORNO||NX_CIUD_CARGA)return;
 if(id==='sitho'||id==='modista'){
  const p=PTS.find(id==='sitho'?esComerciante:esModista),l=p?lugarDe(p):{ok:false,txt:'No disponible'};
  if(!l.ok){toast('🔒 '+l.txt);return}
  if(!Array.isArray(m.pos)||m.pos.length!==3||!m.pos.every(Number.isFinite)){toast('No se pudo guardar la posición');return}
  NX_CIUD_RETORNO=m.pos.slice();NX_CIUD_SERVICIO=id;NX_CIUD_SUSPENDIDO=false;
  if(!NX_CIUD_VOLVER_ORIGINAL){NX_CIUD_VOLVER_ORIGINAL=window.volver;window.volver=function(){if(NX_CIUD_RETORNO){nxSocialRegreso();return}return NX_CIUD_VOLVER_ORIGINAL?.apply(this,arguments)}}
  const c=nxSocialInicioCarga('servicio');nxSocialMostrarCarga();NX_CIUD_SESSION.send({tipo:'servicio_suspend'});
  const limite=Date.now()+1200;while(!NX_CIUD_SUSPENDIDO&&Date.now()<limite&&NX_CIUD_CARGA===c)await nxSocialEspera(25);
  if(NX_CIUD_CARGA!==c)return;
  nxSocialRestaurarControl();VOLVER='sSocial';
  try{
   if(id==='sitho')await abrirTienda(p);else {window._modistaRuta=null;await abrirModista(p);if(!MODV.abierto){nxSocialRegreso();return}}
   if(NX_CIUD_CARGA!==c)return;
   // irA requests the end of the official loading screen. Black remains until UI is ready.
   if(id==='modista'){const fin=Date.now()+20000;while(MODV.abierto&&!MODV.listo&&Date.now()<fin&&NX_CIUD_CARGA===c)await nxSocialEspera(50);if(!MODV.abierto||NX_CIUD_CARGA!==c)return}
   nxSocialTerminarCarga(false);
  }catch(e){console.error(e);if(NX_CIUD_RETORNO)nxSocialRegreso()}
  return;
 }

}
function nxSocialDescargarMetricas(){
 const data={version:'v445-beta-r10',navegador:navigator.userAgent,fecha:new Date().toISOString(),muestras:NX_CIUD_METRICAS,transiciones:NX_CIUD_TRANSICIONES};const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='nexotlan_rendimiento_beta.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),5000);
}
addEventListener('pagehide',()=>nxSocialCerrar(true));

let NX_CIUD_CHAT=false,NX_CIUD_PAUSA=false,NX_CIUD_DIALOGO=false,NX_CIUD_PAD=[],NX_CIUD_DIR=0,NX_CIUD_REP=0,NX_CIUD_PAUSA_T=-Infinity;
function nxSocialTogglePausa(){const t=performance.now();if(NX_CIUD_PORTAL||NX_CIUD_DIALOGO||NX_CIUD_CARGA||NX_CIUD_RETORNO||t-NX_CIUD_PAUSA_T<350)return;NX_CIUD_PAUSA_T=t;nxSocialPausa(!NX_CIUD_PAUSA)}
function nxSocialFocus(){const f=document.getElementById('nxSocialFrame');try{f.focus();f.contentWindow.focus();f.contentWindow.NXSocialFocus?.()}catch(e){}}
function nxSocialSon(k){try{window.nxUiSon?.(k)}catch(e){}}
function nxSocialVib(ms=35,f=.25){try{window.GP?.vibrar?.(ms,f)}catch(e){}}
function nxSocialCrearPausa(){
 if(document.getElementById('nxCiudadPausa'))return;
 const st=document.createElement('style');st.textContent=`#nxCiudadPausa[hidden]{display:none!important}#nxCiudadPausa .mp-op:is(:hover,:focus-visible,.on){outline:0;transform:translateX(7px);color:#1a0f00;filter:drop-shadow(0 0 7px rgba(255,200,80,.75))}#nxCiudadPausa .mp-op:is(:hover,:focus-visible,.on) .mn-g{opacity:1}#nxCiudadPausa .mp-op:is(:hover,:focus-visible,.on)::before{background:#fff;box-shadow:0 0 10px #fff}#nxCiudadPausa .mp-op.vol:is(:hover,:focus-visible,.on) .mn-g{background:linear-gradient(90deg,#ff8aa6,#ff2f5a 60%,#c4123c)}#nxCiudadPausa .mp-op.vol:is(:hover,:focus-visible,.on){color:white}#nxCiudadPausa .mp-re:is(:focus-visible,.on){outline:none;filter:drop-shadow(0 0 9px rgba(255,209,102,.95));transform:translateX(5px)}#nxCiudadPausa .mp-op b{white-space:normal;line-height:1.15;font-size:clamp(10px,calc(2.5 * var(--uh)),16px)}#nxCiudadPausa .mp-cu{padding:clamp(8px,2vw,22px);font-size:clamp(12px,calc(3.3 * var(--uh)),18px)}#nxCiudadPausa .mp-cu h2{margin:0 0 5px;font-size:clamp(15px,calc(4 * var(--uh)),26px)}#nxCiudadPausa .mp-cu p{margin:4px 0 10px}#nxCiudadPausa .nxciud-frases{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;margin-top:8px}#nxCiudadPausa .nxciud-frases .mp-op{width:100%;margin:0;padding:0 13px}#nxCiudadPausa .mp-cu>.mp-op{margin:0;width:100%;max-width:330px}#nxCiudadPausa .mp-op:focus{scroll-margin:12px}`;document.head.appendChild(st);
 const el=document.createElement('div');el.id='nxCiudadPausa';el.hidden=true;el.style.cssText='position:absolute;inset:0;z-index:149;overflow:hidden';
 el.innerHTML=`<div class="mp-fondo"></div><div class="mp-sa" role="dialog" aria-label="Pausa Distrito Convergente"><div class="mp-top"><div class="mp-placa"><span class="mp-pau"><i></i><i></i></span><div class="mp-tx"><small>PAUSA</small><b>DISTRITO CONVERGENTE</b></div></div><span class="mp-sp"></span><span class="mp-chip">BETA R10</span></div><div class="mp-izq"><button class="mp-re" data-accion="resume"><b>REANUDAR</b><small>START / ESC</small></button><button class="mp-op" data-accion="test"><i class="mn-g"></i><span class="ic">⚙</span><b>TESTEO</b></button><button class="mp-op" data-accion="export"><i class="mn-g"></i><span class="ic">↓</span><b>EXPORTAR MÉTRICAS</b></button><button class="mp-op" data-accion="reset"><i class="mn-g"></i><span class="ic">↻</span><b>REINICIAR POSICIÓN</b></button><button class="mp-op vol" data-accion="exit"><i class="mn-g"></i><span class="ic">⮌</span><b>VOLVER A AVENTURA</b></button></div><div class="mp-panel"><div class="mp-ph"><span class="mp-tag">DISTRITO CONVERGENTE</span><span class="ln"></span><em>EXPLORACIÓN SOCIAL</em></div><div class="mp-cu" style="color:#eef2ff"><h2 style="font-family:Orbitron;color:#ffd166">Exploración</h2><p>Recorre la ciudad y habla con sus habitantes.</p><p id="nxCiudadDatos"></p><p>Control: cruceta / stick · A confirmar · B volver</p><button class="mp-op" data-accion="vib"><i class="mn-g"></i><b>PROBAR VIBRACIÓN</b></button></div></div></div>`;
 document.getElementById('stage').appendChild(el);el.querySelectorAll('button').forEach(btn=>{btn.addEventListener('focus',()=>{el.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b===btn));btn.scrollIntoView({block:"nearest",inline:"nearest"})});btn.onclick=()=>{nxSocialSon('clic');nxSocialVib();switch(btn.dataset.accion){case'resume':nxSocialPausa(false);break;case'test':nxSocialDatos();break;case'export':nxSocialDescargarMetricas();break;case'reset':NX_CIUD_SESSION?.send({tipo:'reset'});nxSocialPausa(false);break;case'vib':nxSocialVib(150,.55);break;case'exit':nxSocialCerrar(true);abrirMenu();break;default:if(/^frase[0-3]$/.test(btn.dataset.accion)){NX_CIUD_SESSION?.send({tipo:"decir",id:Number(btn.dataset.accion.slice(-1))});nxSocialPausa(false)}}}});
}
function nxSocialDatos(){const v=NX_CIUD_METRICAS.at(-1),el=document.getElementById('nxCiudadDatos');if(el)el.textContent=v?`${Math.round(v.fps)} FPS · ${v.ms.toFixed(1)} ms · pico ${Number(v.max_frame_ms||0).toFixed(1)} ms · ${v.draw} draw · ${v.efectos} efectos · ${v.pasos||0} pasos · ${v.npc_activos||0} NPC próximos`:'Esperando métricas…';}
function nxSocialPausa(on,silent=false){
 const el=document.getElementById('nxCiudadPausa');if(!el)return;NX_CIUD_PAUSA=!!on;el.hidden=!on;
 if(!silent)NX_CIUD_SESSION?.send({tipo:'pausa_ui',on:!!on});
 if(on){nxSocialDatos();try{document.activeElement?.blur();window.focus()}catch(e){};el.querySelector('button').focus();nxSocialSon('abrir');nxSocialVib();}else if(!silent){nxSocialFocus();nxSocialSon('atras')}
}
function nxSocialPadTick(now){
 if(!NX_CIUD_SESSION){NX_CIUD_PAD=[];requestAnimationFrame(nxSocialPadTick);return}
 const g=[...(navigator.getGamepads?.()||[])].find(Boolean),b=g?g.buttons.map(x=>x.pressed):[],edge=i=>b[i]&&!NX_CIUD_PAD[i];
 if(NX_CIUD_SESSION&&!NX_CIUD_AR_PARTIDA&&!NX_CIUD_PORTAL&&!NX_CIUD_CARGA&&!NX_CIUD_RETORNO&&document.getElementById('sSocial')?.classList.contains('on')&&!NX_CIUD_DIALOGO&&!document.querySelector('.modal.on,.sob.on,.dlg.on')){
  if(edge(9)){nxSocialTogglePausa()}
  else if(NX_CIUD_PAUSA){const el=document.getElementById('nxCiudadPausa'),opts=[...el.querySelectorAll('button')],i=Math.max(0,opts.indexOf(document.activeElement));let dir=(b[13]||g?.axes[1]>.55?1:0)-(b[12]||g?.axes[1]<-.55?1:0);if(dir&&(dir!==NX_CIUD_DIR||now>=NX_CIUD_REP)){opts[(i+dir+opts.length)%opts.length]?.focus();NX_CIUD_REP=now+220;nxSocialVib(20,.15)}NX_CIUD_DIR=dir;if(edge(0))document.activeElement?.click();else if(edge(1))nxSocialPausa(false);
  }else if(NX_CIUD_CHAT){const delta=(edge(15)?1:0)-(edge(14)?1:0)+(edge(13)?2:0)-(edge(12)?2:0);if(delta)NX_CIUD_SESSION.send({tipo:'chat_mover',delta});else if(edge(0)||edge(2))NX_CIUD_SESSION.send({tipo:'chat_enviar'});else if(edge(1))NX_CIUD_SESSION.send({tipo:'chat_cerrar'});else if(edge(3))NX_CIUD_SESSION.send({tipo:'chat_siguiente'});
  }else if(edge(0))NX_CIUD_SESSION.send({tipo:'interactuar'});else if(edge(1))NX_CIUD_SESSION.send({tipo:'cerrar_dialogo'});else if(edge(3))NX_CIUD_SESSION.send({tipo:'chat_siguiente'});else if(edge(2))NX_CIUD_SESSION.send({tipo:'chat_enviar'});
 }
 NX_CIUD_PAD=b;requestAnimationFrame(nxSocialPadTick);
}
requestAnimationFrame(nxSocialPadTick);
addEventListener('keydown',e=>{if(!NX_CIUD_PAUSA)return;if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();nxSocialPausa(false)}else if(['ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();e.stopImmediatePropagation();const opts=[...document.querySelectorAll('#nxCiudadPausa button')],i=opts.indexOf(document.activeElement);opts[(i+(e.key==='ArrowUp'?-1:1)+opts.length)%opts.length]?.focus()}},true);

// Keep the R6 access repair and all IDs. Only update the displayed label.
function nxSocialNombre(){const b=document.getElementById('mnCiudadela');if(b&&!nxSocialHabilitado()){b.remove();return;}const t=b?.querySelector('b');if(t&&t.textContent!=='DISTRITO CONVERGENTE')t.textContent='DISTRITO CONVERGENTE';if(b)b.title='Distrito Convergente'}
function nxSocialInstalarNombre(){const n=document.getElementById('mnOps');if(n){new MutationObserver(nxSocialNombre).observe(n,{childList:true});nxSocialNombre()}const sec=document.getElementById('sSocial');if(sec)sec.setAttribute('aria-label','Distrito Convergente');const f=document.getElementById('nxSocialFrame');if(f)f.title='Distrito Convergente'}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',nxSocialInstalarNombre,{once:true});else nxSocialInstalarNombre();
const NX_VOZ_CACHE=new Map(), NX_VOZ_ULT=new Map();let NX_VOZ_TURNO=0,NX_VOZ_ACTIVA=null;
function nxSocialListaVoz(id){
 if(!['sitho','modista','nextor'].includes(id))return [];
 const disponibles=id==='nextor'?2:4;
 const L=typeof vocesGuia==='function'?vocesGuia(id):Array.from({length:disponibles},(_,i)=>id+'_voz_'+(i+1)+'.mp3');
 return [...new Set(L.filter(f=>typeof f==='string'&&!(id==='nextor'&&/nextor_voz_[34]\.mp3$/i.test(f))))].map(f=>f.includes('/')?f:DIR+'sonidos/'+f);
}
function nxSocialAudioContext(){return _ctxM=_ctxM||new (window.AudioContext||window.webkitAudioContext)()}
function nxSocialCargarVoz(u,c){
 if(NX_VOZ_CACHE.has(u))return NX_VOZ_CACHE.get(u);
 const p=fetch(u).then(r=>{if(!r.ok)throw Error('Audio no disponible');return r.arrayBuffer()}).then(b=>new Promise((ok,no)=>c.decodeAudioData(b,ok,no))).catch(()=>{NX_VOZ_CACHE.delete(u);return null});NX_VOZ_CACHE.set(u,p);return p;
}
function nxSocialPrecargarVoces(){try{if(MUTE)return;const c=nxSocialAudioContext();for(const id of ['nextor','sitho','modista'])for(const u of nxSocialListaVoz(id))nxSocialCargarVoz(u,c)}catch(e){}}
async function nxSocialVoz(id){
 const turno=++NX_VOZ_TURNO;
 try{if(MUTE)return;const c=nxSocialAudioContext();if(c.state==='suspended')await c.resume();
 const L=nxSocialListaVoz(id);if(!L.length)return;
 const clips=(await Promise.all(L.map(async u=>({u,b:await nxSocialCargarVoz(u,c)})))).filter(x=>x.b);
 if(turno!==NX_VOZ_TURNO||MUTE||!clips.length)return;
 const otros=clips.filter(x=>x.u!==NX_VOZ_ULT.get(id));const pool=otros.length?otros:clips;const elegido=pool[Math.floor(Math.random()*pool.length)];
 if(NX_VOZ_ACTIVA)try{NX_VOZ_ACTIVA.stop()}catch(e){}
 const src=c.createBufferSource(),g=c.createGain();src.buffer=elegido.b;const vol=Number(CFG.volumen_voz??1);g.gain.value=Math.max(0,Math.min(1.5,Number.isFinite(vol)?vol:1));src.connect(g).connect(c.destination);src.start();NX_VOZ_ULT.set(id,elegido.u);NX_VOZ_ACTIVA=src;src.onended=()=>{if(NX_VOZ_ACTIVA===src)NX_VOZ_ACTIVA=null;src.disconnect();g.disconnect()};
 }catch(e){console.warn('Voz NPC',e)}
}

function nxSocialCancelarVoz(){NX_VOZ_TURNO++;if(NX_VOZ_ACTIVA)try{NX_VOZ_ACTIVA.stop()}catch(e){}NX_VOZ_ACTIVA=null}

// El motor de Choques es online.html sin modificaciones. El iframe sólo transporta
// el código de sala entre los dos usuarios que ya confirmaron sus puestos.
let NX_CIUD_AR_PARTIDA=null;
function nxSocialDesmontarArena(){const a=NX_CIUD_AR_PARTIDA;NX_CIUD_AR_PARTIDA=null;if(a){a.frame.remove();a.ctx.finish()}}
function nxSocialCancelarArena(motivo){
 if(!NX_CIUD_AR_PARTIDA)return;
 nxSocialDesmontarArena();if(!NX_CIUD_SESSION)return;
 nxSocialInicioCarga('retorno');nxSocialMostrarCarga();musica('assets/nexotlan/musica/atrio.mp3');nxSocialCederControl();
 NX_CIUD_SESSION.send({tipo:'servicio_resume',nombre:String(S.nombre||'Nexotl').slice(0,18),monedas:S.monedas||0,dia:(S.dia||0)+1,dia_nombre:diaNombre(S.dia),avatar:avatarPerfil()?new URL(avatarPerfil(),location.href).href:'',ropa:nxSocialRopa()});
 if(motivo)toast(String(motivo).slice(0,100));
}
async function nxSocialPartidaArena(ctx){
 if(!NX_CIUD_SESSION||NX_CIUD_AR_PARTIDA||NX_CIUD_RETORNO||NX_CIUD_CARGA||!ctx.valid())throw Error('El Distrito no está disponible');
 const frame=document.createElement('iframe');frame.title='Choque Online';frame.allow='gamepad; fullscreen';frame.style.cssText='position:absolute;inset:0;width:100%;height:100%;border:0;background:#000;z-index:180';
 const a={frame,ctx,jugando:false,primeraCarga:false};NX_CIUD_AR_PARTIDA=a;const c=nxSocialInicioCarga('arena');nxSocialMostrarCarga();NX_CIUD_SESSION.send({tipo:'servicio_suspend'});musica('');
 const esperar=async(fn,ms=38000)=>{const fin=Date.now()+ms;while(Date.now()<fin){if(NX_CIUD_AR_PARTIDA!==a||!ctx.valid())throw Error('Preparación cancelada');try{const v=fn();if(v)return v}catch(e){}await nxSocialEspera(80)}throw Error('No se pudo preparar el Choque Online')};
 try{
  frame.addEventListener('load',()=>{if(!a.primeraCarga){a.primeraCarga=true;return}if(a.jugando&&NX_CIUD_AR_PARTIDA===a)nxSocialCancelarArena('')});
  frame.src='online.html';document.getElementById('stage').appendChild(frame);
  const doc=()=>frame.contentDocument,w=()=>frame.contentWindow,el=id=>doc()?.getElementById(id);
  await esperar(()=>w()?.ONLINE&&el('onCrear')&&el('onUnir'));
  el('onNombre').value=(String(S.nombre||'Nexotl').trim()||'Nexotl').slice(0,18);
  if(ctx.rol==='host'){
   el('onCrear').click();const code=await esperar(()=>w().ONLINE.rol==='host'&&/^[A-Z0-9]{5}$/.test(w().ONLINE.code||'')&&el('onSalaCod')?.textContent===w().ONLINE.code?w().ONLINE.code:null);
   await ctx.publish(code);await esperar(()=>w().ONLINE.rivalOnline&&w().ONLINE.rivalNombre===ctx.rival&&el('onJugar')&&el('onJugar').style.display!=='none');
   if(!ctx.valid())throw Error('El otro Nexotl salió de la Arena');el('onJugar').click();
  }else{
   el('onCode').value=ctx.codigo;el('onUnir').click();
  }
  await esperar(()=>w().ONLINE.jugando&&el('bootScreen')?.classList.contains('hide'));
  a.jugando=true;try{await ctx.started()}catch(e){console.warn('No se pudo liberar la reserva de Arena',e)}await nxSocialTerminarCarga(false);if(NX_CIUD_AR_PARTIDA===a){frame.focus();w().focus()}
 }catch(e){if(NX_CIUD_AR_PARTIDA===a){await ctx.abort(String(e?.message||e));if(NX_CIUD_AR_PARTIDA===a)nxSocialCancelarArena('No se pudo preparar el Choque')}throw e}
}
