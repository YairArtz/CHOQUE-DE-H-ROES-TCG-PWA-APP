/* NEXOTLÁN 487 · Posada de los Viajeros · Tablón de la semana y Sala de trofeos. */
(function(root){'use strict';
const UI='490a';
function montar(host,api){
  const M=root.NXMarco.crear(host,{titulo:'POSADA DE LOS VIAJEROS',sub:'DISTRITO CONVERGENTE',clase:'posada',salir:api.salir});
  const {node,btn,panel,focus,hud}=M;
  function tablon(){
    hud.replaceChildren();
    const info=api.semanal();const hechos=info.retos.filter(r=>r.cobrado).length;
    const a=node('span','','SEMANA');a.append(node('b','',info.semana.split('-S')[1]));const b=node('span','','RETOS');b.append(node('b','',`${hechos}/3`));hud.append(a,b);
    const p=panel('nxm-dos pos-panel'),izq=node('div','nxm-col'),der=node('div','nxm-col');
    izq.append(node('div','nxm-badge','TABLÓN DE LA SEMANA'));
    const lista=node('div','pos-retos');
    info.retos.forEach(r=>{
      const f=node('div','pos-reto'+(r.cobrado?' cobrado':r.listo?' listo':''));
      const tx=node('div','pos-reto-tx');tx.append(node('b','',r.txt));const bar=node('div','pos-bar');const i=node('i');i.style.width=(r.valor/r.meta*100)+'%';bar.append(i);tx.append(bar,node('small','',`${r.valor}/${r.meta}`));
      const pr=node('div','pos-premio');pr.append(node('strong','',String(r.premio)),node('span','','MONEDAS'));
      f.append(tx,pr);
      if(r.listo&&!r.cobrado){const c=btn('COBRAR',()=>{const res=api.cobrarSemanal(r.id);if(res.ok){api.sonido?.('monedas');M.monedas(c,res.monedas);setTimeout(tablon,900)}},true);c.classList.add('pos-cobrar');f.append(c);}
      else f.append(node('div','pos-estado',r.cobrado?'✔ COBRADO':'EN CURSO'));
      lista.append(f);});
    izq.append(lista,node('p','pos-nota','Los retos cambian cada lunes. Tu avance cuenta desde el inicio de la semana.'));
    der.append(node('div','nxm-badge','LA POSADA'),node('h2','','Descansa y presume tus logros'),
      node('p','','Cumple los retos del tablón para ganar monedas extra. Visita la Sala de trofeos para ver tus títulos, las cartas BOSS que has conquistado y tus récords de viaje.'),
      );
    const inf=node('div','nxm-info');inf.append(node('strong','','¿CANSADO DEL VIAJE?'),node('p','','Duerme en una de las camas: pasa un día y, una vez al día, tu próxima recompensa de minijuego valdrá 50 % más.'));der.append(inf);
    const acc=node('div','nxm-actions');const t=btn('SALA DE TROFEOS',trofeos,true);acc.append(t,btn('VOLVER AL DISTRITO',M.salir));der.append(acc);
    p.append(izq,der);focus(lista.querySelector('.pos-cobrar')||t);
  }
  function trofeos(){
    hud.replaceChildren();
    const d=api.trofeos();const ok=d.titulos.filter(t=>t.ok).length;
    const a=node('span','','TÍTULOS');a.append(node('b','',`${ok}/${d.titulos.length}`));const b=node('span','','BOSS');b.append(node('b','',`${d.boss.filter(x=>x.tiene).length}/${d.boss.length}`));hud.append(a,b);
    const p=panel('pos-trofeos');
    p.append(node('div','nxm-badge','SALA DE TROFEOS'));
    const rec=node('div','nxm-metrics pos-records');d.records.forEach(([t,v])=>{const m=node('div','nxm-metric');m.append(node('strong','',String(v)),node('span','',t.toUpperCase()));rec.append(m)});p.append(rec);
    const cols=node('div','nxm-dos pos-dos');const izq=node('div','nxm-col'),der=node('div','nxm-col');
    izq.append(node('h3','pos-h3','Títulos'));const tl=node('div','pos-titulos');
    d.titulos.forEach(t=>{const e=node('div','pos-tit'+(t.ok?' ok':'')+(t.uso?' uso':''));e.append(node('i','',t.ok?'🏅':'◇'),node('b','',t.nombre),node('small','',t.ok?(t.uso?'EN USO':'CONSEGUIDO'):`${t.req} · ${t.v}/${t.meta}`));tl.append(e)});
    izq.append(tl);
    der.append(node('h3','pos-h3','Cartas BOSS'));const bl=node('div','pos-boss');
    if(!d.boss.length)bl.append(node('p','','Aún no hay cartas BOSS en esta aventura.'));
    d.boss.forEach(x=>{const c=node('div','pos-carta'+(x.tiene?'':' oculta'));const im=node('div','pos-img');if(x.img)im.style.backgroundImage=`url("${x.img}")`;else im.append(node('span','','?'));c.append(im,node('b','',x.nombre),node('small','',x.de));bl.append(c)});
    der.append(bl);cols.append(izq,der);p.append(cols);
    const acc=node('div','nxm-actions');const v=btn('VOLVER AL TABLÓN',tablon,true);acc.append(v,btn('VOLVER AL DISTRITO',M.salir));p.append(acc);focus(v);requestAnimationFrame(()=>{const sc=M.el.querySelector('.nxm-scroll');if(sc)sc.scrollTop=0;});      // v490 · que se vean primero los récords
  }
  tablon();
  return {cerrar:M.cerrar};
}
root.NXPosada={UI,montar};
})(typeof window!=='undefined'?window:globalThis);
