/* NEXOTLÁN 475 · Taller de Reliquias · Restauración (rompecabezas de intercambio con ilustraciones reales). */
(function(root){'use strict';
const UI='478a';
const DIF={aprendiz:{n:3,nombre:'APRENDIZ',base:5},maestro:{n:4,nombre:'MAESTRO',base:8}};
function premio(dif,cambios){const d=DIF[dif]||DIF.aprendiz;return d.base+(cambios<=d.n*d.n-1?2:0);}
function barajar(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function montar(host,api){
  const M=root.NXMarco.crear(host,{titulo:'RESTAURACIÓN DE RELIQUIAS',sub:'TALLER DE RELIQUIAS',salir:api.salir});
  const {node,btn,panel,focus,hud}=M;
  let cambios=0,orden=[],sel=-1,dif='aprendiz',carta=null,inicio=0;
  function pintarHud(n){hud.replaceChildren();const a=node('span','','CAMBIOS');a.append(node('b','',String(cambios)));const b=node('span','','EN SU LUGAR');b.append(node('b','',`${orden.filter((v,i)=>v===i).length}/${n*n}`));hud.append(a,b);}
  function intro(){
    hud.replaceChildren();
    const p=panel('nxm-dos'),izq=node('div','nxm-col'),der=node('div','nxm-col');
    const g=node('div','rel-guia');const m=api.muestra?.(0);if(m)g.style.backgroundImage=`url("${m}")`;g.style.maxWidth='240px';izq.append(g);
    const disp=api.estado();
    der.append(node('div','nxm-badge','RESTAURACIÓN'),node('h2','','Ilustraciones rotas'),node('p','','Llegaron ilustraciones fragmentadas de ANCESTROS, la primera expansión de Choque de Héroes. Elige una pieza y luego otra para intercambiarlas hasta reconstruir la ilustración.'));
    const info=node('div','nxm-info'+(disp?'':' practica'));info.append(node('strong','',disp?'PREMIO DEL DÍA DISPONIBLE':'MODO PRÁCTICA'),node('p','',disp?'Aprendiz 5 monedas · Maestro 8 · +2 si restauras con pocos cambios.':'Ya cobraste el premio de hoy. La restauración cuenta para encargos y títulos.'));der.append(info);
    const d=node('div','rel-dif');const a=btn('APRENDIZ · 3×3',()=>jugar('aprendiz'),true),b=btn('MAESTRO · 4×4',()=>jugar('maestro'));d.append(a,b);der.append(d);
    p.append(izq,der);focus(a);
  }
  async function jugar(d){
    dif=d;const n=DIF[d].n;const p=panel();p.append(node('p','','Preparando la reliquia…'));
    const lista=await root.NXMarco.precargar(barajar(api.cartas(8)),1);
    if(!M.vivo())return;
    if(!lista.length){p.replaceChildren(node('p','','No se pudo cargar la ilustración. Revisa tu conexión.'),btn('VOLVER',intro,true));focus(p.querySelector('button'));return}
    carta=lista[0];cambios=0;sel=-1;inicio=Date.now();
    do{orden=barajar([...Array(n*n).keys()])}while(orden.filter((v,i)=>v===i).length>Math.floor(n*n/4));
    const z=panel();const zona=node('div','rel-zona'),tab=node('div','rel-tablero'),lado=node('div','mem-lado');
    tab.style.gridTemplateColumns=`repeat(${n},1fr)`;
    const piezas=[];
    for(let k=0;k<n*n;k++){const b=node('button','rel-pieza');b.type='button';b.setAttribute('aria-label','Pieza '+(k+1));b.addEventListener('click',()=>tocar(k));tab.append(b);piezas.push(b);}
    const g=node('div','rel-guia');g.style.backgroundImage=`url("${carta.img}")`;
    lado.append(node('div','nxm-badge','ORIGINAL'),g,node('p','',carta.nombre),btn('OTRA RELIQUIA',()=>jugar(dif)));
    zona.append(tab,lado);z.append(zona);
    function pintar(){
      piezas.forEach((b,k)=>{const v=orden[k],cx=v%n,cy=Math.floor(v/n);
        b.style.backgroundImage=`url("${carta.img}")`;b.style.backgroundSize=`${n*100}% ${n*100}%`;b.style.backgroundPosition=`${n>1?cx/(n-1)*100:0}% ${n>1?cy/(n-1)*100:0}%`;
        b.classList.toggle('ok',v===k);b.classList.toggle('sel',k===sel);});
      pintarHud(n);
    }
    function tocar(k){
      if(!M.vivo()||tab.classList.contains('resuelto'))return;
      if(sel<0){sel=k;api.sonido?.('carta');pintar();return}
      if(sel===k){sel=-1;pintar();return}
      const a0=sel;[orden[sel],orden[k]]=[orden[k],orden[sel]];sel=-1;cambios++;api.sonido?.('pieza');pintar();
      [a0,k].forEach(q=>{if(orden[q]===q){const b=piezas[q];b.classList.remove('recien');void b.offsetWidth;b.classList.add('recien');}});
      if(orden.every((v,i)=>v===i)){tab.classList.add('resuelto');piezas.forEach(b=>b.disabled=true);setTimeout(fin,900);}
    }
    pintar();focus(piezas[0]);
  }
  async function fin(){
    if(!M.vivo())return;
    const seg=Math.round((Date.now()-inicio)/1000),d=DIF[dif];
    api.sonido?.('victoria');
    await M.celebrar({titulo:'¡RESTAURADA!',sub:carta.nombre.toUpperCase().slice(0,40),sello:cambios<=d.n*d.n-1?'★':'✓',selloTxt:d.nombre,perfecto:cambios<=d.n*d.n-1});
    if(!M.vivo())return;
    const p=panel('nxm-dos'),izq=node('div','nxm-col nxm-res-box'),der=node('div','nxm-col');
    const g=node('div','rel-guia');g.style.backgroundImage=`url("${carta.img}")`;g.style.maxWidth='170px';g.style.justifySelf='start';
    izq.append(node('div','nxm-badge','¡RELIQUIA RESTAURADA!'),node('div','nxm-score',String(cambios)),node('p','',`cambios · nivel ${d.nombre} · ${Math.floor(seg/60)}:${String(seg%60).padStart(2,'0')} min`),g);
    const st=node('div','nxm-info','Guardando resultado…');der.append(node('div','nxm-badge','RECOMPENSA'),st);p.append(izq,der);
    let r;try{r=await api.finalizar({dificultad:dif,cambios,segundos:seg,premio:premio(dif,cambios)})}catch(_){r={ok:false,txt:'No se pudo guardar el resultado.'}}
    if(!M.vivo())return;
    st.replaceChildren(node('strong','',r.ok?'RESULTADO':'AVISO'),node('p','',r.txt));if(!r.ok)st.classList.add('practica');
    if(r.ok&&r.monedas>0){M.monedas(st,r.monedas);api.sonido?.('monedas');}
    const a=node('div','nxm-actions');a.append(btn('VOLVER AL DISTRITO',M.salir,true),btn('OTRA RELIQUIA',()=>jugar(dif)));der.append(a);focus(a.firstChild);
  }
  intro();
  return {cerrar:M.cerrar};
}
root.NXReliquias={UI,montar,premio};
})(typeof window!=='undefined'?window:globalThis);
