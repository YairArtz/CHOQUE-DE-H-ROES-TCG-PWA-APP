'use strict';
(()=>{
  const queue=[];const origin=location.origin;const canvas=document.getElementById('canvas');
  function receive(m){if(!m||typeof m.tipo!=='string')return;if(m.tipo==='control'||(m.tipo==='estado'&&m.uid)){const i=queue.findIndex(x=>x.tipo===m.tipo&&(m.tipo==='control'||x.uid===m.uid));if(i>=0)queue.splice(i,1)}if(queue.length>=256)queue.shift();queue.push(m)}
  let visualEnviada=false;
  async function cargarVisual(){try{const r=await fetch('ciudadela_visual.txt?v=444r9',{cache:'no-store'});if(!r.ok)return;const data=await r.text();let sec='',v={tipo:'visual'};for(const raw of data.split(/\r?\n/)){const line=raw.trim();if(!line||line.startsWith('#')||line.startsWith(';'))continue;if(line.startsWith('[')){sec=line;continue}if(sec!=='[camara]')continue;const m=line.match(/^(alto_exterior|distancia_exterior|alto_interior|distancia_interior)\s*=\s*([+-]?\d+(?:\.\d+)?)$/);if(m&&Number.isFinite(Number(m[2])))v[m[1]]=Number(m[2])}receive(v)}catch(e){console.warn('Ciudadela: cámara por defecto')}}
  async function cargarNPC(){try{const r=await fetch('ciudadela_npc.txt?v=444r9',{cache:'no-store'});if(!r.ok)return;const line=(await r.text()).split(/\r?\n/).find(x=>/^lista\s*=/.test(x));if(!line)return;const lista=JSON.parse(line.slice(line.indexOf('=')+1));if(Array.isArray(lista))receive({tipo:'npc_config',lista:lista.slice(0,13)});}catch(e){console.warn('Ciudadela: diálogo por defecto')}}
  function send(m){if(m.tipo==='pausa'){parent.postMessage({nxSocial:1,dir:'frame',m},origin);return}if(m.tipo==='listo'&&!visualEnviada){visualEnviada=true;cargarVisual();cargarNPC()}parent.postMessage({nxSocial:1,dir:'frame',m},origin)}
  window.NXSocialBridge={send(s){try{send(JSON.parse(s))}catch(e){console.error(e)}},drain(){return JSON.stringify(queue.splice(0))}};
  addEventListener('message',e=>{if(e.source===parent&&e.origin===origin&&e.data?.nxSocial===1&&e.data.dir==='parent')receive(e.data.m)});
  let dir=[0,0],run=false,active=null;const ctrl=()=>{const mag=run?1:.55;receive({tipo:'control',x:dir[0]*mag,z:dir[1]*mag,run})};
  document.querySelectorAll('[data-dir]').forEach(b=>{b.addEventListener('pointerdown',e=>{e.preventDefault();active=e.pointerId;b.setPointerCapture(e.pointerId);dir=b.dataset.dir.split(',').map(Number);ctrl()});for(const n of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(n,e=>{if(active===e.pointerId){active=null;dir=[0,0];ctrl()}})});
  const stop=()=>{dir=[0,0];run=false;active=null;document.getElementById('run').textContent='CORRER';ctrl()};addEventListener('blur',stop);document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
  document.getElementById('run').onclick=()=>{run=!run;document.getElementById('run').textContent=run?'CAMINAR':'CORRER';ctrl();canvas.focus()};
  window.NXSocialFocus=()=>canvas.focus();
  if(!matchMedia('(pointer:coarse)').matches)document.body.classList.add('touch-off');
})();
