/* NEXOTLÁN 475 · Marco común de las actividades del Distrito (Taberna, Taller…).
   Misma línea visual que la Academia: un solo cursor (ratón, teclado y control mueven el mismo foco),
   el control global (gamepad.js) cede la entrada mientras la actividad está abierta. */
(function(root){'use strict';
function crear(host,o){
  const el=document.createElement('section');
  el.className='nxm';el.tabIndex=-1;el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');
  if(o.clase)el.classList.add(o.clase);
  el.innerHTML=`<div class="nxm-bg" aria-hidden="true"></div>
  <header class="nxm-head"><div class="nxm-tit"><small></small><h1></h1></div><div class="nxm-hud"></div><button type="button" class="nxm-close" aria-label="Salir">✕</button></header>
  <div class="nxm-scroll"><main class="nxm-main"></main></div>
  <footer class="nxm-foot"><span><i class="k a">A</i>Elegir</span><span><i class="k b">B</i>Salir</span><span><i class="k">✥</i>Moverse</span></footer>`;
  el.querySelector('small').textContent=o.sub||'DISTRITO CONVERGENTE';el.querySelector('h1').textContent=o.titulo||'';
  host.appendChild(el);
  const main=el.querySelector('main'),hud=el.querySelector('.nxm-hud');
  let dead=false,closing=false,gpLoop=0,gpPrev=[],gpNext=0,gpPrimero=true;
  const gpAntes=root.GP_PAUSA,gpPropio=()=>true;try{root.GP_PAUSA=gpPropio}catch(_){}
  const node=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n;};
  function btn(txt,fn,gold=false){const b=node('button','nxm-bt '+(gold?'gold':'sec'));b.type='button';b.append(node('span','',txt));b.addEventListener('click',fn);return b;}
  function panel(cls=''){main.replaceChildren();el.querySelector('.nxm-scroll').scrollTop=0;const p=node('article','nxm-panel '+cls);main.appendChild(p);return p;}
  function focus(n){if(!n)return;try{n.focus({preventScroll:false})}catch(_){try{n.focus()}catch(__){}}}
  function botones(){return Array.from(el.querySelectorAll('button:not(:disabled)')).filter(b=>b.offsetParent!==null);}
  function salir(){if(dead||closing)return;closing=true;o.salir&&o.salir();}
  el.querySelector('.nxm-close').onclick=salir;
  el.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;const b=e.target.closest&&e.target.closest('button');if(b&&!b.disabled&&document.activeElement!==b)focus(b);});
  function moveBy(dx,dy){
    const list=botones();if(!list.length)return;const cur=list.includes(document.activeElement)?document.activeElement:null;
    if(!cur){focus(list[0]);return;}
    const cr=cur.getBoundingClientRect(),cx=cr.left+cr.width/2,cy=cr.top+cr.height/2;let best=null,bs=Infinity;
    for(const b of list){if(b===cur)continue;const r=b.getBoundingClientRect(),vx=r.left+r.width/2-cx,vy=r.top+r.height/2-cy;
      if(dx>0&&vx<8)continue;if(dx<0&&vx>-8)continue;if(dy>0&&vy<8)continue;if(dy<0&&vy>-8)continue;
      const sc=(dx?Math.abs(vx):Math.abs(vy))+(dx?Math.abs(vy):Math.abs(vx))*2.5;if(sc<bs){bs=sc;best=b;}}
    if(best)focus(best);
  }
  function activar(){const a=document.activeElement;if(a&&el.contains(a)&&typeof a.click==='function')a.click();}
  el.addEventListener('keydown',e=>{if(dead)return;switch(e.key){case 'Escape':e.preventDefault();e.stopPropagation();salir();return;
    case 'Enter':case ' ':if(document.activeElement&&document.activeElement.tagName==='BUTTON'){e.preventDefault();activar();}return;
    case 'ArrowUp':e.preventDefault();moveBy(0,-1);return;case 'ArrowDown':e.preventDefault();moveBy(0,1);return;
    case 'ArrowLeft':e.preventDefault();moveBy(-1,0);return;case 'ArrowRight':e.preventDefault();moveBy(1,0);return;}});
  const hit=(b,i)=>{const on=!!(b[i]&&b[i].pressed),was=!!gpPrev[i];gpPrev[i]=on;return on&&!was;},held=(b,i)=>!!(b[i]&&b[i].pressed);
  function poll(ts){
    if(dead||closing)return;
    try{const pads=navigator.getGamepads?navigator.getGamepads():null,gp=pads&&Array.from(pads).find(Boolean);
      if(gp){const b=gp.buttons||[],ax=gp.axes||[];if(gpPrimero){gpPrimero=false;b.forEach((x,k)=>gpPrev[k]=!!(x&&x.pressed));}
        const x=ax[0]||0,y=ax[1]||0,rep=ts>=gpNext;let m=false;
        if(hit(b,14)||(rep&&(held(b,14)||x<-.55))){moveBy(-1,0);m=true}else if(hit(b,15)||(rep&&(held(b,15)||x>.55))){moveBy(1,0);m=true}
        else if(hit(b,12)||(rep&&(held(b,12)||y<-.55))){moveBy(0,-1);m=true}else if(hit(b,13)||(rep&&(held(b,13)||y>.55))){moveBy(0,1);m=true}
        if(m)gpNext=ts+170;else if(Math.abs(x)<.3&&Math.abs(y)<.3)gpNext=ts;
        if(hit(b,0)||hit(b,9))activar();if(hit(b,1)||hit(b,8))salir();}
      else gpPrev=[];}catch(_){}
    gpLoop=requestAnimationFrame(poll);
  }
  gpLoop=requestAnimationFrame(poll);
  return {el,main,hud,node,btn,panel,focus,salir,
    vivo:()=>!dead&&!closing,
    cerrar(){dead=true;try{cancelAnimationFrame(gpLoop)}catch(_){}try{if(root.GP_PAUSA===gpPropio)root.GP_PAUSA=gpAntes}catch(_){}el.remove();}};
}
// Precarga de imágenes: devuelve solo las que cargaron (las cartas sin imagen se descartan).
function precargar(lista,limite,ms=6000){
  return new Promise(res=>{const ok=[];let pend=lista.length,fin=false;if(!pend){res(ok);return}
    const terminar=()=>{if(!fin){fin=true;res(ok.slice(0,limite))}};setTimeout(terminar,ms);
    lista.forEach(c=>{const im=new Image();im.decoding='async';im.onload=()=>{ok.push(c);if(ok.length>=limite||--pend===0)terminar()};im.onerror=()=>{if(--pend===0)terminar()};im.src=c.img;});});
}
root.NXMarco={crear,precargar};
})(typeof window!=='undefined'?window:globalThis);
