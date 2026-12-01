// Arena: two independently owned seats. Realtime Database transactions arbitrate claims.
// The original online.html creates and joins the actual Choque room; this only coordinates readiness.
function nxArenaTransport({db,uid,nombre,send,onMatch,onCancel,position,flush,online,clock=()=>Date.now(),stamp=()=>firebase.database.ServerValue.TIMESTAMP}) {
 const base=db.ref('ciudadela_beta/v1/salas/plaza/arena/puestos');
 let local='',token='',slots={},busy=false,closed=false,match=null,seq=0,releasing=null,heartbeat=false,lastDraw='';
 const fresh=s=>s&&typeof s.uid==='string'&&typeof s.token==='string'&&s.listo===true&&Number.isFinite(s.ts)&&clock()-s.ts<22000;
 const current=k=>fresh(slots[k])?slots[k]:null;
 const own=()=>local&&current(local)?.uid===uid&&current(local)?.token===token;
 const other=()=>local==='A'?'B':'A';
 const near=k=>{const p=position();return p&&Math.hypot(p.x-49.4,p.y-10.8,p.z-(k==='A'?-20.2:-15.8))<1.45};
 const notice=texto=>send({tipo:'arena_aviso',texto});
 const draw=()=>{const puestos={};for(const k of ['A','B'])if(current(k))puestos[k]={nombre:String(current(k).nombre||'Nexotl').slice(0,18)};const msg={tipo:'arena_estado',puestos,local:own()?local:'',estado:match?'preparando':''};const key=JSON.stringify(msg);if(key!==lastDraw){lastDraw=key;send(msg)}};
 const valid=m=>!closed&&online()&&own()&&current(other())?.token===m.peer&&current(local)?.token===m.token;
 function release(){if(releasing)return releasing;const k=local,t=token;local='';token='';draw();if(!k)return Promise.resolve();releasing=Promise.resolve().then(async()=>{try{const r=base.child(k);await r.transaction(v=>v&&v.uid===uid&&v.token===t?null:undefined);await r.onDisconnect().cancel()}catch(e){console.warn('Arena liberar',e)}}).finally(()=>{releasing=null});return releasing}
 async function cancel(reason){const m=match;match=null;seq++;const liberar=release();if(m&&!m.started)onCancel?.(reason);if(reason)notice(reason);await liberar}
 async function toggle(k){
  if(closed||busy||match||!online()||!['A','B'].includes(k)||!near(k))return;
  busy=true;try{
   if(releasing)await releasing;
   if(closed||!online()||!near(k))return;
   if(local===k){await release();notice('Ya no estás listo');return}
   if(local)await release();
   await flush();if(closed||!online()||!near(k))return;
   const t=Array.from(crypto.getRandomValues(new Uint8Array(16)),x=>x.toString(16).padStart(2,'0')).join('');const r=base.child(k);
   const res=await r.transaction(v=>!v||!fresh(v)?{uid,nombre:(String(nombre).trim()||"Nexotl").slice(0,18),token:t,listo:true,ts:stamp(),rival:'',codigo:'',iniciado:false}:undefined,undefined,false);
   if(!res.committed){notice('El puesto está ocupado');return}
   local=k;token=t;await r.onDisconnect().remove();
   if(closed||!online()||!near(k)){await release();return}
   notice('Listo · esperando al otro Nexotl');
  }catch(e){await release();notice('No se pudo reservar el puesto');console.warn('Arena listo',e)}finally{busy=false;draw();evaluate()}
 }
 async function publish(m,code){if(!valid(m)||local!=='A'||!/^([A-Z0-9]{5})$/.test(code))throw Error('La preparación de la Arena cambió');const r=base.child('A');const res=await r.transaction(v=>v?.uid===uid&&v.token===m.token?{...v,codigo:code,rival:m.peer,ts:stamp()}:undefined,undefined,false);if(!res.committed||!valid(m))throw Error('El rival abandonó el puesto')}
 async function started(m){if(!valid(m))throw Error('El otro jugador ya no está listo');m.started=true;const k=local;const res=await base.child(k).transaction(v=>v?.uid===uid&&v.token===m.token?{...v,iniciado:true,ts:stamp()}:undefined,undefined,false);if(!res.committed)throw Error('La reserva de Arena cambió');evaluate()}
 function evaluate(){
  if(closed)return;draw();if(busy)return;
  if(match){if(match.started){if(local&&(!current(other())||current(other())?.iniciado===true))release();return}if(!valid(match)){cancel('El otro Nexotl abandonó la preparación');return}return}
  if(!own()||!current(other())||!online())return;
  const a=current('A'),b=current('B');if(a.uid===b.uid||a.iniciado||b.iniciado)return;
  if(local==='B'&&(!/^[A-Z0-9]{5}$/.test(a.codigo)||a.rival!==b.token))return;
  const m={token,peer:current(other()).token,started:false,seq:++seq};match=m;
  const ctx={rol:local==='A'?'host':'guest',codigo:local==='B'?a.codigo:'',rival:current(other()).nombre,valid:()=>match===m&&valid(m),publish:code=>publish(m,code),started:()=>started(m),abort:reason=>cancel(reason),finish:()=>{match=null;release()}};
  notice('Ambos listos · preparando Choque');
  Promise.resolve().then(()=>onMatch(ctx)).catch(e=>{if(match===m&&!m.started)cancel(String(e?.message||e))});
 }
 const cb=s=>{slots=s.val()||{};evaluate()};base.on('value',cb,e=>notice('Arena: '+String(e?.message||e).slice(0,80)));
 const timer=setInterval(async()=>{
  if(closed||busy)return;
  if(local&&!match&&(!online()||!near(local))){await release();return}
  if(local&&own()&&online()&&!heartbeat){heartbeat=true;const k=local,t=token;try{const res=await base.child(k).transaction(v=>v?.uid===uid&&v.token===t?{...v,ts:stamp()}:undefined,undefined,false);if(!res.committed&&local===k&&token===t&&!match?.started)await cancel('Se perdió la reserva de Arena')}catch(e){if(local===k&&token===t&&!match?.started)await cancel('Se perdió la reserva de Arena')}finally{heartbeat=false}}
  evaluate();
 },4500);
 return {toggle,pos:k=>{if(local&&!match&&k!==local)release()},close:()=>{if(closed)return;closed=true;clearInterval(timer);base.off('value',cb);release()},disconnect:()=>{if(!match?.started)cancel('Conexión perdida');else release()},draw};
}

