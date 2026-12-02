(() => {
  'use strict';
  const {roster,stages,Match,clamp,poseFrame,battleHz}=window.MostroCombate;
  const input=window.MostroEntrada,nexo=window.MostroNexo;
  const $=id=>document.getElementById(id);
  const canvas=$('juego'), ctx=canvas.getContext('2d'), menu=$('menu');
  const base=window.ARTE||{};
  const assets={};
  const cleanup=new AbortController(), signal=cleanup.signal;
  let screen='loading',choice=0,player=0,stage=0,match=null,runId=null;
  let reported=false,paused=false,closed=false,raf=0,previous=0,acc=0,marker=0;
  let sound=true,audio=null,mix=null,buttons=[],fx=[];
  let tour=null,continueUntil=0,gameOverUntil=0,counter=null;
  // NEXOTLAN · Efectos del Modo Mostro: congelado de entrada, retrato, onda viajera, alto de impacto, destello y sacudida.
  let superFx=null,hitStop=0,shake=0,flash=0,flashColor='#fff',ghosts=[],mostroListo=false;
  const track=new Audio();
  const OPUS=!!track.canPlayType?.('audio/ogg; codecs=opus');      // NEXOTLAN · iPhone/Safari viejos no reproducen Opus
  track.loop=true;track.volume=.35;
  function syncTrack(){
    if(screen==='battle'&&sound&&!paused&&!closed)track.play().catch(()=>{});
    else track.pause();
  }
  const palettes=['#ccec47','#ff556e','#ff6fcc','#d877ff'];
  const load=id=>new Promise((resolve,reject)=>{
    const art=new Image();
    art.onload=()=>{assets[id]=art;resolve();};
    art.onerror=()=>reject(new Error(id));
    art.src=base[id]||'arte/'+id+'.webp';
  });

  function unlock() {
    if(!sound||closed)return;
    if(track.paused&&screen==='battle'&&!paused)syncTrack();
    try {
      if(!audio){
        const Audio=window.AudioContext||window.webkitAudioContext;
        audio=new Audio();mix=audio.createGain();mix.gain.value=.40;mix.connect(audio.destination);
      }
      if(!paused&&audio.state==='suspended')audio.resume().catch(()=>{});
    }catch{}
  }
  function tone(hz,time,volume=.08,wave='square',end=hz) {
    if(!sound||!audio||audio.state!=='running'||paused)return;
    const t=audio.currentTime,osc=audio.createOscillator(),gain=audio.createGain();
    osc.type=wave;osc.frequency.setValueAtTime(hz,t);
    osc.frequency.exponentialRampToValueAtTime(end,t+time);
    gain.gain.setValueAtTime(volume,t);gain.gain.exponentialRampToValueAtTime(.0001,t+time);
    osc.connect(gain).connect(mix);osc.start(t);osc.stop(t+time+.01);
  }
  function sfx(event) {
    const notes={aire:[144,.07,.075,'square',61],salto:[152,.15,.075,'triangle',335],
      golpe:[320,.06],impacto:[96,.16,.27,'sawtooth',48],bloqueo:[230,.1,.18,'triangle',73],
      especial:[173,.22,.13,'square',395],mostro:[132,.40,.16,'square',660],
      pelea:[294,.22,.15,'triangle',510],ko:[262,.46,.18,'sawtooth',65],final:[440,.47,.15,'triangle',660],
      elegir:[420,.055,.10,'square',560],mostroImpacto:[64,.55,.30,'sawtooth',28],mostroCarga:[220,.5,.12,'triangle',880]};
    if(notes[event])tone(...notes[event]);
  }
  function sprite(target,id,seq,frame,x,y,dir=1,scale=.68) {
    const list=window.FOTOGRAMAS[id][seq-1];
    const [sx,sy,w,h,ax,ay,poseScale]=list[clamp(frame,0,list.length-1)];
    scale*=poseScale;
    target.save();
    target.imageSmoothingEnabled=false;
    target.translate(Math.round(x),Math.round(y));target.scale(dir,1);
    target.drawImage(assets[roster[id].id],sx,sy,w,h,
      -ax*scale,-ay*scale,w*scale,h*scale);
    target.restore();
  }
  function select(index) {
    if(!buttons.length)return;
    choice=(index+buttons.length)%buttons.length;
    buttons.forEach((b,i)=>b.classList.toggle('elegido',i===choice));
  }
  function button(label,fn,klass='') {
    const b=document.createElement('button');b.type='button';b.textContent=label;
    b.className=klass;
    b.addEventListener('click',()=>{unlock();sfx('elegir');fn();},{signal});
    return b;
  }
  function addText(tag,value) {
    const el=document.createElement(tag);el.textContent=value;menu.append(el);
  }
  function show(next) {
    screen=next;syncTrack();buttons=[];menu.replaceChildren();
    menu.className=next==='battle'?'':'visible'+(next==='title'?' titulo':'');
    $('pausa').disabled=next!=='battle'&&next!=='pause';
    if(next==='battle'){canvas.focus({preventScroll:true});return;}
    if(next==='title'){
      buttons=[button('Iniciar',()=>show('fighter'))];menu.append(...buttons);
    }else if(next==='fighter'||next==='stage'){
      addText('h1',next==='fighter'?'Elige personaje':'Elige escenario');
      const row=document.createElement('div');row.className='fila';
      const items=next==='fighter'?roster:stages;
      items.forEach((item,i)=>{
        const b=button(item.name,()=>{
          if(next==='fighter'){player=i;show('stage');}
          else{stage=i;start();}
        },'tarjeta');
        const thumb=assets[next==='fighter'?'portrait-'+item.id:item.id].cloneNode();
        thumb.alt='';
        if(next==='fighter')thumb.className='portrait';
        b.prepend(thumb);
        buttons.push(b);row.append(b);
      });
      menu.append(row);
      menu.append(button('Volver',()=>show(next==='stage'?'fighter':'title')));
    }else if(next==='pause'){
      addText('h1','Pausa');
      addText('p','Básico · Z / J     Especial · X / K');
      addText('p','↑ + especial: ascendente · ↓ + especial: barrido');
      addText('p','Hacia el rival + especial: avance · Atrás + especial: golpe y retirada');
      addText('p','Mostro: llena la barra morada golpeando o recibiendo daño. De cerca, pulsa V, Y / RB o Mostro.');
      buttons=[button('Continuar',resume),button('Abandonar',()=>{report('salida');reset();})];
      menu.append(...buttons);
    }else if(next==='gameover'){
      input.limpia();menu.classList.add('victoria');
      const art=assets.gameover.cloneNode();art.alt='Mostroscopy. Game Over';
      art.className='fin-partida';menu.append(art);
      gameOverUntil=previous+4000;
    }else if(next==='victory'){
      input.limpia();
      menu.classList.add('victoria');
      const advance=button('',()=>show('result'),'arte-victoria');
      advance.setAttribute('aria-label','Victoria. Ganaste 100 monedas azules. Continuar');
      const art=assets.victoria.cloneNode();art.alt='';
      advance.append(art);buttons=[advance];menu.append(advance);
    }else if(next==='continue'){
      input.limpia();menu.classList.add('continuar');
      const logo=assets['logo-pixel'].cloneNode();logo.className='logo-esquina';logo.alt='Mostroscopy';
      menu.append(logo);addText('h1','¿Quieres continuar?');
      const panel=document.createElement('div');panel.className='dupla';
      const portrait=assets['portrait-'+roster[player].id].cloneNode();
      portrait.alt=roster[player].name;
      counter=document.createElement('span');counter.className='cuenta';counter.textContent='10';
      counter.setAttribute('role','timer');counter.setAttribute('data-valor','10');
      panel.append(portrait,counter);menu.append(panel);
      continueUntil=previous+10000;
      const row=document.createElement('div');row.className='fila';
      buttons=[button('Sí, continuar',()=>{
        if(screen!=='continue'||previous>=continueUntil)return;
        tour.ticks+=match.ticks;nextFight();
      }),button('Terminar',endDefeat)];
      row.append(...buttons);menu.append(row);
    }else if(next==='result'){
      const won=match.wins[0]===2;
      addText('h1',won?'¡Circuito completado!':'Derrota');
      if(won)addText('p','Bono de 100 monedas');
      addText('p',match.wins.join(' – ')+' · '+(tour.score+match.score)+' puntos');
      buttons=[button('Nuevo circuito',()=>{stage=tour.firstStage;start();}),button('Selección',()=>{reset();show('fighter');})];
      menu.append(...buttons);
    }
    select(next==='fighter'?player:next==='stage'?stage:0);
  }
  function start() {
    const rivals=roster.map((_,i)=>i).filter(i=>i!==player);
    for(let i=rivals.length-1;i>0;i--){
      const j=Math.floor(Math.random()*(i+1));
      [rivals[i],rivals[j]]=[rivals[j],rivals[i]];
    }
    rivals.push(player);
    tour={rivals,index:0,firstStage:stage,history:[],score:0,ticks:0};
    runId=crypto.randomUUID?.()||Date.now()+'-'+Math.random().toString(36).slice(2);
    reported=false;nextFight();
  }
  function nextFight(){
    stage=(tour.firstStage+tour.index)%stages.length;
    match=new Match(player,stage,tour.rivals[tour.index],tour.index);
    track.src=window.PISTAS?.[stages[stage].id]||'audio/'+stages[stage].id+(OPUS?'.ogg':'.mp3');
    paused=false;fx=[];input.limpia();unlock();show('battle');
  }
  function currentWin(){
    return {rival:roster[match.ids[1]].id,escenario:stages[stage].id,ganados:2,perdidos:match.wins[1]};
  }
  function finishFight(){
    if(match.wins[0]===2&&tour.index<tour.rivals.length-1){
      tour.history.push(currentWin());tour.score+=match.score;tour.ticks+=match.ticks;
      tour.index++;nextFight();return;
    }
    if(match.wins[1]===2){show('continue');return;}
    report('victoria');show('victory');
  }
  function endDefeat(){
    if(screen!=='continue')return;
    report('derrota');show('gameover');
  }
  function report(reason) {
    if(!match||reported)return;
    if(match.wins[1]===2)reason='derrota';
    if(tour.index===3&&match.wins[0]===2)reason='victoria';
    const victorias=match.wins[0]===2?[...tour.history,currentWin()]:tour.history.slice();
    reported=true;
    nexo.result({
      id_partida:runId,completado:reason!=='salida',motivo:reason,
      personaje:roster[player].id,rival:roster[match.ids[1]].id,escenario:stages[stage].id,
      rounds_ganados:match.wins[0],rounds_perdidos:match.wins[1],
      victorias,score:tour.score+match.score,tiempo:Math.floor((tour.ticks+match.ticks)/battleHz),monedas_azules:reason==='victoria'?100:0
    });
  }
  function reset(){match=null;paused=false;input.limpia();show('title');}
  function pause() {
    if(closed||screen!=='battle')return;
    paused=true;match.f[0].queued=null;match.f[0].lastDirection=null;input.limpia();audio?.suspend().catch(()=>{});show('pause');
  }
  function resume() {
    if(closed||!paused||screen!=='pause')return;
    paused=false;input.limpia();unlock();show('battle');
  }
  function exit() {
    report('salida');
    if(nexo.hosted){nexo.send('salir');destroy();}
    else reset();
  }
  function destroy() {
    if(closed)return;
    closed=true;resize.disconnect();cancelAnimationFrame(raf);cleanup.abort();input.cerrar();nexo.close();
    track.pause();audio?.close().catch(()=>{});
  }
  function text(t,x,y,color='#fff0c4',align='center',size=9) {
    ctx.font='bold '+size+'px Consolas,monospace';ctx.textAlign=align;
    ctx.fillStyle='#120918';ctx.fillText(t,x+1,y+1);
    ctx.fillStyle=color;ctx.fillText(t,x,y);
  }
  function bar(x,y,w,max,color,reverse=false) {
    ctx.fillStyle='#211027';ctx.fillRect(x-1,y-1,w+2,8);
    ctx.fillStyle='#4a2553';ctx.fillRect(x,y,w,6);
    const filled=Math.round(w*clamp(max,0,100)/100);
    ctx.fillStyle=color;ctx.fillRect(reverse?x+w-filled:x,y,filled,6);
  }
  // Anchors are measured on a 480 by 180 view of each background.
  const lamps=[[268,74,'#a5b0ff'],[304,65,'#ff92dd'],[339,72,'#b6ff73']];
  function drawStageLights(left,top,w,h){
    const tick=match.ticks;
    function pixel(x,y,dx,dy,color){
      ctx.fillStyle=color;
      ctx.fillRect(Math.round(left+x*w/480),Math.round(top+y*h/180),
        Math.max(1,Math.round(dx*w/480)),Math.max(1,Math.round(dy*h/180)));
    }
    if(stage===0){
      lamps.forEach(([x,y,color],i)=>{
        const beat=(Math.floor(tick/10)+i)%4;
        if(beat!==0)pixel(x-2,y-2,4,beat===2?4:2,color);
      });
    }else if(stage===1){
      for(const x of [12,240,468]){
        for(let i=0;i<3;i++){
          const rise=(Math.floor(tick/4)+i*12+x)%36;
          pixel(x-6+i*5+(rise%8<4?1:0),103-rise,2,2,'#83e66e');
        }
      }
      pixel(335,100,2,2,Math.floor(tick/18)%2?'#99fa74':'#397c45');
    }else{
      for(const x of [98,381]){
        const phase=(Math.floor(tick/6)+(x===98?0:2))%4;
        pixel(x-2,112,5,3,'#ff88a4');
        pixel(x+(phase<2?-1:1),109-phase,2,4+phase,'#ff5c92');
        if(phase>1)pixel(x+phase-1,105-phase,1,2,'#fa7198');
      }
    }
  }
  // NEXOTLAN · Modo Mostro: fondo oscurecido con rayos del color del luchador
  function mostroFondo(f,cam,floor,width){
    const k=Math.min(1,superFx.t/6),cx=Math.round(f.x-cam),cy=floor-f.y-30,col=palettes[f.id];
    ctx.save();ctx.fillStyle='rgba(8,2,18,'+(.66*k).toFixed(2)+')';ctx.fillRect(0,0,width,180);
    ctx.globalAlpha=.42*k;ctx.fillStyle=col;const rot=superFx.t*.05;
    for(let i=0;i<16;i++){const a=rot+i*Math.PI/8,b=a+.07;ctx.beginPath();ctx.moveTo(cx,cy);
      ctx.lineTo(cx+Math.cos(a)*width,cy+Math.sin(a)*width);ctx.lineTo(cx+Math.cos(b)*width,cy+Math.sin(b)*width);ctx.fill();}
    ctx.globalAlpha=.55*k;ctx.beginPath();ctx.arc(cx,cy,10+superFx.t*.8,0,Math.PI*2);ctx.fill();ctx.restore();
  }
  // Retrato que entra deslizándose y cartel ¡MODO MOSTRO!
  function mostroCartel(f,width){
    const t=superFx.t,dur=superFx.dur,col=palettes[f.id],lado=f===match.f[0]?1:-1;
    const entra=Math.min(1,t/7),sale=t>dur-6?(t-(dur-6))/6:0,y=50,h=58;
    ctx.save();ctx.globalAlpha=1-sale;
    ctx.fillStyle='#0d0614e8';ctx.fillRect(0,y,width,h);ctx.fillStyle=col;ctx.fillRect(0,y,width,2);ctx.fillRect(0,y+h-2,width,2);
    const img=assets['portrait-'+roster[f.id].id];
    if(img){const ph=h-6,pw=Math.round(img.width*ph/img.height),x0=lado>0?Math.round(-pw+(pw+8)*entra):Math.round(width-(pw+8)*entra);
      ctx.imageSmoothingEnabled=false;ctx.drawImage(img,x0,y+3,pw,ph);}
    const tx=lado>0?width-10-(1-entra)*80:10+(1-entra)*80;
    text('¡MODO MOSTRO!',tx,y+30,'#fff0c4',lado>0?'right':'left',17);
    text(roster[f.id].name.toUpperCase(),tx,y+46,col,lado>0?'right':'left',9);
    ctx.restore();
  }
  function draw() {
    ctx.imageSmoothingEnabled=false;
    if(!match){
      if(assets.titulo){
        const ratio=Math.min(canvas.width/assets.titulo.width,180/assets.titulo.height);
        const w=assets.titulo.width*ratio,h=assets.titulo.height*ratio;
        ctx.fillStyle='#110919';ctx.fillRect(0,0,canvas.width,180);
        ctx.drawImage(assets.titulo,(canvas.width-w)/2,(180-h)/2,w,h);
      }
      return;
    }
    const bg=assets[stages[stage].id], floor=stages[stage].floor;
    const [p,c]=match.f;
    const width=canvas.width, center=width/2;
    const scroll=Math.max(0,match.width-width);
    const cam=scroll?Math.round(clamp((p.x+c.x)/2-center,0,scroll)):(match.width-width)/2;
    const zoom=Math.max(180/bg.height,width/bg.width);
    const bgWidth=bg.width*zoom,bgHeight=bg.height*zoom;
    const drift=(bgWidth-width)*(scroll?cam/scroll:.5);
    const left=-Math.round(drift),top=floor*(1-bgHeight/180);
    ctx.save();
    if(shake>0)ctx.translate(Math.round((Math.random()-.5)*shake*.6),Math.round((Math.random()-.5)*shake*.45));
    ctx.drawImage(bg,left,top,bgWidth,bgHeight);
    drawStageLights(left,top,bgWidth,bgHeight);
    if(superFx)mostroFondo(match.f[superFx.quien],cam,floor,width);
    for(const f of match.f){
      const x=Math.round(f.x-cam), list=FOTOGRAMAS[f.id][f.anim-1];
      const frame=poseFrame(f);
      ctx.fillStyle='#08041299';ctx.fillRect(x-14,floor-1,28,3);
      if(match.ids[0]===match.ids[1])text(f===p?'1P':'CPU',x,floor-f.y-58,'#ffe5b0','center',7);
      if(f.move?.seq===19){
        ctx.fillStyle=palettes[f.id];ctx.fillRect(x-15,floor-2,30,2);
        if(marker%18<9)ctx.fillRect(x+13,floor-37-Math.round(f.y),2,3);
      }
      if(f.anim===19){
        // estela: dos copias translúcidas detrás del luchador
        ctx.save();ctx.globalAlpha=.28;sprite(ctx,f.id,f.anim,Math.max(0,frame-1),x-f.dir*9,floor-f.y,f.dir);
        ctx.globalAlpha=.14;sprite(ctx,f.id,f.anim,Math.max(0,frame-2),x-f.dir*18,floor-f.y,f.dir);ctx.restore();
      }
      if(f.anim===19&&frame===list.length-1){
        sprite(ctx,f.id,f.anim,frame-1,x,floor-f.y,f.dir);
        sprite(ctx,f.id,f.anim,frame,x+f.dir*35,floor-f.y-11,f.dir);
        // brillo: la energía otra vez en modo aditivo, latiendo
        ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.35+.25*Math.sin(marker*.9);
        sprite(ctx,f.id,f.anim,frame,x+f.dir*35,floor-f.y-11,f.dir,.74);ctx.restore();
      }else{
        sprite(ctx,f.id,f.anim,frame,x,floor-f.y,f.dir);
      }
    }
    for(const g of ghosts){
      const list=FOTOGRAMAS[g.id][18];ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=g.life/g.max*.8;
      sprite(ctx,g.id,19,list.length-1,Math.round(g.x-cam),floor-g.y-11,g.dir,.68+(1-g.life/g.max)*.3);ctx.restore();
    }
    for(const f of fx){
      if(f.anillo){const x=Math.round(f.x-cam),k=1-f.life/f.max,r=6+k*46;ctx.save();ctx.globalAlpha=1-k;ctx.strokeStyle=f.color;ctx.lineWidth=3;ctx.beginPath();ctx.arc(x,f.y,r,0,Math.PI*2);ctx.stroke();ctx.strokeStyle='#fff';ctx.lineWidth=1;ctx.beginPath();ctx.arc(x,f.y,r*.7,0,Math.PI*2);ctx.stroke();ctx.restore();continue;}
      const x=Math.round(f.x-cam), r=3+Math.floor((9-f.life)/2);
      ctx.fillStyle=f.color;ctx.fillRect(x-r,f.y,r*2+1,1);ctx.fillRect(x,f.y-r,1,r*2+1);
    }
    ctx.restore();
    if(superFx)mostroCartel(match.f[superFx.quien],width);
    if(flash>0){ctx.save();ctx.globalAlpha=Math.min(.42,flash/18);ctx.fillStyle=flashColor;ctx.fillRect(0,0,width,180);ctx.restore();}
    ctx.fillStyle='#160a22dc';ctx.fillRect(4,4,width-8,32);
    text(roster[p.id].name.toUpperCase(),9,13,'#ffe5b0','left');
    text(roster[c.id].name.toUpperCase()+' · CPU',width-9,13,'#ffe5b0','right');
    bar(9,17,119,p.hp,'#ecbe47');bar(width-128,17,119,c.hp,'#ef5579',true);
    bar(9,27,66,p.meter,p.meter===100?'#fb7fe8':'#8e72ef');
    bar(width-75,27,66,c.meter,c.meter===100?'#fb7fe8':'#8e72ef',true);
    text('◆'.repeat(match.wins[0])+'◇'.repeat(2-match.wins[0]),89,33,'#f8da6c','left');
    text('◆'.repeat(match.wins[1])+'◇'.repeat(2-match.wins[1]),width-88,33,'#f8da6c','right');
    text(String(Math.ceil(match.time/battleHz)).padStart(2,'0'),center,27,'#fff0ce','center',18);
    if(p.meter===100||p.move?.seq===19)text(p.move?.seq===19?'¡MOSTRO!':'MOSTRO LISTO · V / Y / RB',10,46,'#ff89e7','left');
    if(match.phase==='ready'||match.phase==='roundEnd'||(match.phase==='fight'&&match.time>45*battleHz-18)){
      ctx.fillStyle='#1b0b22ed';ctx.fillRect(center-85,69,170,29);
      const label=match.phase==='ready'?'RIVAL '+(tour.index+1)+'/4 · R'+match.round:match.phase==='fight'?'¡PELEA!':
        match.winner===null?'EMPATE':match.time<=0?'TIEMPO':'¡K.O.!';
      text(label,center,89,'#ffdc62','center',17);
    }
  }

  function step() {
    marker++;
    input.leer();
    const key=input.pulso, held=input.mantiene;
    if(key('pausa')){
      if(screen==='battle')pause();
      else if(screen==='pause')resume();
      else if(screen==='stage')show('fighter');
      else if(screen==='fighter')show('title');
      return;
    }
    if(screen!=='battle'){
      // NEXOTLAN · B del mando (o Retroceso) vuelve al menú anterior
      if(key('cancelar')){
        if(screen==='stage'){sfx('elegir');show('fighter');}
        else if(screen==='fighter'){sfx('elegir');show('title');}
        else if(screen==='pause')resume();
        else if(screen==='result'){sfx('elegir');reset();}
        else if(screen==='victory')show('result');
        return;
      }
      if(key('izq')||key('abajo'))select(choice-1);
      if(key('der')||key('arriba')||(key('salto')&&!key('confirmar')))select(choice+1);
      if(key('confirmar')||key('ataque'))buttons[choice]?.click();
      return;
    }
    if(superFx){if(++superFx.t>=superFx.dur)superFx=null;else return;}
    if(hitStop>0){hitStop--;return;}
    if(shake>0)shake--;if(flash>0)flash--;
    ghosts=ghosts.filter(g=>{g.x+=g.vx;return --g.life>0});
    const listo=match.f[0].meter>=100;if(listo!==mostroListo){mostroListo=listo;$('botonMostro')?.classList.toggle('listo',listo);}
    const mode=key('mostro')||(held('ataque')&&held('giro')&&(key('ataque')||key('giro')));
    match.step({move:Number(held('der')||key('der'))-Number(held('izq')||key('izq')),tap:key('der')||key('izq'),
      jump:key('salto')||key('arriba'),up:held('arriba')||key('arriba'),down:held('abajo')||key('abajo'),guard:held('guardia'),mode,
      do:mode&&match.f[0].meter>=100?null:key('giro')?'special':key('ataque')?'normal':null});

    for(const event of match.events.splice(0)){
      sfx(event);
      if(event==='mostro'){
        const quien=match.f.findIndex(f=>f.move?.seq===19&&f.move.t<=1);
        if(quien>=0){superFx={quien,t:0,dur:30};flash=3;flashColor='#ffffff';sfx('mostroCarga');}
      }
      if(event==='final'){finishFight();return;}
    }
    for(const f of match.f){const m=f.move;
      if(m&&m.seq===19&&m.t===m.wind+m.active)ghosts.push({id:f.id,dir:f.dir,x:f.x+35*f.dir,y:f.y+11,vx:5.2*f.dir,life:16,max:16});}
    for(const hit of match.contacts){
      fx.push({x:hit.x,y:stages[stage].floor-hit.y,life:10,color:hit.block?'#aeeaff':'#fff0a0'});
      if(hit.mostro&&!hit.block){
        hitStop=10;shake=14;flash=9;flashColor=palettes[match.f[hit.quien].id];sfx('mostroImpacto');
        fx.push({x:hit.x,y:stages[stage].floor-hit.y,life:18,max:18,anillo:true,color:palettes[match.f[hit.quien].id]});
      }
    }
    fx=fx.filter(f=>--f.life>0);
  }
  function frame(now) {
    if(closed)return;
    acc+=Math.min(90,now-(previous||now));previous=now;
    const interval=1000/(screen==='battle'?battleHz:60);
    while(acc>=interval){acc-=interval;step();}
    if(screen==='continue'){
      const left=Math.max(0,Math.ceil((continueUntil-now)/1000));
      if(counter.textContent!==String(left)){
        counter.textContent=String(left);counter.setAttribute('data-valor',String(left));
      }
      if(now>=continueUntil+600)endDefeat();
    }
    if(screen==='gameover'&&now>=gameOverUntil)reset();
    if(screen!=='victory'&&screen!=='continue'&&screen!=='gameover')draw();
    raf=requestAnimationFrame(frame);
  }
  const root=$('arcade'),visor=$('visor');
  function ajustarVista(){
    const {width,height}=visor.getBoundingClientRect();
    if(width&&height)canvas.width=Math.max(320,Math.round(180*width/height));
  }
  const resize=new ResizeObserver(ajustarVista);
  resize.observe(visor);
  function fullState(){return Boolean(document.fullscreenElement)||root.classList.contains('ampliado');}
  function syncFull(){
    const on=fullState();
    root.classList.toggle('inmersivo',on);
    $('pantalla').setAttribute('aria-pressed',String(on));
    $('pantalla').textContent=on?'Reducir':'Pantalla completa';
    ajustarVista();
  }
  async function toggleFull(){
    if(document.fullscreenElement)await document.exitFullscreen();
    else if(root.classList.contains('ampliado'))root.classList.remove('ampliado');
    else {
      try{await root.requestFullscreen();}
      catch{root.classList.add('ampliado');}
    }
    syncFull();
  }
  $('pantalla').addEventListener('click',toggleFull,{signal});
  $('reducir').addEventListener('click',toggleFull,{signal});
  $('pausa-ampliada').addEventListener('click',()=>paused?resume():pause(),{signal});
  addEventListener('keydown',e=>{
    if(e.code==='KeyF'&&!e.repeat){e.preventDefault();toggleFull();}
  },{signal});
  document.addEventListener('fullscreenchange',syncFull,{signal});
  ajustarVista();
  $('sonido').addEventListener('click',()=>{
    sound=!sound;$('sonido').setAttribute('aria-pressed',String(sound));
    if(!sound)audio?.suspend().catch(()=>{});else unlock();
    syncTrack();
  },{signal});
  function touch(flag){$('mandos').hidden=!flag;$('tactil').setAttribute('aria-pressed',String(flag));}
  $('tactil').addEventListener('click',()=>touch($('mandos').hidden),{signal});
  $('pausa').addEventListener('click',()=>paused?resume():pause(),{signal});
  $('salir').addEventListener('click',exit,{signal});
  addEventListener('pointerdown',unlock,{signal});addEventListener('keydown',unlock,{signal});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();},{signal});
  addEventListener('pagehide',e=>{if(!e.persisted)destroy();},{signal});
  touch(matchMedia('(pointer: coarse)').matches);
  Promise.all([...roster,...stages,{id:'titulo'},{id:'victoria'},{id:'gameover'},{id:'logo-pixel'},...roster.map(f=>({id:'portrait-'+f.id}))].map(item=>load(item.id))).then(()=>{
    if(closed)return;
    nexo.listen({pausar:pause,reanudar:resume,desmontar:destroy});
    window.Mostroscopy=Object.freeze({estado:()=>({pantalla:screen,detenido:closed,
      ...(match?{personaje:roster[player].id,escenario:stages[stage].id,round:match.round,fase:match.phase,segundos:Math.ceil(match.time/battleHz),
        marcador:[...match.wins],salud:match.f.map(f=>f.hp)}:{})}),pausar:pause,desmontar:destroy});
    if(!input)throw new Error('controles');
    show('title');raf=requestAnimationFrame(frame);nexo.send('listo');
  }).catch(error=>{menu.textContent='Error al cargar el juego ('+error.message+').';console.error(error);});
})();






