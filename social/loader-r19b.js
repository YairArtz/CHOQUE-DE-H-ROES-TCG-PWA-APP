'use strict';
(()=>{
const permitido=()=>{try{return parent!==window&&parent.location.origin===location.origin&&parent.nxSocialFrameAutorizado(window)===true}catch(e){return false}};
if(!permitido()){const l=document.getElementById('carga');if(l)l.textContent='Distrito Convergente · Acceso exclusivo para testers. Entra desde Modo Aventura.';document.getElementById('mov')?.remove();document.getElementById('acciones')?.remove();return;}
const F=window.fetch.bind(window);window.fetch=function(u,o){const s=typeof u==='string'?u:u?.url||'';if(s.split('?')[0].endsWith('/index.wasm')){return Promise.all(['../tramo/index.wasm.p1','../tramo/index.wasm.p2'].map(p=>F(p,o).then(r=>{if(!r.ok)throw Error('Motor '+r.status);return r.arrayBuffer()}))).then(b=>{const t=new Uint8Array(b.reduce((n,x)=>n+x.byteLength,0));let k=0;for(const x of b){t.set(new Uint8Array(x),k);k+=x.byteLength}return new Response(t,{headers:{'Content-Type':'application/wasm','Content-Length':String(t.byteLength)}})})}if(s.split('?')[0].endsWith('index-r19b.pck')){const v=new URL(s,location.href);v.searchParams.set('v','466r19b');return F(v.href,{...o,cache:'no-store'})}return F(u,o)};
const label=document.getElementById('carga');const engine=new Engine({executable:'../tramo/index',mainPack:'index-r19b.pck',canvas:document.getElementById('canvas'),canvasResizePolicy:2,focusCanvas:true,ensureCrossOriginIsolationHeaders:false});
const heroesR17 = [["assets/nexotlan/personajes/heroes_distrito/tunita.glb","tunita.glb"],["assets/nexotlan/sonidos/heroes_distrito/tunita_1.mp3","tunita_1.mp3"],["assets/nexotlan/sonidos/heroes_distrito/tunita_2.mp3","tunita_2.mp3"],["assets/nexotlan/sonidos/heroes_distrito/tunita_3.mp3","tunita_3.mp3"],["assets/nexotlan/personajes/heroes_distrito/vulcar.glb","vulcar.glb"],["assets/nexotlan/sonidos/heroes_distrito/vulcar_1.mp3","vulcar_1.mp3"],["assets/nexotlan/sonidos/heroes_distrito/vulcar_2.mp3","vulcar_2.mp3"],["assets/nexotlan/sonidos/heroes_distrito/vulcar_3.mp3","vulcar_3.mp3"]];
heroesR17.push(["assets/nexotlan/personajes/koatl_chibi.glb","koatl.glb"]);
const fase=(etapa)=>{try{parent.postMessage({nxSocial:1,dir:'frame',m:{tipo:'carga_fase',fase:'inicio',etapa,version:'466r19b'}},location.origin)}catch(e){}};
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
  }catch(e){console.warn('Recurso de héroe no disponible:',nombre,e);}finally{clearTimeout(timer);}
 }));
}
cargarHeroesR17().then(()=>{fase('motor y PCK');return engine.startGame({onProgress:(n,t)=>{if(t)label.textContent='Cargando Distrito Convergente… '+Math.round(n/t*100)+'%'}})}).then(()=>{label.remove()}).catch(e=>{label.textContent='No se pudo iniciar Distrito Convergente: '+e.message;parent.postMessage({nxSocial:1,dir:'frame',m:{tipo:'error',mensaje:String(e)}},location.origin)});
})();
