/* NEXOTLÁN 497-508 · Arcade Nexotlan (Lonja) · anfitrión de minijuegos en iframe del mismo origen. */
(function(root){'use strict';
const UI='490a',PREFIJO={koatl_lite:'koatl-lite:',mostroscopy:'mostroscopy:',vuelo_dragon:'vuelo-dragon:'};      // v506 · + Vuelo de Dragón      // v502 · + Mostroscopy
function montar(host,api){
  const juego=String(api.juego||'');const pre=PREFIJO[juego];if(!pre)throw Error('Arcade sin juego');
  let vivo=true,listo=false;
  const nonce=(root.crypto?.randomUUID?.()||Date.now().toString(36)+Math.random().toString(36).slice(2)).replace(/[^a-z0-9-]/gi,'');
  if(!document.getElementById('nxArcEstilo')){const st=document.createElement('style');st.id='nxArcEstilo';st.textContent=
   '#nxArcade{position:fixed;inset:0;z-index:9000;background:#05040d;display:flex;align-items:center;justify-content:center}'+
   '#nxArcade iframe{position:absolute;inset:0;width:100%;height:100%;border:0;background:#05040d;opacity:0;transition:opacity .35s}'+
   '#nxArcade iframe{pointer-events:none}#nxArcade.listo iframe{opacity:1;pointer-events:auto}#nxArcade.error iframe{display:none}#nxArcade .nxa-c{z-index:2}#nxArcade.listo iframe{opacity:1}#nxArcade .nxa-c{position:relative;text-align:center;font:700 clamp(12px,2.4vh,18px) Orbitron,monospace;letter-spacing:.22em;color:#ffd166}'+
   '#nxArcade .nxa-c small{display:block;margin-top:1em;font:600 clamp(11px,2vh,15px) Rajdhani,sans-serif;letter-spacing:.08em;color:#9fd8ff}'+
   '#nxArcade .nxa-x{display:none;margin:1.4em auto 0;padding:.6em 1.6em;border:2px solid #f0a52c;background:#0b1636;color:#ffd166;font:700 14px Orbitron,monospace;letter-spacing:.15em;cursor:pointer}'+
   '#nxArcade.error .nxa-x{display:block}#nxArcade.listo .nxa-c{display:none}';document.head.appendChild(st)}
  const caja=document.createElement('div');caja.id='nxArcade';
  const aviso=document.createElement('div');aviso.className='nxa-c';aviso.textContent='ENCENDIENDO MÁQUINA';
  const sub=document.createElement('small');sub.textContent='Arcade Nexotlan';aviso.append(sub);
  const x=document.createElement('button');x.className='nxa-x';x.textContent='VOLVER AL DISTRITO';aviso.append(x);
  const fr=document.createElement('iframe');fr.title='Arcade';fr.allow='fullscreen; gamepad; autoplay';fr.setAttribute('allowfullscreen','');
  caja.append(aviso,fr);document.body.appendChild(caja);
  // v499 · El arcade SIEMPRE en horizontal: intenta bloquear la orientación y, si el teléfono sigue vertical,
  // gira la caja 90° (igual que el escenario del juego). El iframe recibe un viewport horizontal y el toque se transforma solo.
  try{screen.orientation?.lock?.('landscape').catch(()=>{})}catch(_){}
  const orientar=()=>{if(!vivo)return;const w=innerWidth,h=innerHeight,vert=h>w&&matchMedia('(pointer:coarse)').matches;
    caja.classList.toggle('girado',vert);
    if(vert){caja.style.cssText=`inset:auto;top:0;left:0;width:${h}px;height:${w}px;transform-origin:top left;transform:rotate(90deg) translateY(-100%)`}else caja.style.cssText='';};
  addEventListener('resize',orientar);addEventListener('orientationchange',orientar);
  try{root.musica?.(null)}catch(_){}      // v498 · la música del Distrito se calla mientras suena el arcade (vuelve al regresar)
  const gpAnt=root.GP_PAUSA;root.GP_PAUSA=()=>true;      // el juego lee el mando por su cuenta: un solo receptor activo

  const enviar=t=>{try{fr.contentWindow?.postMessage({tipo:pre+t,sesion:nonce},location.origin)}catch(_){}};
  const fin=()=>{if(!vivo)return;cerrar();api.salir()};
  const msg=ev=>{
    if(!vivo||ev.source!==fr.contentWindow||ev.origin!==location.origin)return;
    const d=ev.data;if(!d||typeof d!=='object'||d.sesion!==nonce||typeof d.tipo!=='string'||!d.tipo.startsWith(pre))return;
    const t=d.tipo.slice(pre.length);
    if(t==='listo'){listo=true;clearTimeout(limite);caja.classList.add('listo');try{fr.focus();fr.contentWindow.focus()}catch(_){}}
    else if(t==='resultado'){Promise.resolve(api.arcade?.(d.resultado,juego)).catch(e=>console.warn('Arcade: resultado',e))}
    else if(t==='salir')fin();
    else if(t==='error')fallo(String(d.resultado?.detalle||'').slice(0,60));
  };
  addEventListener('message',msg);
  function fallo(det){if(!vivo||listo)return;clearTimeout(limite);caja.classList.add('error');aviso.firstChild.textContent='LA MÁQUINA NO RESPONDE';
    sub.textContent=det?'No se pudo cargar: '+det:'Revisa tu conexión e inténtalo de nuevo.';x.focus();
    // con mando: A o B regresa al Distrito (el control del Distrito está pausado mientras el arcade está abierto)
    const pad=setInterval(()=>{if(!vivo){clearInterval(pad);return}try{const g=[...navigator.getGamepads()].find(q=>q&&q.connected);if(g&&(g.buttons[0]?.pressed||g.buttons[1]?.pressed)){clearInterval(pad);fin()}}catch(_){}},120);}
  // v508 · con datos móviles la primera descarga del juego puede tardar: 45 s y aviso de descarga
  const limite=setTimeout(()=>fallo(''),45000);
  const lento=setTimeout(()=>{if(vivo&&!listo&&!caja.classList.contains('error')){aviso.firstChild.textContent='DESCARGANDO LA MÁQUINA';sub.textContent='La primera vez tarda un poco más. Después abre al instante.'}},6000);
  x.onclick=fin;x.addEventListener('pointerup',fin);
  const tecla=e=>{if(caja.classList.contains('error')&&(e.key==='Escape'||e.key==='Enter')){e.preventDefault();fin()}};addEventListener('keydown',tecla);
  orientar();
  fr.src='social/arcades/'+juego+'/index.html?sesion='+encodeURIComponent(nonce);
  function cerrar(){
    if(!vivo)return;vivo=false;clearTimeout(limite);enviar('desmontar');
    removeEventListener('message',msg);removeEventListener('keydown',tecla);removeEventListener('resize',orientar);removeEventListener('orientationchange',orientar);
    if(root.GP_PAUSA&&gpAnt!==undefined)root.GP_PAUSA=gpAnt;else if(gpAnt===undefined)try{delete root.GP_PAUSA}catch(_){root.GP_PAUSA=undefined}
    setTimeout(()=>{try{fr.src='about:blank'}catch(_){}caja.remove()},60);
    const av=root.NX_ARC_AVISO,at=root.NX_ARC_AVISO_TIT;root.NX_ARC_AVISO=root.NX_ARC_AVISO_TIT='';if(av)setTimeout(()=>{try{root.toast(av)}catch(_){}},1600);if(at)setTimeout(()=>{try{root.toast(at)}catch(_){}},4600);
  }
  return {cerrar};
}
root.NXArcade={UI,montar};
})(window);
