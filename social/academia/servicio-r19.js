/* NEXOTLÁN 466r19b (interfaz 472a) · adapter to the existing social/Adventure service lifecycle. */
'use strict';
let NX_ACADEMIA_ACTIVA=null,NX_ACADEMIA_CARGA=null;
function nxAcademiaCerrar(){if(NX_ACADEMIA_ACTIVA){NX_ACADEMIA_ACTIVA.cerrar();NX_ACADEMIA_ACTIVA=null;}NX_ACADEMIA_CARGA=null;}
function nxAcademiaAutorizada(){return !!(NX_CIUD_SESSION&&S&&S===NX_R14_PARTIDA&&SLOT===NX_R14_SLOT&&!DEMO&&!EDITOR&&nxSocialHabilitado()&&NX_SOCIAL_ACCESO?.auth?.currentUser?.uid===nxSocialId());}
function nxAcademiaCargar(url,tipo){return new Promise((resolve,reject)=>{const e=document.createElement(tipo==='js'?'script':'link');let t;function fin(err){clearTimeout(t);e.onload=e.onerror=null;if(err){e.remove();reject(err)}else resolve(e)}e.onload=()=>fin();e.onerror=()=>fin(Error('No se pudo cargar '+url));if(tipo==='js')e.src=url;else{e.rel='stylesheet';e.href=url;}t=setTimeout(()=>fin(Error('Tiempo de carga excedido')),9000);document.head.appendChild(e)});}
async function nxAcademiaRecursos(){const dir='social/academia/',v='?v=466r19b',ui='?v=472a';if(window.NXAcademia?.UI!=='472a')await nxAcademiaCargar(dir+'academia-r19.js'+ui,'js');if(!document.getElementById('nxAcademiaEstilo')){const l=await nxAcademiaCargar(dir+'academia-r19.css'+ui,'css');l.id='nxAcademiaEstilo';}const ctrl=new AbortController(),t=setTimeout(()=>ctrl.abort(),9000);try{const r=await fetch(dir+'preguntas-r19.json'+v,{signal:ctrl.signal});if(!r.ok)throw Error('Banco no disponible');const b=await r.json();window.NXAcademia.validar(b);return b;}finally{clearTimeout(t)}}
function nxAcademiaDisponible(){return nxAcademiaAutorizada()&&window.NXAcademia.elegible(S.distrito_academia,window.NXAcademia.fecha());}
async function nxAcademiaPremiar(n,d,elegible){
 const A=window.NXAcademia;const practica={ok:true,txt:'Práctica completada · sin recompensa adicional.'};if(!elegible||d!==A.fecha()||!Number.isInteger(n)||n<0||n>5)return practica;
 const commit=()=>{if(!nxAcademiaAutorizada()||NX_CIUD_SERVICIO!=='academia'||!NX_ACADEMIA_ACTIVA)return {ok:false,txt:'Sesión terminada. No se abonaron monedas.'};const hoy=A.fecha();if(d!==hoy||!A.elegible(S.distrito_academia,hoy))return practica;
 const ant=S.distrito_academia,mon=S.monedas,u=S.u;const saldo=Number(mon||0),cantidad=A.premio(n);if(!Number.isSafeInteger(saldo)||saldo<0||saldo>Number.MAX_SAFE_INTEGER-cantidad)return {ok:false,txt:'No se pudo validar el saldo.'};
 try{const slots=leerSlots();const stored=slots[SLOT];if(stored&&!A.elegible(stored.distrito_academia,hoy))return practica;
 if(stored&&Number(stored.u)>Number(S.u))return {ok:false,txt:"Hay una partida más reciente. Vuelve a cargar tu progreso antes de reclamar."};
 S.distrito_academia={dia:hoy,aciertos:n,monedas:cantidad,record:Math.max(n,Number(ant?.record)||0)};S.monedas=saldo+cantidad;S.u=Date.now();slots[SLOT]=S;localStorage.setItem(SLOTS_KEY,JSON.stringify(slots));}
 catch(e){if(ant===undefined)delete S.distrito_academia;else S.distrito_academia=ant;S.monedas=mon;S.u=u;return {ok:false,txt:'No se pudo guardar. No se abonaron monedas.'};}
 try{if(!window.CHH_STEAM&&typeof nubeSlot==='function')nubeSlot(SLOT,S)}catch(e){}
 try{const h=$('hMon');if(h)h.innerHTML='<i class="mn"></i> '+S.monedas;nxSocialHud();if(cantidad&&!MUTE)sonMonedas();}catch(e){}
 return {ok:true,txt:cantidad?`+${cantidad} monedas · Recompensa diaria guardada.`:'Resultado guardado · Sin monedas por cero aciertos.'};};
 if(navigator.locks?.request){try{return await navigator.locks.request('nx-academia-'+nxSocialId()+'-'+SLOT,commit)}catch(e){return {ok:false,txt:'No se pudo guardar el resultado.'}}}return commit();}
async function nxAcademiaAbrir(m){
 if(NX_ACADEMIA_CARGA||NX_ACADEMIA_ACTIVA||!nxAcademiaAutorizada())return;
 const p=m?.pos;if(!Array.isArray(p)||p.length!==3||!p.every(Number.isFinite)||Math.abs(p[1]-10.8)>.85||Math.hypot(p[0]+54.6,p[2]+18)>3.1)return;
 const session=NX_CIUD_SESSION,partida=S;NX_CIUD_RETORNO=p.slice();NX_CIUD_SERVICIO='academia';NX_CIUD_SUSPENDIDO=false;const c=nxSocialInicioCarga('servicio');NX_ACADEMIA_CARGA=c;nxSocialMostrarCarga();session.send({tipo:'servicio_suspend'});
 try{const limite=Date.now()+2500;while(!NX_CIUD_SUSPENDIDO&&Date.now()<limite&&NX_CIUD_CARGA===c)await nxSocialEspera(25);if(NX_CIUD_CARGA!==c)return;if(!NX_CIUD_SUSPENDIDO)throw Error('La escena no confirmó la pausa');const bank=await nxAcademiaRecursos();if(NX_CIUD_CARGA!==c||NX_CIUD_SESSION!==session)return;if(S!==partida||!nxAcademiaAutorizada())throw Error('Sesión cambiada');
 NX_ACADEMIA_ACTIVA=window.NXAcademia.montar(document.getElementById('stage'),bank,{estado:nxAcademiaDisponible,finalizar:nxAcademiaPremiar,salir:()=>{if(NX_CIUD_SERVICIO==='academia'&&NX_CIUD_RETORNO)nxSocialRegreso();}});NX_ACADEMIA_CARGA=null;await nxSocialTerminarCarga(false);
 }catch(e){console.warn('Academia del Distrito',e);if(NX_CIUD_SESSION===session&&NX_CIUD_SERVICIO==='academia'&&NX_CIUD_RETORNO){nxSocialRegreso();toast('Academia no disponible. Intenta nuevamente.');}}
}