'use strict';
// Transporte aislado. No modifica perfiles, barajas ni inventarios.
window.NXSocial = (()=>{
 const SDK='https://www.gstatic.com/firebasejs/10.12.2/';const PATH='ciudadela_beta/v1/salas/plaza/presencia';
 const loadScript=src=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=()=>no(Error('No se pudo cargar Firebase'));document.head.appendChild(s)});
 let fbLoad;async function sdk(){if(!fbLoad)fbLoad=(async()=>{if(!window.firebase)await loadScript(SDK+'firebase-app-compat.js');if(!firebase.auth)await loadScript(SDK+'firebase-auth-compat.js');if(!firebase.database)await loadScript(SDK+'firebase-database-compat.js')})();try{await fbLoad}catch(e){fbLoad=null;throw e}}
 // Auth isolated from the game's normal cloud save and Online module.
 async function authorize(id){
  let app;
  try{
   if(typeof id!=='string'||!/^CHH-[0-9]+$/.test(id))throw Error('ID de tester no válida');
   const res=await fetch('social/firebase-beta.json',{cache:'no-store'});
   if(!res.ok)throw Error('Falta configuración del Distrito');
   const opciones=await res.json();if(opciones.habilitado!==true)throw Error('Pruebas del Distrito desactivadas');
   await sdk();const cfg=opciones.firebase||window.CHH_CONFIG?.firebase;
   if(!cfg?.databaseURL)throw Error('Falta configuración web de Firebase');
   const token=await window.CHH_AUTH?.firebaseToken?.();
   if(!token)throw Error('Inicia sesión con tu PIN en Mi Perfil');
   app=firebase.initializeApp(cfg,'nx-ciudadela-tester-'+Date.now()+'-'+Math.random().toString(36).slice(2));
   const auth=app.auth();await auth.setPersistence(firebase.auth.Auth.Persistence.NONE);
   const cred=await auth.signInWithCustomToken(token);
   if(cred.user?.uid!==id)throw Error('El ID autenticado no coincide con tu perfil');
   const db=app.database();
   // A successful protected read proves the signed identity is allowed by server rules.
   await db.ref(PATH).orderByChild('ts').limitToLast(1).once('value');
   return {app,auth,db,uid:cred.user.uid,arenaHabilitada:opciones.arena===true};
  }catch(e){if(app)await app.delete().catch(()=>{});throw e;}
 }
 function sanitize(m){if(!m||!['estado','frase'].includes(m.tipo))return null;if(m.tipo==='frase')return Number.isInteger(m.id)&&m.id>=0&&m.id<16?{tipo:'frase',id:m.id}:null;const {x,y,z,giro,anim}=m;if(![x,y,z,giro].every(Number.isFinite)||Math.abs(x)>250||Math.abs(z)>300||y< -10||y>60||Math.abs(giro)>7||!['reposo','caminar','correr'].includes(anim))return null;return {tipo:'estado',x,y,z,giro,anim}}
 function open({frame,perfil,acceso,onSalir,onServicio,onMetricas,onExportar,onPausa,onPausaEstado,onDialogo,onChatSelector,onPaso,onAgua,onVozHeroe,onDescansar,onVoz,onPortal,onEscenaLista,onSuspendido,onError,onArena,onArenaCancelar}){
  if(!acceso?.app||!acceso?.uid||acceso.auth?.currentUser?.uid!==acceso.uid)throw Error('Sesión de tester requerida');
  // R12: caché local de snapshots reales, tolerancia a cortes breves y escritura única en vuelo.
  const REMOTE_TTL=8000,REMOVE_GRACE=1200,REPLAY_MS=650,CONNECTION_GRACE=3000;
  let closed=false,app=acceso.app,auth=acceso.auth,db=acceso.db,uid=acceso.uid,own,query,conn,onConn,onAdd,onChange,onRemove,ready=false,connected=false,confirmed=false,shownOnline=false,pending=null,last=null,lastSend=0,frase=-1,fraseSeq=0,lastFrase=0,frasePendiente=null;
  const peers=new Map();let timer,timeout,offlineTimer,arena=null,arenaHabilitada=acceso.arenaHabilitada,serverOffset=0,epoch=0,retryAt=0,suspended=false;
  const net={acks:0,errores:0,cortes:0,reconexiones:0,recibidos:0,repetidos:0,salidas:0,ack_ms:null,ack_max_ms:0};
  const rawSend=m=>{if(!closed&&frame.contentWindow)frame.contentWindow.postMessage({nxSocial:1,dir:'parent',m},location.origin)};
  const send=m=>{if(m.tipo==='servicio_suspend')suspended=true;if(m.tipo==='servicio_resume')suspended=false;rawSend(m);if(m.tipo==='servicio_resume'&&confirmed)replay(true)};
  const status=(online,estado)=>{shownOnline=online;rawSend({tipo:'conexion',online,estado,uid:uid||''})};
  const nowServer=()=>Date.now()+serverOffset;
  const isFresh=(p,t=Date.now())=>p&&t-p.received<=REMOTE_TTL&&nowServer()-p.ts<=REMOTE_TTL&&(!p.removeAt||t<p.removeAt);
  function forget(id){if(!peers.delete(id))return;net.salidas++;rawSend({tipo:'salida',uid:id})}
  function deliver(p,t=Date.now(),repeated=false){if(!confirmed||suspended||!isFresh(p,t))return;rawSend(p.m);p.forwarded=t;if(repeated)net.repetidos++}
  function replay(force=false){const t=Date.now();for(const [id,p] of peers){if(!isFresh(p,t)){forget(id);continue}if(force||t-p.forwarded>=REPLAY_MS)deliver(p,t,true)}}
  function rejectPhrase(){if(frasePendiente!==null){rawSend({tipo:'frase_confirmada',id:frasePendiente.id,online:false});frasePendiente=null}}
  function lost(reason,immediate=false){
   rejectPhrase();if(confirmed){net.cortes++;arena?.disconnect()}confirmed=false;
   if(immediate){clearTimeout(offlineTimer);offlineTimer=null;peers.clear();status(false,reason);return}
   if(!shownOnline){status(false,reason);return}
   if(!offlineTimer)offlineTimer=setTimeout(()=>{offlineTimer=null;if(!closed&&!confirmed)status(false,reason)},CONNECTION_GRACE);
  }
  function fail(e,terminal=true){net.errores++;const denied=/permission.denied|permission_denied|unauthenticated|invalid.token/i.test(String(e?.code||'')+' '+String(e?.message||e));if(terminal||denied){connected=false;epoch++;lost('Sin conexión: '+String(e?.message||e).slice(0,120),true)}else{retryAt=Date.now()+1000;lost('Reconectando…')}console.warn('Ciudadela Firebase',e)}
  function incoming(s){
   if(closed||s.key===uid)return;const v=s.val();if(!v||typeof v!=='object')return;const m=sanitize({...v,tipo:'estado'});
   if(!m||typeof v.nombre!=='string'||!['heroe','heroina'].includes(v.modelo)||!Number.isFinite(v.ts)||v.ts<nowServer()-REMOTE_TTL||v.ts>nowServer()+120000)return;
   const prev=peers.get(s.key);if(prev&&v.ts<prev.ts)return;
   const t=Date.now(),p={m:{...m,uid:s.key,modelo:v.modelo,nombre:v.nombre.slice(0,18)},ts:v.ts,received:t,forwarded:prev?.forwarded||0,removeAt:0,fraseSeq:v.fraseSeq};
   peers.set(s.key,p);net.recibidos++;deliver(p,t);
   if(confirmed&&!suspended&&prev&&prev.fraseSeq!==v.fraseSeq&&Number.isInteger(v.frase)&&v.frase>=0&&v.frase<16)rawSend({tipo:'frase',uid:s.key,id:v.frase});
  }
  async function connect(){
   try{if(closed)return;if(auth.currentUser?.uid!==uid)throw Error('Sesión de tester vencida');try{serverOffset=Number((await db.ref('.info/serverTimeOffset').once('value')).val())||0}catch(e){};if(closed)return;
    own=db.ref(PATH+'/'+uid);query=db.ref(PATH).orderByChild('ts').limitToLast(25);conn=db.ref('.info/connected');await query.once('value');if(closed)return;
    onAdd=s=>incoming(s);onChange=s=>incoming(s);onRemove=s=>{const p=peers.get(s.key);if(p&&!p.removeAt)p.removeAt=Date.now()+REMOVE_GRACE};query.on('child_added',onAdd,fail);query.on('child_changed',onChange,fail);query.on('child_removed',onRemove,fail);
    onConn=async s=>{if(closed)return;const gen=++epoch;connected=false;if(s.val()!==true){lost('Reconectando…');return}try{await own.onDisconnect().remove();if(closed||gen!==epoch)return;connected=true;retryAt=0;if(!shownOnline)status(false,'Verificando presencia…');flush(true)}catch(e){if(gen===epoch)fail(e)}};
    conn.on('value',onConn,fail);timer=setInterval(()=>{flush();replay()},200);
   }catch(e){fail(e)}
  }
  function flush(force=false){
   if(closed||!connected||!last||Date.now()<retryAt)return Promise.resolve(false);if(pending)return pending;
   const t=Date.now(),moving=last.anim!=='reposo';if(!force&&t-lastSend<(moving?200:1500)&&fraseSeq===last.fraseSent)return Promise.resolve(false);
   const gen=epoch,seq=fraseSeq,idFrase=frase,payload={x:last.x,y:last.y,z:last.z,giro:last.giro,anim:last.anim,nombre:perfil.nombre.slice(0,18),modelo:perfil.modelo,frase:idFrase,fraseSeq:seq,ts:firebase.database.ServerValue.TIMESTAMP};
   pending=Promise.resolve().then(()=>own.set(payload)).then(()=>{
    if(closed||gen!==epoch||!connected)return false;const ms=Date.now()-t;net.acks++;net.ack_ms=ms;net.ack_max_ms=Math.max(net.ack_max_ms,ms);lastSend=t;if(last)last.fraseSent=seq;
    if(frasePendiente?.seq===seq){rawSend({tipo:'frase_confirmada',id:frasePendiente.id,online:true});frasePendiente=null}
    if(!confirmed){confirmed=true;if(net.acks>1)net.reconexiones++;clearTimeout(offlineTimer);offlineTimer=null;status(true,'Firebase conectado');clearTimeout(timeout);replay(true);
     if(arenaHabilitada&&!arena&&onArena)arena=nxArenaTransport({db,uid,nombre:perfil.nombre,send,onMatch:onArena,onCancel:onArenaCancelar,position:()=>last,online:()=>confirmed,clock:nowServer,flush:flushArena});}
    return true;
   }).catch(e=>{if(!closed&&gen===epoch)fail(e,false);return false}).finally(()=>{pending=null});return pending;
  }
  async function flushArena(){
   let guard;try{const ok=await Promise.race([(async()=>{if(pending)await pending;if(!confirmed||closed)return false;return await flush(true)})(),new Promise(resolve=>{guard=setTimeout(()=>resolve(false),3500)})]);if(!ok||!confirmed||closed)throw Error('No se confirmó la presencia a tiempo');}finally{clearTimeout(guard)}
  }
  const networkMetrics=()=>({...net,confirmado:confirmed,pendiente:!!pending,remotos_cache:peers.size,ms_ultimo_ack:lastSend?Date.now()-lastSend:null});
  function recv(e){if(closed||e.origin!==location.origin||e.source!==frame.contentWindow||e.data?.nxSocial!==1||e.data.dir!=='frame')return;const m=e.data.m;if(!m||typeof m.tipo!=='string')return;switch(m.tipo){case'listo':if(ready)return;ready=true;send({tipo:'perfil',...perfil});status(false,'Conectando Firebase…');timeout=setTimeout(()=>{if(!confirmed)status(false,'Sin conexión · puedes explorar')},12000);connect();break;case'estado':{const v=sanitize(m);if(v)last={...v,fraseSent:last?.fraseSent??-1};break}case'frase':{const v=sanitize(m);if(v&&confirmed&&!frasePendiente&&Date.now()-lastFrase>=1900){frase=v.id;fraseSeq++;frasePendiente={id:v.id,seq:fraseSeq};lastFrase=Date.now();flush()}else if(v){send({tipo:"frase_confirmada",id:v.id,online:false})}break}case'arena_listo':arena?.toggle(m.puesto);if(!arena)send({tipo:'arena_aviso',texto:'Arena no habilitada'});break;case'arena_pos':arena?.pos(m.puesto);break;case'salir':onSalir();break;case'servicio':onServicio(String(m.id||''),m);break;case'metricas':onMetricas?.({...m,red:networkMetrics()});break;case'exportar':onExportar?.();break;case'pausa':onPausa?.();break;case'pausa_estado':onPausaEstado?.(m);break;case'dialogo':onDialogo?.(m);break;case'chat_selector':onChatSelector?.(m.on===true);break;case'portal_transicion':onPortal?.(m);break;case'voz':if(['nextor','sitho','modista'].includes(m.id))onVoz?.(m.id);break;case'agua':onAgua?.(m);break;case'descansar':onDescansar?.();break;case'voz_heroe':onVozHeroe?.(m.on===true);break;case'paso':if(['piedra','madera','portal'].includes(m.superficie))onPaso?.(m.superficie);break;case'escena_lista':onEscenaLista?.(m);break;case'servicio_suspendido':onSuspendido?.();break;case'error':status(false,'Error de carga');onError?.(m);break}}
  addEventListener('message',recv);
  function close(){if(closed)return;closed=true;arena?.close();removeEventListener('message',recv);clearInterval(timer);clearTimeout(timeout);clearTimeout(offlineTimer);peers.clear();if(query){query.off('child_added',onAdd);query.off('child_changed',onChange);query.off('child_removed',onRemove)}if(conn)conn.off('value',onConn);if(own)own.remove().catch(()=>{});if(app){const a=app;setTimeout(()=>a.delete().catch(()=>{}),500)}}
  return {close,send};
 }
 return {authorize,open,sanitize,PATH};
})();
