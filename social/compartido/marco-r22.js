/* NEXOTLÁN 476 · Marco común de las actividades del Distrito (Taberna, Taller…).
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
  let dead=false,closing=false,gpLoop=0,gpPrimero=true;
  const DZ=.5,REP0=330,REP=110;
  // Vista girada del móvil: la dirección del control es la del jugador, no la de la pantalla (igual que gamepad.js)
  const aPantalla=(dx,dy)=>{const r=document.documentElement.classList;if(!r.contains('rot'))return [dx,dy];return r.contains('flip')?[dy,-dx]:[-dy,dx];};
  const mover=(dx,dy)=>{const [sx,sy]=aPantalla(dx,dy);moveBy(sx,sy);try{root.nxUiSon?.('mover')}catch(_){}};
  const gpAntes=root.GP_PAUSA,gpPropio=()=>true;try{root.GP_PAUSA=gpPropio}catch(_){}
  const node=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n;};
  function btn(txt,fn,gold=false){const b=node('button','nxm-bt '+(gold?'gold':'sec'));b.type='button';b.append(node('span','',txt));b.addEventListener('click',fn);return b;}
  function panel(cls=''){main.replaceChildren();el.querySelector('.nxm-scroll').scrollTop=0;const p=node('article','nxm-panel '+cls);main.appendChild(p);return p;}
  function focus(n){if(!n)return;try{n.focus({preventScroll:false})}catch(_){try{n.focus()}catch(__){}}}
  function botones(){return Array.from(el.querySelectorAll('button:not(:disabled)')).filter(b=>b.offsetParent!==null);}
  function salir(){if(dead||closing)return;closing=true;o.salir&&o.salir();}
  el.querySelector('.nxm-close').onclick=salir;
  el.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;const b=e.target.closest&&e.target.closest('button');if(b&&!b.disabled&&document.activeElement!==b)focus(b);});
  let navegar=null;
  function moveBy(dx,dy){
    if(navegar){try{const r=navegar(dx,dy,document.activeElement);if(r===true)return;if(r){focus(r);return}}catch(_){}}
    const list=botones();if(!list.length)return;const cur=list.includes(document.activeElement)?document.activeElement:null;
    if(!cur){focus(list[0]);return;}
    const cr=cur.getBoundingClientRect(),cx=cr.left+cr.width/2,cy=cr.top+cr.height/2;let best=null,bs=Infinity;
    for(const b of list){if(b===cur)continue;const r=b.getBoundingClientRect(),vx=r.left+r.width/2-cx,vy=r.top+r.height/2-cy;
      if(dx>0&&vx<8)continue;if(dx<0&&vx>-8)continue;if(dy>0&&vy<8)continue;if(dy<0&&vy>-8)continue;
      const sc=(dx?Math.abs(vx):Math.abs(vy))+(dx?Math.abs(vy):Math.abs(vx))*2.5;if(sc<bs){bs=sc;best=b;}}
    if(best){focus(best);return;}
    // v490 · sin botón en esa dirección: desplaza la pantalla (p. ej. récords de la Posada arriba de los botones)
    if(dy){let sc=cur.parentElement;while(sc&&sc!==el&&!(sc.scrollHeight>sc.clientHeight+4&&/auto|scroll/.test(getComputedStyle(sc).overflowY)))sc=sc.parentElement;
      if(!sc||sc===el)sc=el.querySelector('.nxm-scroll');if(sc)sc.scrollBy({top:dy*sc.clientHeight*.6,behavior:'smooth'});}
  }
  function activar(){const a=document.activeElement;if(a&&el.contains(a)&&typeof a.click==='function')a.click();}
  el.addEventListener('keydown',e=>{if(dead)return;switch(e.key){case 'Escape':e.preventDefault();e.stopPropagation();salir();return;
    case 'Enter':case ' ':if(document.activeElement&&document.activeElement.tagName==='BUTTON'){e.preventDefault();activar();}return;
    case 'ArrowUp':e.preventDefault();moveBy(0,-1);return;case 'ArrowDown':e.preventDefault();moveBy(0,1);return;
    case 'ArrowLeft':e.preventDefault();moveBy(-1,0);return;case 'ArrowRight':e.preventDefault();moveBy(1,0);return;}});
  const est0={};const repT={};
  function poll(ts){
    if(dead||closing)return;
    try{const pads=navigator.getGamepads?navigator.getGamepads():null,gp=pads&&Array.from(pads).find(Boolean);
      if(gp){const b=gp.buttons||[],ax=gp.axes||[];const pul=i=>!!(b[i]&&(b[i].pressed||b[i].value>.5));
        const x=ax[0]||0,y=ax[1]||0;
        const est={up:pul(12)||y<-DZ,down:pul(13)||y>DZ,left:pul(14)||x<-DZ,right:pul(15)||x>DZ,a:pul(0)||pul(9),b:pul(1)||pul(8),x:pul(2)};
        if(gpPrimero){gpPrimero=false;Object.assign(est0,est);}      // lo que ya estaba presionado al abrir no cuenta
        else{
          [['up',0,-1],['down',0,1],['left',-1,0],['right',1,0]].forEach(([k,dx,dy])=>{
            if(!est[k])return;
            if(!est0[k]){repT[k]=ts+REP0;mover(dx,dy);}else if(ts>=repT[k]){repT[k]=ts+REP;mover(dx,dy);}
          });
          if(est.a&&!est0.a)activar();if(est.b&&!est0.b)salir();if(est.x&&!est0.x)try{o.alX&&o.alX()}catch(_){}
          Object.assign(est0,est);
        }}
      else gpPrimero=true;}catch(_){}
    gpLoop=requestAnimationFrame(poll);
  }
  gpLoop=requestAnimationFrame(poll);
  return {el,main,hud,node,btn,panel,focus,salir,setNav:f=>{navegar=f},celebrar:o2=>celebrar(el,o2),monedas:(ancla,n)=>monedas(el,ancla,n),
    vivo:()=>!dead&&!closing,
    cerrar(){dead=true;try{cancelAnimationFrame(gpLoop)}catch(_){}try{if(root.GP_PAUSA===gpPropio)root.GP_PAUSA=gpAntes}catch(_){}el.remove();}};
}
// ── Celebración de victoria (mismos recursos que la pantalla final de Nexotlan: confeti, letras que caen y sello) ──
function celebrar(host,o={}){
  return new Promise(res=>{
    const ov=document.createElement('div');ov.className='nxc';
    const conf=document.createElement('div');conf.className='nxc-conf';
    const cols=['#f5c842','#ff8c42','#36d6ff','#00ff9d','#cc55ff','#fff'];
    for(let k=0;k<64;k++){const c=document.createElement('i');c.style.left=Math.random()*100+'%';c.style.background=cols[k%6];c.style.animationDuration=(2+Math.random()*2.2)+'s';c.style.animationDelay=(Math.random()*.9)+'s';c.style.setProperty('--r',(Math.random()*2-1)*540+'deg');conf.appendChild(c);}
    const h=document.createElement('div');h.className='nxc-h';
    String(o.titulo||'¡VICTORIA!').split('').forEach((ch,i)=>{const sp=document.createElement('span');sp.textContent=ch===' '?'\u00a0':ch;sp.style.setProperty('--i',i);h.appendChild(sp);});
    const sub=document.createElement('div');sub.className='nxc-sub';sub.textContent=o.sub||'';
    const sello=document.createElement('div');sello.className='nxc-sello'+(o.perfecto?' oro':'');sello.innerHTML='<b></b><small></small>';sello.querySelector('b').textContent=o.sello||'★';sello.querySelector('small').textContent=o.selloTxt||'';
    const rayos=document.createElement('div');rayos.className='nxc-rayos';
    ov.append(rayos,conf,h,sub);if(o.sello||o.perfecto)ov.append(sello);
    host.appendChild(ov);
    try{root.GP?.vibrar?.(220,.6)}catch(_){}
    let fin=false;const cerrar=()=>{if(fin)return;fin=true;ov.classList.add('sale');setTimeout(()=>{ov.remove();res()},380)};
    ov.addEventListener('pointerdown',cerrar);setTimeout(cerrar,o.ms||2300);
  });
}
// Monedas que saltan desde un elemento (la recompensa) hacia arriba.
function monedas(host,ancla,n){
  if(!ancla||!n)return;const hr=host.getBoundingClientRect(),ar=ancla.getBoundingClientRect();
  const k=Math.min(14,Math.max(4,n));
  for(let i=0;i<k;i++){const m=document.createElement('i');m.className='nxc-moneda';m.style.left=(ar.left-hr.left+ar.width*(.1+.8*Math.random()))+'px';m.style.top=(ar.top-hr.top+ar.height*.5)+'px';
    m.style.setProperty('--dx',(Math.random()*160-80)+'px');m.style.animationDelay=(i*55)+'ms';host.appendChild(m);setTimeout(()=>m.remove(),1500+i*55);}
  const t=document.createElement('b');t.className='nxc-mas';t.textContent='+'+n;t.style.left=(ar.left-hr.left+ar.width*.5)+'px';t.style.top=(ar.top-hr.top)+'px';host.appendChild(t);setTimeout(()=>t.remove(),1600);
}
// Precarga de imágenes: devuelve solo las que cargaron (las cartas sin imagen se descartan).
function precargar(lista,limite,ms=6000){
  return new Promise(res=>{const ok=[];let pend=lista.length,fin=false;if(!pend){res(ok);return}
    const terminar=()=>{if(!fin){fin=true;res(ok.slice(0,limite))}};setTimeout(terminar,ms);
    lista.forEach(c=>{const im=new Image();im.decoding='async';im.onload=()=>{ok.push(c);if(ok.length>=limite||--pend===0)terminar()};im.onerror=()=>{if(--pend===0)terminar()};im.src=c.img;});});
}
root.NXMarco={crear,precargar,celebrar,monedas};
})(typeof window!=='undefined'?window:globalThis);
