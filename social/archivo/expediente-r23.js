/* NEXOTLÁN 483 · Archivo de los Ancestros · Expediente multiversal.
   5 casos: el Archivista entrega un expediente con pistas sobre un personaje del juego y hay que identificarlo
   entre 4 nombres. Empieza con 1 pista; cada pista extra vale un punto menos (5 → 1). Fallar vale 0. */
(function(root){'use strict';
const UI='483a',CASOS=5,PISTAS=5;
function premio(p){return p>=22?8:p>=17?6:p>=12?4:p>0?2:0;}
function barajar(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function rango(p){return p>=22?'S':p>=17?'A':p>=12?'B':'C';}
function montar(host,api){
  const M=root.NXMarco.crear(host,{titulo:'EXPEDIENTE MULTIVERSAL',sub:'ARCHIVO DE LOS ANCESTROS',clase:'archivo',salir:api.salir});
  const {node,btn,panel,focus,hud}=M;
  let casos=[],k=0,puntos=0,aciertos=0,pistas=1,resuelto=false;
  function pintarHud(){hud.replaceChildren();const a=node('span','','CASO');a.append(node('b','',`${Math.min(k+1,CASOS)}/${CASOS}`));const b=node('span','','PUNTOS');b.append(node('b','',String(puntos)));hud.append(a,b);}
  function intro(){
    hud.replaceChildren();
    const p=panel('nxm-dos'),izq=node('div','nxm-col'),der=node('div','nxm-col');
    const demo=node('div','exp-carpeta exp-demo');
    demo.append(node('div','exp-sello','CONFIDENCIAL'),node('div','exp-ficha-tit','EXPEDIENTE Nº 0417'));
    [['ORIGEN','Personaje · Rareza rara'],['COSTE','6 almas'],['ATRIBUTOS','FUE 6 · RES 6 · COR 2 · IMP 1'],['HABILIDAD','«…puedes llamar a este personaje de forma especial…»']].forEach(([a,b],i)=>{const f=node('div','exp-pista'+(i>1?' oculta':''));f.append(node('i','',String(i+1)),node('small','',a),node('span','',i>1?'· · · · · ·':b));demo.append(f);});
    izq.append(demo);
    const disp=api.estado();
    der.append(node('div','nxm-badge','INVESTIGACIÓN'),node('h2','','Expediente multiversal'),node('p','','El Archivista reunió pistas sobre personajes de todos los universos. Lee el expediente y descubre de quién se trata. Si necesitas más pistas, pídelas… pero valdrá menos.'));
    const met=node('div','nxm-metrics');[[String(CASOS),'CASOS'],['8','MONEDAS MÁX.'],['1','PREMIO AL DÍA']].forEach(([n,t])=>{const b=node('div','nxm-metric');b.append(node('strong','',n),node('span','',t));met.append(b)});der.append(met);
    const info=node('div','nxm-info'+(disp?'':' practica'));info.append(node('strong','',disp?'PREMIO DEL DÍA DISPONIBLE':'MODO PRÁCTICA'),node('p','',disp?'Hasta 8 monedas en tu primera investigación de hoy: entre menos pistas uses, más ganas.':'Ya cobraste el premio de hoy. La investigación cuenta para encargos y títulos.'));der.append(info);
    const b=btn(disp?'INVESTIGAR':'PRACTICAR',jugar,true);der.append(b);p.append(izq,der);focus(b);
  }
  // Pistas de un personaje (sin su nombre: se tacha si aparece en su habilidad)
  function pistasDe(c,d){
    const tachar=t=>{let s=String(t||'');[c.nombre,...(d.alias||[])].filter(Boolean).forEach(n=>{String(n).replace(/["“”«»]/g,'').split(/[,\s]+/).filter(w=>w.length>3).forEach(w=>{s=s.replace(new RegExp(w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),'gi'),'█████')})});return s;};
    let hab=tachar(d.texto).replace(/\s+/g,' ').trim();if(hab.length>150)hab=hab.slice(0,150).replace(/\s+\S*$/,'')+'…';
    const out=[];
    out.push(['ORIGEN',[d.tipo==='amalgama'?'Amalgama':'Personaje',d.rareza?d.rareza.charAt(0).toUpperCase()+d.rareza.slice(1):'',d.invitado?'Invitado de otro universo':''].filter(Boolean).join(' · ')]);
    out.push(['EXPANSIÓN',d.expansion||'Choque de Héroes']);
    if(d.fue!=null)out.push(['ATRIBUTOS',`FUE ${d.fue} · RES ${d.res} · COR ${d.cor} · IMP ${d.imp}`+(d.coste!=null?` · COSTE ${d.coste}`:'')]);
    out.push(['HABILIDAD',hab?'«'+hab+'»':'Sin habilidad registrada.']);
    out.push(['RETRATO','']);      // fragmento de la ilustración
    return out.slice(0,PISTAS);
  }
  async function jugar(){
    const p=panel();p.append(node('p','','Abriendo el archivo…'));
    const pool=api.cartas(40).filter(c=>c.tipo==='pj'||c.tipo==='amalgama');
    const elegidas=await root.NXMarco.precargar(pool.slice(0,14),CASOS);
    if(!M.vivo())return;
    if(elegidas.length<CASOS){p.replaceChildren(node('p','','No se pudieron cargar los expedientes. Revisa tu conexión e intenta de nuevo.'),btn('VOLVER',intro,true));focus(p.querySelector('button'));return}
    casos=elegidas.slice(0,CASOS).map(c=>{const d=api.datos?.(c.id)||{};const otros=barajar(pool.filter(x=>x.nombre!==c.nombre&&x.tipo===c.tipo)).slice(0,3);
      while(otros.length<3){const x=pool.find(y=>y.nombre!==c.nombre&&!otros.includes(y));if(!x)break;otros.push(x)}
      return {c,pistas:pistasDe(c,d),ops:barajar([c,...otros]).map(x=>x.nombre),fx:Math.random()*70+15,fy:Math.random()*45+15};});
    k=0;puntos=0;aciertos=0;caso();
  }
  function caso(){
    const C=casos[k];pistas=1;resuelto=false;pintarHud();
    const p=panel('nxm-dos exp-juego'),izq=node('div','nxm-col'),der=node('div','nxm-col');
    const carp=node('div','exp-carpeta');carp.append(node('div','exp-sello','CASO '+(k+1)),node('div','exp-ficha-tit','EXPEDIENTE Nº '+String(410+k*7+Math.floor(C.fx)).padStart(4,'0')));
    const lista=node('div','exp-lista');carp.append(lista);izq.append(carp);
    const valor=node('div','exp-valor');
    const otra=btn('OTRA PISTA · −1',()=>{if(resuelto||pistas>=C.pistas.length)return;pistas++;pintarPistas();api.sonido?.('carta');if(pistas>=C.pistas.length){otra.disabled=true;}focus(der.querySelector('.exp-op'))});
    function pintarPistas(){
      lista.replaceChildren();
      C.pistas.forEach(([t,v],i)=>{const f=node('div','exp-pista'+(i<pistas?' ver':' oculta'));f.append(node('i','',String(i+1)),node('small','',t));
        if(i<pistas&&t==='RETRATO'){const r=node('div','exp-retrato');r.style.backgroundImage=`url("${C.c.img}")`;r.style.backgroundPosition=`${C.fx}% ${C.fy}%`;f.append(r);}
        else f.append(node('span','',i<pistas?v:'· · · · · ·'));lista.append(f);});
      valor.replaceChildren(node('small','','VALOR DEL CASO'),node('b','',String(Math.max(1,6-pistas))+' pts'));
    }
    pintarPistas();
    der.append(node('div','nxm-badge','¿DE QUIÉN ES EL EXPEDIENTE?'));
    const ops=node('div','exp-ops');
    C.ops.forEach(n=>{const b=btn(n,()=>responder(b,n));b.classList.add('exp-op');ops.append(b);});
    der.append(ops,valor,otra);p.append(izq,der);focus(ops.firstChild);
    function responder(b,n){
      if(resuelto)return;resuelto=true;const bien=n===C.c.nombre;
      ops.querySelectorAll('button').forEach(x=>{x.disabled=true;if(x.textContent===C.c.nombre)x.classList.add('ok')});
      if(!bien)b.classList.add('mal');
      const gana=bien?Math.max(1,6-pistas):0;puntos+=gana;if(bien)aciertos++;pintarHud();
      api.sonido?.(bien?'par':'carta');
      // Se revela la carta completa en el expediente
      carp.classList.add('resuelto');const rev=node('div','exp-revela'+(bien?' bien':' mal'));const im=node('div','exp-carta');im.style.backgroundImage=`url("${C.c.img}")`;
      rev.append(im,node('b','',bien?`¡CASO RESUELTO! +${gana}`:'CASO SIN RESOLVER'),node('span','',C.c.nombre));carp.append(rev);
      otra.remove();valor.remove();
      const sig=btn(k<CASOS-1?'SIGUIENTE CASO':'CERRAR INVESTIGACIÓN',()=>{k++;if(k<CASOS)caso();else fin();},true);der.append(sig);setTimeout(()=>focus(sig),60);
    }
  }
  async function fin(){
    if(!M.vivo())return;
    api.sonido?.('victoria');
    await M.celebrar({titulo:aciertos===CASOS?'¡ARCHIVO COMPLETO!':'¡INVESTIGACIÓN CERRADA!',sub:`${aciertos}/${CASOS} CASOS · ${puntos} PUNTOS`,sello:rango(puntos),selloTxt:'RANGO',perfecto:puntos>=22});
    if(!M.vivo())return;
    const p=panel('nxm-dos'),izq=node('div','nxm-col nxm-res-box'),der=node('div','nxm-col');
    izq.append(node('div','nxm-badge','INVESTIGACIÓN CERRADA'),node('div','nxm-score',String(puntos)),node('p','',`puntos · ${aciertos} de ${CASOS} casos resueltos`),node('p','',puntos>=22?'Ni los Ancestros conocen tan bien el multiverso.':aciertos>=3?'¡Buen trabajo de investigación, '+(api.trato?.()||'Héroe')+'!':'Cada expediente te acerca a conocer a todos los héroes.'));
    const st=node('div','nxm-info','Guardando resultado…');der.append(node('div','nxm-badge','RECOMPENSA'),st);p.append(izq,der);
    let r;try{r=await api.finalizar({puntos,aciertos,premio:premio(puntos)})}catch(_){r={ok:false,txt:'No se pudo guardar el resultado.'}}
    if(!M.vivo())return;
    st.replaceChildren(node('strong','',r.ok?'RESULTADO':'AVISO'),node('p','',r.txt));if(!r.ok)st.classList.add('practica');
    if(r.ok&&r.monedas>0){M.monedas(st,r.monedas);api.sonido?.('monedas');}
    const a=node('div','nxm-actions');a.append(btn('VOLVER AL DISTRITO',M.salir,true),btn('OTRA INVESTIGACIÓN',jugar));der.append(a);focus(a.firstChild);
  }
  intro();
  return {cerrar:M.cerrar};
}
root.NXExpediente={UI,montar,premio};
})(typeof window!=='undefined'?window:globalThis);
