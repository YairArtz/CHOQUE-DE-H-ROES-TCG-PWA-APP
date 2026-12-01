/* NEXOTLÁN 475 · Taberna Dimensional · Memoria multiversal (8 parejas). */
(function(root){'use strict';
const UI='483a',PAREJAS=8;
function premio(intentos){return intentos<=11?8:intentos<=14?6:intentos<=18?4:2;}
function barajar(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function montar(host,api){
  const M=root.NXMarco.crear(host,{titulo:'MEMORIA MULTIVERSAL',sub:'TABERNA NEXO',clase:'taberna',salir:api.salir,alX:()=>{if(enJuego)jugar()}});
  let enJuego=false,ronda=0;
  const {node,btn,panel,focus,hud}=M;
  let intentos=0,pares=0,abiertas=[],bloqueo=false,cartas=[],inicio=0;
  function pintarHud(){hud.replaceChildren();const a=node('span','','INTENTOS');a.append(node('b','',String(intentos)));const b=node('span','','PAREJAS');b.append(node('b','',`${pares}/${PAREJAS}`));hud.append(a,b);}
  function intro(){
    hud.replaceChildren();
    const p=panel('nxm-dos'),izq=node('div','nxm-col'),der=node('div','nxm-col');
    const demo=node('div','mem-grid mem-demo');
    for(let k=0;k<8;k++){const c=node('div','mem-carta'+(k===2||k===5?' vuelta':''));const i=node('div','mem-in');const back=node('div','mem-cara');back.style.backgroundImage='url(social/taberna/reverso.jpg)';const fr=node('div','mem-cara frente');const m=api.muestra?.(k===2||k===5?0:1);if(m)fr.style.backgroundImage=`url("${m}")`;i.append(back,fr);c.append(i);demo.append(c);}
    izq.append(demo);
    const disp=api.estado();
    der.append(node('div','nxm-badge','MINIJUEGO DE MESA'),node('h2','','Memoria multiversal'),node('p','','Voltea las cartas de dos en dos y encuentra las 8 parejas con la menor cantidad de intentos.'));
    const met=node('div','nxm-metrics');[['8','PAREJAS'],['8','MONEDAS MÁX.'],['1','PREMIO AL DÍA']].forEach(([n,t])=>{const b=node('div','nxm-metric');b.append(node('strong','',n),node('span','',t));met.append(b)});der.append(met);
    const info=node('div','nxm-info'+(disp?'':' practica'));info.append(node('strong','',disp?'PREMIO DEL DÍA DISPONIBLE':'MODO PRÁCTICA'),node('p','',disp?'Hasta 8 monedas en tu primera partida ganada de hoy: entre menos intentos, más monedas.':'Ya cobraste el premio de hoy. La partida cuenta para encargos y títulos.'));der.append(info);
    const b=btn(disp?'JUGAR':'PRACTICAR',jugar,true);der.append(b);p.append(izq,der);focus(b);
  }
  async function jugar(){
    const p=panel();p.append(node('p','','Barajando cartas…'));
    let lista=await root.NXMarco.precargar(barajar(api.cartas(24)),PAREJAS);
    if(!M.vivo())return;
    if(lista.length<PAREJAS){p.replaceChildren(node('p','','No se pudieron cargar las ilustraciones. Revisa tu conexión e intenta de nuevo.'),btn('VOLVER',intro,true));focus(p.querySelector('button'));return}
    cartas=barajar([...lista,...lista].map((c,i)=>({...c,uid:i})));intentos=0;pares=0;abiertas=[];bloqueo=true;inicio=Date.now();enJuego=true;const mi=++ronda;
    const z=panel('mem-panel');const zona=node('div','mem-zona'),grid=node('div','mem-grid'),lado=node('div','mem-lado');
    cartas.forEach((c,k)=>{const b=node('button','mem-carta');b.type='button';b.setAttribute('aria-label','Carta '+(k+1));
      const i=node('div','mem-in'),back=node('div','mem-cara');back.style.backgroundImage='url(social/taberna/reverso.jpg)';const fr=node('div','mem-cara frente');fr.style.backgroundImage=`url("${c.img}")`;i.append(back,fr);b.append(i);
      b.addEventListener('click',()=>voltear(b,c));grid.append(b);});
    const ult=node('div','mem-ult');lado.append(node('div','nxm-badge','EN LA MESA'),ult,node('p','','Consejo: memoriza la posición de cada carta que veas, aunque no forme pareja.'),btn('REINICIAR · X',jugar));
    zona.append(grid,lado);z.append(zona);pintarHud();focus(grid.firstChild);
    // El cursor del control se queda dentro de la mesa (con vuelta al otro lado).
    M.setNav((dx,dy,a)=>{const items=Array.from(grid.children);const i=items.indexOf(a);if(i<0)return null;
      const cols=Math.max(1,getComputedStyle(grid).gridTemplateColumns.split(' ').filter(Boolean).length),filas=Math.ceil(items.length/cols);
      let c=i%cols,r=Math.floor(i/cols);
      for(let k=0;k<Math.max(cols,filas);k++){c=(c+dx+cols)%cols;r=(r+dy+filas)%filas;const b=items[r*cols+c];if(b)return b;}
      return true;});
    // Vista previa: todas las cartas boca arriba unos segundos para memorizarlas.
    const prev=node('div','mem-prev');const cuenta=node('b','','4');prev.append(node('span','','¡MEMORIZA!'),cuenta);lado.prepend(prev);
    const cs=Array.from(grid.children);cs.forEach((b,k)=>setTimeout(()=>b.classList.add('vuelta'),k*35));
    for(let s=4;s>0;s--){cuenta.textContent=String(s);await new Promise(r=>setTimeout(r,1000));if(!M.vivo()||mi!==ronda)return;}
    prev.classList.add('sale');cs.forEach((b,k)=>setTimeout(()=>b.classList.remove('vuelta'),k*30));
    setTimeout(()=>{if(mi!==ronda)return;prev.remove();bloqueo=false;inicio=Date.now();ult.textContent='';},cs.length*30+420);
    function voltear(b,c){
      if(prev.isConnected||b.classList.contains('par'))return;
      if(bloqueo||!M.vivo()||b.classList.contains('vuelta')||b.classList.contains('par'))return;
      b.classList.add('vuelta');abiertas.push([b,c]);api.sonido?.('carta');
      if(abiertas.length<2)return;
      intentos++;pintarHud();const [[b1,c1],[b2,c2]]=abiertas;abiertas=[];
      if(c1.id===c2.id){pares++;pintarHud();setTimeout(()=>{b1.classList.add('par');b2.classList.add('par');b1.setAttribute('aria-disabled','true');b2.setAttribute('aria-disabled','true');ult.textContent='¡Pareja! '+c1.nombre;api.sonido?.('par');flota(b2,'¡PAREJA!');
          if(pares===PAREJAS)setTimeout(fin,650);else{const sig=Array.from(grid.children).find(x=>!x.classList.contains('par'));if(document.activeElement===b2||document.activeElement===b1)focus(sig);}},260);}
      else{bloqueo=true;setTimeout(()=>{b1.classList.add('fallo');b2.classList.add('fallo')},520);setTimeout(()=>{b1.classList.remove('vuelta','fallo');b2.classList.remove('vuelta','fallo');bloqueo=false;},900);}
    }
  }
  function flota(ancla,txt){const z=M.el,zr=z.getBoundingClientRect(),r=ancla.getBoundingClientRect();const t=node('b','flota-txt',txt);t.style.left=(r.left-zr.left+r.width/2)+'px';t.style.top=(r.top-zr.top+r.height/2)+'px';z.appendChild(t);setTimeout(()=>t.remove(),1200);}
  async function fin(){
    if(!M.vivo())return;
    enJuego=false;
    const seg=Math.round((Date.now()-inicio)/1000);
    api.sonido?.('victoria');
    await M.celebrar({titulo:'¡MESA LIMPIA!',sub:`${intentos} INTENTOS`,sello:intentos<=11?'S':intentos<=14?'A':intentos<=18?'B':'C',selloTxt:'RANGO',perfecto:intentos<=11});
    if(!M.vivo())return;
    const p=panel('nxm-dos'),izq=node('div','nxm-col nxm-res-box'),der=node('div','nxm-col');
    izq.append(node('div','nxm-badge','¡MESA COMPLETADA!'),node('div','nxm-score',String(intentos)),node('p','',`intentos · ${Math.floor(seg/60)}:${String(seg%60).padStart(2,'0')} min`),node('p','',intentos<=11?'Memoria de campeón: casi sin fallos.':intentos<=16?'¡Buen ojo, '+(api.trato?.()||'Héroe')+'!':'Cada ronda entrena tu memoria.'));
    const st=node('div','nxm-info','Guardando resultado…');der.append(node('div','nxm-badge','RECOMPENSA'),st);p.append(izq,der);
    let r;try{r=await api.finalizar({intentos,segundos:seg,premio:premio(intentos)})}catch(_){r={ok:false,txt:'No se pudo guardar el resultado.'}}
    if(!M.vivo())return;
    st.replaceChildren(node('strong','',r.ok?'RESULTADO':'AVISO'),node('p','',r.txt));if(!r.ok)st.classList.add('practica');
    if(r.ok&&r.monedas>0){M.monedas(st,r.monedas);api.sonido?.('monedas');}
    const a=node('div','nxm-actions');a.append(btn('VOLVER AL DISTRITO',M.salir,true),btn('OTRA PARTIDA',jugar));der.append(a);focus(a.firstChild);
  }
  intro();
  return {cerrar:M.cerrar};
}
root.NXMemoria={UI,montar,premio};
})(typeof window!=='undefined'?window:globalThis);
