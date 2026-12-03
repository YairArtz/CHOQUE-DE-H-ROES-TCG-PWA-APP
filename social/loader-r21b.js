'use strict';
(()=>{
const permitido=()=>{try{return parent!==window&&parent.location.origin===location.origin&&parent.nxSocialFrameAutorizado(window)===true}catch(e){return false}};
if(!permitido()){const l=document.getElementById('carga');if(l)l.textContent='Distrito Convergente · Acceso exclusivo para testers. Entra desde Modo Aventura.';document.getElementById('mov')?.remove();document.getElementById('acciones')?.remove();return;}
const F=window.fetch.bind(window);window.fetch=function(u,o){const s=typeof u==='string'?u:u?.url||'';if(s.split('?')[0].endsWith('/index.wasm')){return Promise.all(['../tramo/index.wasm.p1','../tramo/index.wasm.p2'].map(p=>F(p,o).then(r=>{if(!r.ok)throw Error('Motor '+r.status);return r.arrayBuffer()}))).then(b=>{const t=new Uint8Array(b.reduce((n,x)=>n+x.byteLength,0));let k=0;for(const x of b){t.set(new Uint8Array(x),k);k+=x.byteLength}return new Response(t,{headers:{'Content-Type':'application/wasm','Content-Length':String(t.byteLength)}})})}if(s.split('?')[0].endsWith('index-r21b.pck')){const v=new URL(s,location.href);v.searchParams.set('v','490r21b');return F(v.href,{...o,cache:'no-store'})}return F(u,o)};
const label=document.getElementById('carga');const engine=new Engine({executable:'../tramo/index',mainPack:'index-r21b.pck',canvas:document.getElementById('canvas'),canvasResizePolicy:2,focusCanvas:true,ensureCrossOriginIsolationHeaders:false});
const heroesR17 = [["assets/nexotlan/personajes/heroes_distrito/tunita.glb","tunita.glb"],["assets/nexotlan/sonidos/heroes_distrito/tunita_1.mp3","tunita_1.mp3"],["assets/nexotlan/sonidos/heroes_distrito/tunita_2.mp3","tunita_2.mp3"],["assets/nexotlan/sonidos/heroes_distrito/tunita_3.mp3","tunita_3.mp3"],["assets/nexotlan/personajes/heroes_distrito/vulcar.glb","vulcar.glb"],["assets/nexotlan/sonidos/heroes_distrito/vulcar_1.mp3","vulcar_1.mp3"],["assets/nexotlan/sonidos/heroes_distrito/vulcar_2.mp3","vulcar_2.mp3"],["assets/nexotlan/sonidos/heroes_distrito/vulcar_3.mp3","vulcar_3.mp3"],["assets/nexotlan/sonidos/heroes_distrito/doctor_distrito.mp3","doctor_distrito.mp3"],["assets/nexotlan/sonidos/heroes_distrito/modista_distrito.mp3","modista_distrito.mp3"]];
heroesR17.push(["assets/nexotlan/personajes/koatl_chibi.glb","koatl.glb"]);
// v470 · modelos compartidos con las rutas (ya no van dentro del paquete del Distrito)
heroesR17.push(["assets/nexotlan/personajes/jugador.glb","jugador.glb"],["assets/nexotlan/personajes/jugadora.glb","jugadora.glb"],["assets/nexotlan/personajes/nextor.glb","nextor.glb"],["assets/nexotlan/personajes/sitho.glb","sitho.glb"],["assets/nexotlan/personajes/Monje_Nexotlan.glb","monje.glb"],["assets/nexotlan/arcades/Arcade_Koatl.glb","arcade_koatl.glb"],["assets/nexotlan/arcades/Arcade_Mostroscopy.glb","arcade_mostro.glb"],["assets/nexotlan/arcades/Arcade_CaballeroCristal.glb","arcade_dragon.glb"],["assets/nexotlan/tramos/modelos/casa_1.glb","casa_1.glb"],["assets/nexotlan/tramos/modelos/casa_2.glb","casa_2.glb"]);
const fase=(etapa)=>{try{parent.postMessage({nxSocial:1,dir:'frame',m:{tipo:'carga_fase',fase:'inicio',etapa,version:'490r21b'}},location.origin)}catch(e){}};
async function cargarHeroesR17(){
 fase('modelos y voces');
 label.textContent='Preparando héroes del Distrito…';
 await Promise.all(heroesR17.map(async ([ruta,nombre])=>{
  const ctrl=new AbortController();const timer=setTimeout(()=>ctrl.abort(),20000);
  try{
   const url=new URL('../'+ruta,location.href);
   const resp=await F(url.href,{signal:ctrl.signal});
   if(!resp.ok)throw Error('HTTP '+resp.status);
   const datos=await resp.arrayBuffer(), b=new Uint8Array(datos);
   const valido=nombre.endsWith('.glb') ? b.length>=12&&b[0]===103&&b[1]===108&&b[2]===84&&b[3]===70 : b.length>=4&&((b[0]===73&&b[1]===68&&b[2]===51)||(b[0]===255&&(b[1]&224)===224));
   if(!valido)throw Error('Formato no válido');
   await engine.preloadFile(datos,'/nx_heroes/'+nombre);
   if(nombre.endsWith('.mp3'))try{finVoz[nombre]=await finDeVoz(datos)}catch(e){}
  }catch(e){console.warn('Recurso de héroe no disponible:',nombre,e);}finally{clearTimeout(timer);}
 }));
 try{await engine.preloadFile(new TextEncoder().encode(JSON.stringify(finVoz)).buffer,'/nx_heroes/voces_fin.json')}catch(e){}
}
// v482 · ¿En qué segundo termina de hablar? (muchas grabaciones traen varios segundos de eco/silencio al final).
// Godot escribe el texto hasta ese punto en lugar de hasta el final del archivo.
const finVoz={};
async function finDeVoz(datos){
 const c=new OfflineAudioContext(1,1,22050);
 const buf=await new Promise((ok,mal)=>c.decodeAudioData(datos.slice(0),ok,mal));
 const d=buf.getChannelData(0),fr=Math.round(buf.sampleRate*.02),n=Math.floor(d.length/fr),db=new Float32Array(n);
 for(let i=0;i<n;i++){let s=0;for(let j=i*fr;j<(i+1)*fr;j++)s+=d[j]*d[j];db[i]=10*Math.log10(s/fr+1e-12)}
 const thr=Array.from(db).sort((a,b)=>a-b)[Math.floor(n*.9)]-18;
 let ult=n-1;while(ult>0&&db[ult]<=thr)ult--;
 return Math.min(buf.duration,(ult+1)*.02+.15);
}
// v469 · los modelos y texturas van en un paquete aparte (se descarga una vez y queda en caché; el código pesa ~1.3 MB)
async function cargarRecursos(){
 fase('recursos');label.textContent='Cargando recursos del Distrito…';
 const r=await F(new URL('recursos-r20g.pck',location.href).href);if(!r.ok)throw Error('Recursos '+r.status);
 const total=+r.headers.get('Content-Length')||0;let buf;
 if(r.body&&total){const lect=r.body.getReader(),partes=[];let n=0;for(;;){const {done,value}=await lect.read();if(done)break;partes.push(value);n+=value.length;label.textContent='Cargando recursos del Distrito… '+Math.min(99,Math.round(n/total*100))+'%'}
  buf=new Uint8Array(n);let k=0;for(const p of partes){buf.set(p,k);k+=p.length}}else buf=new Uint8Array(await r.arrayBuffer());
 await engine.preloadFile(buf,'/nx_distrito/recursos.pck');
}
// v476 · Carga en paralelo: el motor (wasm), los héroes y los recursos se descargan al mismo tiempo.
const motor=engine.init('../tramo/index').catch(e=>{throw Error('Motor: '+(e?.message||e))});
Promise.all([motor,cargarHeroesR17(),cargarRecursos()]).then(()=>{fase('motor y PCK');return engine.startGame({onProgress:(n,t)=>{if(t)label.textContent='Cargando Distrito Convergente… '+Math.round(n/t*100)+'%'}})}).then(()=>{label.remove()}).catch(e=>{label.textContent='No se pudo iniciar Distrito Convergente: '+e.message;parent.postMessage({nxSocial:1,dir:'frame',m:{tipo:'error',mensaje:String(e)}},location.origin)});
})();
