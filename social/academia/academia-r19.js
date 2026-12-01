/* NEXOTLÁN 466r19b · Academia del Distrito. UI ligera con soporte de gamepad. */
(function(root){'use strict';
const VERSION='466r19b', NUM=5, PREMIOS=[0,2,4,7,10,15];
function barajar(a,rng=Math.random){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function validar(b){if(!b||b.version!==VERSION||!Array.isArray(b.preguntas)||b.preguntas.length<NUM||b.preguntas.length>500)throw Error('Banco de preguntas incompatible');const ids=new Set();for(const q of b.preguntas){if(!q||typeof q.id!=='string'||ids.has(q.id)||typeof q.pregunta!=='string'||!q.pregunta.trim()||!Array.isArray(q.opciones)||q.opciones.length!==4||q.opciones.some(o=>typeof o!=='string'||!o.trim())||new Set(q.opciones).size!==4||!Number.isInteger(q.correcta)||q.correcta<0||q.correcta>3||typeof q.explicacion!=='string')throw Error('Pregunta inválida');ids.add(q.id);}return b.preguntas;}
function sesion(b,rng=Math.random){return barajar(validar(b),rng).slice(0,NUM).map(q=>({id:q.id,pregunta:q.pregunta,explicacion:q.explicacion,opciones:barajar(q.opciones.map((texto,i)=>({texto,correcta:i===q.correcta})),rng)}));}
function dia(d=new Date()){return new Intl.DateTimeFormat('en-CA',{timeZone:'America/Mexico_City',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(d).filter(p=>p.type!=='literal').map(p=>[p.type,p.value]).reduce((r,p)=>(r[p[0]]=p[1],r),{});}
function fecha(d=new Date()){const p=dia(d);return `${p.year}-${p.month}-${p.day}`;}
function premio(n){return Number.isInteger(n)&&n>=0&&n<=NUM?PREMIOS[n]:0;}
function elegible(reg,d){return !reg||typeof reg.dia!=='string'||reg.dia<d;}
function montar(host,bank,api){
  validar(bank);
  const el=document.createElement('section');
  el.id='nxAcademiaDistrito';el.tabIndex=-1;el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-labelledby','nxAcTitle');
  el.innerHTML=`<header class="nxac-head"><div><small>DISTRITO CONVERGENTE · R19</small><h1 id="nxAcTitle">ACADEMIA HERÓICA</h1></div><button type="button" class="nxac-close" aria-label="Salir de la Academia">✕</button></header><div class="nxac-scroll"><main class="nxac-main"></main></div><footer class="nxac-foot">CHOQUE DE HÉROES TCG <span>·</span> NEXOTLÁN <span>·</span> CONTROL: CRUCETA / STICK · A</footer>`;
  host.appendChild(el);
  const main=el.querySelector('main'),close=el.querySelector('.nxac-close');
  let dead=false,questions=[],i=0,score=0,answered=false,done=false,closing=false,startingDay='',eligible=false;
  let gpLoopId=0,gpPrev=[],gpNextRepeat=0;

  const node=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n;};
  function btn(txt,fn,gold=false){const b=node('button','bt '+(gold?'gold':'sec'),txt);b.type='button';b.addEventListener('click',fn);return b;}
  function panel(){main.replaceChildren();el.querySelector('.nxac-scroll').scrollTop=0;const p=node('article','nxac-panel');main.appendChild(p);return p;}
  function focus(n){if(!n)return;try{n.focus({preventScroll:true})}catch(_){try{n.focus()}catch(__){}}}
  function botones(){return Array.from(el.querySelectorAll('button:not(:disabled)')).filter(b=>b.offsetParent!==null);}
  function salir(){if(dead||closing)return;closing=true;api.salir();}
  close.onclick=salir;

  function decoTarjetas(){
    const wrap=node('div','nxac-cardstrip');
    for(let n=1;n<=4;n++){const c=node('div','nxac-card');c.style.backgroundImage=`url(social/academia/cards/poster_${n}.jpg?v=${VERSION})`;wrap.append(c);}
    return wrap;
  }
  function metricas(){
    const grid=node('div','nxac-metrics');
    [['5','PREGUNTAS'],['15','MONEDAS MAX'],['1','PREMIO AL DÍA']].forEach(([n,t])=>{const b=node('div','nxac-metric');b.append(node('strong','',n),node('span','',t));grid.append(b);});
    return grid;
  }
  function tip(txt){const t=node('div','nxac-tip');t.textContent=txt;return t;}

  function inicio(){
    questions=[];i=score=0;done=false;
    const p=panel();
    p.append(node('div','nxac-badge','✦  ENTRENAMIENTO DEL NEXOTL'),node('h2','','Prueba de conocimiento'),node('p','','Pon a prueba tu dominio del reglamento oficial. Resuelve cinco preguntas y aprende de tus respuestas.'));
    p.append(metricas(),decoTarjetas());
    const info=node('div','nxac-info');const disponible=api.estado();
    info.append(node('strong','',disponible?'RECOMPENSA DIARIA DISPONIBLE':'MODO PRÁCTICA'),node('p','',disponible?'Hasta 15 monedas según tus aciertos. Un resultado premiado por día y partida.':'Puedes seguir entrenando sin recibir más monedas hoy.'));
    p.append(info,node('p','nxac-muted','Sin límite de tiempo · 5 preguntas · respuestas aleatorias · compatible con control'));
    p.append(tip('Consejo: usa la cruceta o el stick izquierdo para desplazarte entre opciones.'));
    const b=btn(disponible?'INICIAR PRUEBA':'PRACTICAR',iniciar,true);p.append(b);focus(b);
  }
  function iniciar(){if(dead||closing)return;questions=sesion(bank);startingDay=fecha();eligible=api.estado();score=i=0;done=false;mostrar();}
  function mostrar(){
    answered=false;
    const q=questions[i],p=panel();
    const top=node('div','nxac-progress');top.append(node('span','',`PREGUNTA ${i+1} / ${NUM}`),node('span','',`${score} ACIERTOS`));p.append(top);
    const track=node('div','nxac-track');const fill=node('div','');fill.style.width=`${(i+1)*20}%`;track.append(fill);p.append(track,node('h2','nxac-question',q.pregunta));
    const choices=node('div','nxac-choices');const feedback=node('p','nxac-feedback');feedback.setAttribute('aria-live','polite');
    q.opciones.forEach((o,j)=>{const b=btn(`${'ABCD'[j]} · ${o.texto}`,()=>{if(dead||answered||closing)return;answered=true;if(o.correcta)score++;Array.from(choices.children).forEach((x,k)=>{x.disabled=true;if(q.opciones[k].correcta)x.classList.add('nxac-right');else if(j===k)x.classList.add('nxac-wrong')});feedback.textContent=(o.correcta?'¡Correcto! ':'Respuesta incorrecta. ')+q.explicacion;const n=btn(i===NUM-1?'VER RESULTADO':'SIGUIENTE',()=>{if(dead||closing||!answered)return;answered=false;if(++i===NUM)resultado();else mostrar();},true);p.append(n);focus(n);},false);choices.append(b);});
    p.append(choices,feedback,tip('A = aceptar · B / ESC = salir de la Academia'));
    focus(choices.firstChild);
  }
  async function resultado(){
    done=true;
    const p=panel();
    p.append(node('div','nxac-badge','✦  PRUEBA COMPLETADA'),node('h2','nxac-score',`${score} / ${NUM}`),node('p','',score===NUM?'¡Excelente dominio del reglamento!':'Cada respuesta te ayuda a mejorar tu estrategia.'));
    p.append(metricas());
    const status=node('p','nxac-info','Guardando resultado…');p.append(status,decoTarjetas());
    let r;try{r=await api.finalizar(score,startingDay,eligible)}catch(_){r={ok:false,txt:'No se pudo guardar el resultado. No se han abonado monedas.'}}if(dead||closing)return;status.textContent=r.txt;
    const actions=node('div','nxac-actions');actions.append(btn('VOLVER AL DISTRITO',salir,true),btn('OTRA PRUEBA',inicio));p.append(actions);focus(actions.firstChild);
  }

  function moveBy(dirX,dirY){
    const list=botones(); if(!list.length)return;
    const current=list.includes(document.activeElement)?document.activeElement:list[0];
    const cr=current.getBoundingClientRect(); const cx=cr.left+cr.width/2, cy=cr.top+cr.height/2;
    let best=null, bestScore=Infinity;
    for(const b of list){if(b===current)continue;const r=b.getBoundingClientRect();const bx=r.left+r.width/2, by=r.top+r.height/2;const vx=bx-cx, vy=by-cy;
      if(dirX>0 && vx<8)continue; if(dirX<0 && vx>-8)continue; if(dirY>0 && vy<8)continue; if(dirY<0 && vy>-8)continue;
      const primary=dirX?Math.abs(vx):Math.abs(vy), secondary=dirX?Math.abs(vy):Math.abs(vx); const score=primary + secondary*2.5;
      if(score<bestScore){bestScore=score;best=b;}}
    if(!best){const idx=list.indexOf(current);best=list[(idx+1)%list.length];}
    focus(best);
  }
  function activate(){const a=document.activeElement;if(a&&typeof a.click==='function')a.click();}
  function key(e){if(dead)return;switch(e.key){case 'Escape':e.preventDefault();e.stopPropagation();salir();return;case 'Enter':case ' ':if(document.activeElement&&document.activeElement.tagName==='BUTTON'){e.preventDefault();activate();return;}break;case 'ArrowUp':e.preventDefault();moveBy(0,-1);return;case 'ArrowDown':e.preventDefault();moveBy(0,1);return;case 'ArrowLeft':e.preventDefault();moveBy(-1,0);return;case 'ArrowRight':e.preventDefault();moveBy(1,0);return;case 'Tab':{const a=botones();if(!a.length)return;const first=a[0],last=a[a.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();focus(last)}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();focus(first)}return;}}}
  function gpPressed(btns,idx){return !!(btns[idx]&&btns[idx].pressed);}
  function gpHit(btns,idx){const on=gpPressed(btns,idx),was=!!gpPrev[idx];gpPrev[idx]=on;return on&&!was;}
  function gpHeld(btns,idx){return !!(btns[idx]&&btns[idx].pressed);}
  function pollGamepad(ts){
    if(dead||closing)return;
    try{
      const pads=navigator.getGamepads?navigator.getGamepads():null; const gp=pads&&Array.from(pads).find(Boolean);
      if(gp){
        const btns=gp.buttons||[]; const ax=gp.axes||[];
        const x=(ax[0]||0), y=(ax[1]||0);
        let moved=false;
        const canRepeat = ts>=gpNextRepeat;
        const left=gpHit(btns,14)||(canRepeat&&(gpHeld(btns,14)||x<-0.55));
        const right=gpHit(btns,15)||(canRepeat&&(gpHeld(btns,15)||x>0.55));
        const up=gpHit(btns,12)||(canRepeat&&(gpHeld(btns,12)||y<-0.55));
        const down=gpHit(btns,13)||(canRepeat&&(gpHeld(btns,13)||y>0.55));
        if(left){moveBy(-1,0);moved=true;} else if(right){moveBy(1,0);moved=true;} else if(up){moveBy(0,-1);moved=true;} else if(down){moveBy(0,1);moved=true;}
        if(moved)gpNextRepeat=ts+170; else if(Math.abs(x)<0.3&&Math.abs(y)<0.3&&!gpHeld(btns,12)&&!gpHeld(btns,13)&&!gpHeld(btns,14)&&!gpHeld(btns,15))gpNextRepeat=ts;
        if(gpHit(btns,0)||gpHit(btns,9))activate();
        if(gpHit(btns,1)||gpHit(btns,8))salir();
      } else gpPrev=[];
    }catch(_){ }
    gpLoopId=requestAnimationFrame(pollGamepad);
  }

  el.addEventListener('keydown',key);
  gpLoopId=requestAnimationFrame(pollGamepad);
  inicio();
  return {cerrar(){dead=true;try{cancelAnimationFrame(gpLoopId)}catch(_){}el.remove();}};
}
root.NXAcademia={VERSION,validar,sesion,fecha,premio,elegible,montar};
if(typeof module!=='undefined')module.exports=root.NXAcademia;
})(typeof window!=='undefined'?window:globalThis);
