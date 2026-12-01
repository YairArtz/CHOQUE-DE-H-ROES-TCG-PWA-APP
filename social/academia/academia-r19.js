/* NEXOTLÁN 475a (antes 472a) · Academia del Distrito. Interfaz rediseñada (línea Nexotlan) con un solo cursor.
   VERSION sigue siendo 466r19b: es la versión del banco de preguntas (preguntas-r19.json). */
(function(root){'use strict';
const VERSION='466r19b', UI='477a', NUM=5, PREMIOS=[0,2,4,7,10,15];
// Una carta de cada tipo (miniaturas del repositorio). Sector y Arena son horizontales.
const CARTAS=[
 {tipo:'PERSONAJE',img:'cartas/crisis_dimensional_040.jpg'},
 {tipo:'AMALGAMA',img:'cartas/control_absoluto_001.jpg'},
 {tipo:'SECTOR',img:'cartas/renacer_heroico_013.jpg',h:1},
 {tipo:'APOYO',img:'cartas/renacer_heroico_018.jpg'},
 {tipo:'ARENA',img:'cartas/renacer_heroico_015.jpg',h:1},
 {tipo:'ALMA',img:'cartas/renacer_heroico_003.jpg'}
];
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
  el.innerHTML=`<div class="nxac-bg" aria-hidden="true"></div>
  <header class="nxac-head"><div class="nxac-tit"><small>DISTRITO CONVERGENTE</small><h1 id="nxAcTitle">ACADEMIA HERÓICA</h1></div><button type="button" class="nxac-close" aria-label="Salir de la Academia"><span>✕</span></button></header>
  <div class="nxac-scroll"><main class="nxac-main"></main></div>
  <footer class="nxac-foot"><span><i class="k a">A</i>Elegir</span><span><i class="k b">B</i>Salir</span><span><i class="k">✥</i>Moverse</span></footer>`;
  host.appendChild(el);
  const main=el.querySelector('main'),close=el.querySelector('.nxac-close');
  let dead=false,questions=[],i=0,score=0,answered=false,done=false,closing=false,startingDay='',eligible=false;
  let gpLoopId=0;

  // Un solo cursor: mientras la Academia está abierta, el control global (gamepad.js) cede la entrada.
  const gpAntes=root.GP_PAUSA, gpPropio=()=>true;
  try{root.GP_PAUSA=gpPropio;}catch(_){}

  const node=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n;};
  function btn(txt,fn,gold=false){const b=node('button','nxac-bt '+(gold?'gold':'sec'));b.type='button';b.append(node('span','',txt));b.addEventListener('click',fn);return b;}
  function panel(cls=''){main.replaceChildren();el.querySelector('.nxac-scroll').scrollTop=0;const p=node('article','nxac-panel '+cls);main.appendChild(p);return p;}
  function focus(n){if(!n)return;try{n.focus({preventScroll:false})}catch(_){try{n.focus()}catch(__){}}}
  function botones(){return Array.from(el.querySelectorAll('button:not(:disabled)')).filter(b=>b.offsetParent!==null);}
  function salir(){if(dead||closing)return;closing=true;api.salir();}
  close.onclick=salir;
  // El ratón mueve el mismo cursor que la cruceta (evita un resaltado por hover y otro por foco).
  el.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;const b=e.target.closest&&e.target.closest('button');if(b&&!b.disabled&&document.activeElement!==b)focus(b);});

  function abanico(){
    const wrap=node('div','nxac-fan');
    CARTAS.forEach((c,k)=>{const f=node('figure','nxac-carta'+(c.h?' h':''));f.style.setProperty('--k',k-(CARTAS.length-1)/2);
      const im=new Image();im.alt=c.tipo;im.decoding='async';im.loading='eager';im.src=c.img;im.onerror=()=>f.classList.add('sin');
      f.append(im,node('figcaption','',c.tipo));wrap.append(f);});
    return wrap;
  }
  function metricas(){
    const grid=node('div','nxac-metrics');
    [['5','PREGUNTAS'],['15','MONEDAS MÁX.'],['1','PREMIO AL DÍA']].forEach(([n,t])=>{const b=node('div','nxac-metric');b.append(node('strong','',n),node('span','',t));grid.append(b);});
    return grid;
  }
  function pips(actual,res){const w=node('div','nxac-pips');for(let k=0;k<NUM;k++){const d=node('i','');if(res&&res[k]!==undefined)d.className=res[k]?'ok':'mal';else if(k===actual)d.className='cur';w.append(d);}return w;}
  let resultados=[];

  function modo(titulo,sub,premio,fn,gold){
    const b=node('button','nxac-modo'+(gold?' gold':''));b.type='button';b.append(node('b','',titulo),node('span','',sub),node('em','',premio));b.addEventListener('click',fn);return b;
  }
  function inicio(){
    questions=[];i=score=0;done=false;resultados=[];
    const p=panel('nxac-intro');
    const izq=node('div','nxac-col'),der=node('div','nxac-col');
    izq.append(abanico());
    const disponible=api.estado(),ojo=!!(api.ojoDisponible&&api.ojoDisponible());
    der.append(node('div','nxac-badge','ENTRENAMIENTO HEROICO'),node('h2','','Elige tu prueba'),node('p','nxac-lead','Dos pruebas diarias con premio. Las repeticiones son práctica y cuentan para tus títulos.'));
    const m=node('div','nxac-modos');
    const a=modo('REGLAMENTO','5 preguntas sobre las reglas oficiales',disponible?'Hasta 15 monedas':'Práctica',iniciar,true);
    m.append(a);
    if(api.cartas)m.append(modo('OJO CERTERO','Reconoce 5 cartas por un fragmento de su ilustración',ojo?'Hasta 10 monedas':'Práctica',ojoIniciar,false));
    der.append(m);
    p.append(izq,der);focus(a);
  }
  // ── OJO DE NEXOTL: identificar la carta por un fragmento de su ilustración ──
  let ojoRondas=[],ojoI=0,ojoAciertos=0,ojoRacha=0,ojoMejor=0;
  function cargarImg(src){return new Promise(r=>{const im=new Image();let ok=false;im.onload=()=>{ok=true;r(true)};im.onerror=()=>r(false);setTimeout(()=>{if(!ok)r(false)},5000);im.src=src;});}
  async function ojoIniciar(){
    if(dead||closing)return;
    const p=panel();p.append(node('p','','Preparando las cartas…'));
    const pool=api.cartas(40)||[];
    const objetivos=[];
    for(const c of pool){if(objetivos.length>=NUM)break;if(await cargarImg(c.img))objetivos.push(c);if(dead||closing)return;}
    if(objetivos.length<NUM){p.replaceChildren(node('p','','No se pudieron cargar las ilustraciones. Revisa tu conexión.'),btn('VOLVER',inicio,true));focus(p.querySelector('button'));return}
    ojoRondas=objetivos.map(c=>{
      const mismos=pool.filter(x=>x.nombre!==c.nombre&&x.tipo===c.tipo),otros=pool.filter(x=>x.nombre!==c.nombre&&x.tipo!==c.tipo);
      const dis=[...mismos,...otros].slice(0,3).map(x=>x.nombre);
      const ops=[c.nombre,...dis];for(let k=ops.length-1;k>0;k--){const j=Math.floor(Math.random()*(k+1));[ops[k],ops[j]]=[ops[j],ops[k]];}
      return {c,ops,x:20+Math.random()*60,y:24+Math.random()*20};
    });
    ojoI=0;ojoAciertos=0;ojoRacha=0;ojoMejor=0;resultados=[];ojoRonda();
  }
  function ojoRonda(){
    answered=false;
    const r=ojoRondas[ojoI],p=panel('nxac-q nxac-ojo');
    const top=node('div','nxac-progress');top.append(node('span','nxac-num',`CARTA ${ojoI+1}`),pips(ojoI,resultados),node('span','nxac-acc',`RACHA ${ojoRacha}`));
    const zona=node('div','nxac-ojo-zona');
    const frag=node('div','nxac-frag');frag.style.backgroundImage=`url("${r.c.img}")`;frag.style.backgroundPosition=`${r.x}% ${r.y}%`;
    const lado=node('div','nxac-col');
    lado.append(node('h2','nxac-question','¿De qué carta es este fragmento?'));
    const choices=node('div','nxac-choices uno');const feedback=node('div','nxac-feedback');
    r.ops.forEach((o,j)=>{const b=node('button','nxac-op');b.type='button';b.append(node('b','nxac-letra','ABCD'[j]),node('span','',o));
      b.addEventListener('click',()=>{if(dead||answered||closing)return;answered=true;const ok=o===r.c.nombre;
        if(ok){ojoAciertos++;ojoRacha++;ojoMejor=Math.max(ojoMejor,ojoRacha)}else ojoRacha=0;resultados[ojoI]=ok;
        Array.from(choices.children).forEach((x,k)=>{x.disabled=true;if(r.ops[k]===r.c.nombre)x.classList.add('ok');else if(j===k)x.classList.add('mal');else x.classList.add('off')});
        frag.classList.add('revelada');
        top.replaceChildren(node('span','nxac-num',`CARTA ${ojoI+1}`),pips(-1,resultados),node('span','nxac-acc',`RACHA ${ojoRacha}`));
        feedback.className='nxac-feedback '+(ok?'ok':'mal');feedback.replaceChildren(node('strong','',ok?'¡CORRECTO!':'NO ERA ESA'),node('p','',r.c.nombre));
        const n=btn(ojoI===NUM-1?'VER RESULTADO':'SIGUIENTE',()=>{if(dead||closing||!answered)return;if(++ojoI===NUM)ojoResultado();else ojoRonda();},true);n.classList.add('nxac-sig');feedback.append(n);focus(n);});
      choices.append(b);});
    lado.append(choices,feedback);zona.append(frag,lado);p.append(top,zona);focus(choices.firstChild);
  }
  async function ojoResultado(){
    done=true;
    await celebrar({titulo:ojoAciertos<3?'¡RONDA COMPLETADA!':ojoAciertos===NUM?'¡OJO CERTERO!':'¡BUEN OJO!',sub:`${ojoAciertos} DE ${NUM} CARTAS`,sello:`${ojoAciertos}/${NUM}`,selloTxt:'RACHA '+ojoMejor,perfecto:ojoAciertos===NUM});
    if(dead||closing)return;
    const p=panel('nxac-res');
    const izq=node('div','nxac-col nxac-score-box'),der=node('div','nxac-col');
    izq.append(node('div','nxac-badge','OJO CERTERO'),node('div','nxac-score',`${ojoAciertos}/${NUM}`),pips(-1,resultados),node('p','nxac-lead',`Mejor racha: ${ojoMejor}`));
    const status=node('div','nxac-info','Guardando resultado…');der.append(node('div','nxac-badge','RECOMPENSA'),status);p.append(izq,der);
    let r;try{r=await api.finalizarOjo(ojoAciertos,ojoMejor)}catch(_){r={ok:false,txt:'No se pudo guardar el resultado.'}}if(dead||closing)return;
    status.replaceChildren(node('strong','',r.ok?'RESULTADO':'AVISO'),node('p','',r.txt));if(!r.ok)status.classList.add('practica');else monedasFx(status,r.txt);
    const actions=node('div','nxac-actions');actions.append(btn('VOLVER AL DISTRITO',salir,true),btn('OTRA RONDA',ojoIniciar));der.append(actions);focus(actions.firstChild);
  }
  function iniciar(){if(dead||closing)return;questions=sesion(bank);startingDay=fecha();eligible=api.estado();score=i=0;done=false;resultados=[];mostrar();}
  function mostrar(){
    answered=false;
    const q=questions[i],p=panel('nxac-q');
    const top=node('div','nxac-progress');
    top.append(node('span','nxac-num',`PREGUNTA ${i+1}`),pips(i,resultados),node('span','nxac-acc',`${score} / ${NUM} ACIERTOS`));
    p.append(top,node('h2','nxac-question',q.pregunta));
    const choices=node('div','nxac-choices');const feedback=node('div','nxac-feedback');feedback.setAttribute('aria-live','polite');
    q.opciones.forEach((o,j)=>{
      const b=node('button','nxac-op');b.type='button';b.append(node('b','nxac-letra','ABCD'[j]),node('span','',o.texto));
      b.addEventListener('click',()=>{if(dead||answered||closing)return;answered=true;if(o.correcta)score++;resultados[i]=!!o.correcta;
        Array.from(choices.children).forEach((x,k)=>{x.disabled=true;if(q.opciones[k].correcta)x.classList.add('ok');else if(j===k)x.classList.add('mal');else x.classList.add('off')});
        feedback.className='nxac-feedback '+(o.correcta?'ok':'mal');feedback.replaceChildren(node('strong','',o.correcta?'¡CORRECTO!':'RESPUESTA INCORRECTA'),node('p','',q.explicacion));
        top.replaceChildren(node('span','nxac-num',`PREGUNTA ${i+1}`),pips(-1,resultados),node('span','nxac-acc',`${score} / ${NUM} ACIERTOS`));
        const n=btn(i===NUM-1?'VER RESULTADO':'SIGUIENTE',()=>{if(dead||closing||!answered)return;answered=false;if(++i===NUM)resultado();else mostrar();},true);n.classList.add('nxac-sig');feedback.append(n);focus(n);});
      choices.append(b);});
    p.append(choices,feedback);
    focus(choices.firstChild);
  }
  async function resultado(){
    done=true;
    await celebrar({titulo:score===NUM?'¡PERFECTO!':score>=3?'¡APROBADO!':'¡PRUEBA COMPLETADA!',sub:`${score} DE ${NUM} ACIERTOS`,sello:`${score}/${NUM}`,selloTxt:'REGLAMENTO',perfecto:score===NUM});
    if(dead||closing)return;
    const p=panel('nxac-res');
    const izq=node('div','nxac-col nxac-score-box'),der=node('div','nxac-col');
    izq.append(node('div','nxac-badge','PRUEBA COMPLETADA'),node('div','nxac-score',`${score}/${NUM}`),pips(-1,resultados),node('p','nxac-lead',score===NUM?'¡Dominio total del reglamento!':score>=3?'Buen trabajo, '+((root.esHeroina&&root.esHeroina())?'Heroína':'Héroe')+'.':'Cada respuesta te ayuda a mejorar tu estrategia.'));
    const status=node('div','nxac-info','Guardando resultado…');
    der.append(node('div','nxac-badge','RECOMPENSA'),status);
    p.append(izq,der);
    let r;try{r=await api.finalizar(score,startingDay,eligible)}catch(_){r={ok:false,txt:'No se pudo guardar el resultado. No se han abonado monedas.'}}if(dead||closing)return;
    status.replaceChildren(node('strong','',r.ok?'RESULTADO':'AVISO'),node('p','',r.txt));if(!r.ok)status.classList.add('practica');else monedasFx(status,r.txt);
    const actions=node('div','nxac-actions');actions.append(btn('VOLVER AL DISTRITO',salir,true),btn('OTRA PRUEBA',inicio));der.append(actions);focus(actions.firstChild);
  }

  function moveBy(dirX,dirY){
    const list=botones(); if(!list.length)return;
    const current=list.includes(document.activeElement)?document.activeElement:null;
    if(!current){focus(list[0]);return;}
    const cr=current.getBoundingClientRect(); const cx=cr.left+cr.width/2, cy=cr.top+cr.height/2;
    let best=null, bestScore=Infinity;
    for(const b of list){if(b===current)continue;const r=b.getBoundingClientRect();const bx=r.left+r.width/2, by=r.top+r.height/2;const vx=bx-cx, vy=by-cy;
      if(dirX>0 && vx<8)continue; if(dirX<0 && vx>-8)continue; if(dirY>0 && vy<8)continue; if(dirY<0 && vy>-8)continue;
      const primary=dirX?Math.abs(vx):Math.abs(vy), secondary=dirX?Math.abs(vy):Math.abs(vx); const sc=primary + secondary*2.5;
      if(sc<bestScore){bestScore=sc;best=b;}}
    if(best)focus(best);
  }
  function activate(){const a=document.activeElement;if(a&&el.contains(a)&&typeof a.click==='function')a.click();}
  function key(e){if(dead)return;switch(e.key){case 'Escape':e.preventDefault();e.stopPropagation();salir();return;case 'Enter':case ' ':if(document.activeElement&&document.activeElement.tagName==='BUTTON'){e.preventDefault();activate();return;}break;case 'ArrowUp':e.preventDefault();moveBy(0,-1);return;case 'ArrowDown':e.preventDefault();moveBy(0,1);return;case 'ArrowLeft':e.preventDefault();moveBy(-1,0);return;case 'ArrowRight':e.preventDefault();moveBy(1,0);return;case 'Tab':{const a=botones();if(!a.length)return;const first=a[0],last=a[a.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();focus(last)}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();focus(first)}return;}}}
  // v476 · mismo tacto que el resto de menús (gamepad.js): zona muerta .5, repetición tras 330 ms y luego cada 110 ms;
  // en la vista girada del móvil la cruceta sigue la orientación del jugador.
  const DZ=.5,REP0=330,REP=110,est0={},repT={};let gpPrimero=true;
  const aPantalla=(dx,dy)=>{const r=document.documentElement.classList;if(!r.contains('rot'))return [dx,dy];return r.contains('flip')?[dy,-dx]:[-dy,dx];};
  const mover=(dx,dy)=>{const [sx,sy]=aPantalla(dx,dy);moveBy(sx,sy);try{root.nxUiSon?.('mover')}catch(_){}};
  function pollGamepad(ts){
    if(dead||closing)return;
    try{
      const pads=navigator.getGamepads?navigator.getGamepads():null; const gp=pads&&Array.from(pads).find(Boolean);
      if(gp){
        const b=gp.buttons||[],ax=gp.axes||[];const pul=i=>!!(b[i]&&(b[i].pressed||b[i].value>.5));const x=ax[0]||0,y=ax[1]||0;
        const est={up:pul(12)||y<-DZ,down:pul(13)||y>DZ,left:pul(14)||x<-DZ,right:pul(15)||x>DZ,a:pul(0)||pul(9),b:pul(1)||pul(8)};
        if(gpPrimero){gpPrimero=false;Object.assign(est0,est);}
        else{
          [['up',0,-1],['down',0,1],['left',-1,0],['right',1,0]].forEach(([k,dx,dy])=>{if(!est[k])return;if(!est0[k]){repT[k]=ts+REP0;mover(dx,dy);el.classList.add('gp');}else if(ts>=repT[k]){repT[k]=ts+REP;mover(dx,dy);}});
          if(est.a&&!est0.a)activate();if(est.b&&!est0.b)salir();
          Object.assign(est0,est);
        }
      } else gpPrimero=true;
    }catch(_){ }
    gpLoopId=requestAnimationFrame(pollGamepad);
  }
  // v476 · celebración al ganar (la comparte el Distrito: confeti, letras y sello)
  async function celebrar(o){if(!root.NXMarco?.celebrar)return;try{root.nxActSonido?.('victoria')}catch(_){}await root.NXMarco.celebrar(el,o);}
  function monedasFx(anc,txt){const m=/\+(\d+)/g;let t=0,x;while((x=m.exec(String(txt||''))))t+=+x[1];if(t>0&&root.NXMarco?.monedas){root.NXMarco.monedas(el,anc,t);try{root.nxActSonido?.('monedas')}catch(_){}}}

  el.addEventListener('keydown',key);
  gpLoopId=requestAnimationFrame(pollGamepad);
  inicio();
  return {cerrar(){dead=true;try{cancelAnimationFrame(gpLoopId)}catch(_){}try{if(root.GP_PAUSA===gpPropio)root.GP_PAUSA=gpAntes;}catch(_){}el.remove();}};
}
root.NXAcademia={VERSION,UI,validar,sesion,fecha,premio,elegible,montar};
if(typeof module!=='undefined')module.exports=root.NXAcademia;
})(typeof window!=='undefined'?window:globalThis);
