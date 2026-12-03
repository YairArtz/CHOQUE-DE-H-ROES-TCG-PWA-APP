/* v507 · ui8 (fuente de píxel + sintetizador 8-bit) va dentro de juego.js: si ui8.js no estaba en el servidor, el juego no arrancaba. */
/* NEXOTLAN · Mostroscopy: fuente de píxel 5×7 y sintetizador 8-bit (pulso, triángulo y ruido) hechos con código. */
(() => {
  'use strict';
  // ── Fuente 5×7 ── cada glifo: 7 filas de 5 bits ('#' = píxel)
  const G={
    A:['.###.','#...#','#...#','#####','#...#','#...#','#...#'],B:['####.','#...#','#...#','####.','#...#','#...#','####.'],
    C:['.###.','#...#','#....','#....','#....','#...#','.###.'],D:['####.','#...#','#...#','#...#','#...#','#...#','####.'],
    E:['#####','#....','#....','####.','#....','#....','#####'],F:['#####','#....','#....','####.','#....','#....','#....'],
    G:['.###.','#...#','#....','#.###','#...#','#...#','.####'],H:['#...#','#...#','#...#','#####','#...#','#...#','#...#'],
    I:['.###.','..#..','..#..','..#..','..#..','..#..','.###.'],J:['..###','...#.','...#.','...#.','#..#.','#..#.','.##..'],
    K:['#...#','#..#.','#.#..','##...','#.#..','#..#.','#...#'],L:['#....','#....','#....','#....','#....','#....','#####'],
    M:['#...#','##.##','#.#.#','#.#.#','#...#','#...#','#...#'],N:['#...#','##..#','#.#.#','#..##','#...#','#...#','#...#'],
    O:['.###.','#...#','#...#','#...#','#...#','#...#','.###.'],P:['####.','#...#','#...#','####.','#....','#....','#....'],
    Q:['.###.','#...#','#...#','#...#','#.#.#','#..#.','.##.#'],R:['####.','#...#','#...#','####.','#.#..','#..#.','#...#'],
    S:['.####','#....','#....','.###.','....#','....#','####.'],T:['#####','..#..','..#..','..#..','..#..','..#..','..#..'],
    U:['#...#','#...#','#...#','#...#','#...#','#...#','.###.'],V:['#...#','#...#','#...#','#...#','#...#','.#.#.','..#..'],
    W:['#...#','#...#','#...#','#.#.#','#.#.#','#.#.#','.#.#.'],X:['#...#','#...#','.#.#.','..#..','.#.#.','#...#','#...#'],
    Y:['#...#','#...#','.#.#.','..#..','..#..','..#..','..#..'],Z:['#####','....#','...#.','..#..','.#...','#....','#####'],
    'Ñ':['.##.#','#..#.','##..#','#.#.#','#..##','#...#','#...#'],
    0:['.###.','#...#','#..##','#.#.#','##..#','#...#','.###.'],1:['..#..','.##..','..#..','..#..','..#..','..#..','.###.'],
    2:['.###.','#...#','....#','...#.','..#..','.#...','#####'],3:['####.','....#','....#','.###.','....#','....#','####.'],
    4:['...#.','..##.','.#.#.','#..#.','#####','...#.','...#.'],5:['#####','#....','####.','....#','....#','#...#','.###.'],
    6:['.###.','#....','#....','####.','#...#','#...#','.###.'],7:['#####','....#','...#.','..#..','.#...','.#...','.#...'],
    8:['.###.','#...#','#...#','.###.','#...#','#...#','.###.'],9:['.###.','#...#','#...#','.####','....#','....#','.###.'],
    ' ':['.....','.....','.....','.....','.....','.....','.....'],'.':['.....','.....','.....','.....','.....','.##..','.##..'],
    ',':['.....','.....','.....','.....','.##..','..#..','.#...'],':':['.....','.##..','.##..','.....','.##..','.##..','.....'],
    '!':['..#..','..#..','..#..','..#..','..#..','.....','..#..'],'¡':['..#..','.....','..#..','..#..','..#..','..#..','..#..'],
    '?':['.###.','#...#','....#','...#.','..#..','.....','..#..'],'¿':['..#..','.....','..#..','.#...','#....','#...#','.###.'],
    '-':['.....','.....','.....','.###.','.....','.....','.....'],'·':['.....','.....','.....','..#..','.....','.....','.....'],
    '/':['....#','...#.','...#.','..#..','.#...','.#...','#....'],'+':['.....','..#..','..#..','#####','..#..','..#..','.....'],
    "'":['..#..','..#..','.#...','.....','.....','.....','.....'],'(':['...#.','..#..','.#...','.#...','.#...','..#..','...#.'],
    ')':['.#...','..#..','...#.','...#.','...#.','..#..','.#...'],'%':['##..#','##.#.','...#.','..#..','.#...','.#.##','#..##'],
    '◆':['.....','..#..','.###.','#####','.###.','..#..','.....'],'◇':['.....','..#..','.#.#.','#...#','.#.#.','..#..','.....'],
    '<':['...#.','..#..','.#...','#....','.#...','..#..','...#.'],'>':['.#...','..#..','...#.','....#','...#.','..#..','.#...'],
    '▲':['.....','..#..','.###.','#####','.....','.....','.....'],'▼':['.....','.....','#####','.###.','..#..','.....','.....'],
    '×':['.....','#...#','.#.#.','..#..','.#.#.','#...#','.....'],'=':['.....','.....','#####','.....','#####','.....','.....']
  };
  const ACENTO={'Á':'A','É':'E','Í':'I','Ó':'O','Ú':'U','Ü':'U'};
  const cache=new Map();
  function glifo(ch,color,k){
    const key=ch+color+k;let c=cache.get(key);if(c)return c;
    let base=ch,acento=false;if(ACENTO[ch]){base=ACENTO[ch];acento=true}
    const g=G[base]||G['?'];c=document.createElement('canvas');c.width=5*k;c.height=9*k;
    const x=c.getContext('2d');x.fillStyle=color;
    for(let r=0;r<7;r++)for(let q=0;q<5;q++)if(g[r][q]==='#')x.fillRect(q*k,(r+2)*k,k,k);
    if(acento){x.fillRect(2*k,0,k,k);x.fillRect(3*k,0,k,k)}
    cache.set(key,c);return c;
  }
  const ancho=(t,k=1)=>String(t).length*6*k-k;
  // texto(ctx, t, x, y(base inferior), color, alineación, escala, sombra)
  function texto(ctx,t,x,y,color='#fff0c4',align='left',k=1,sombra='#120918'){
    t=String(t).toUpperCase();const w=ancho(t,k);let x0=Math.round(align==='center'?x-w/2:align==='right'?x-w:x);const y0=Math.round(y-9*k);
    for(const ch of t){
      if(sombra)ctx.drawImage(glifo(ch,sombra,k),x0+k,y0+k);
      ctx.drawImage(glifo(ch,color,k),x0,y0);x0+=6*k;
    }
    return w;
  }

  // ── Sintetizador 8-bit ──
  let ac=null,salida=null,ruidoBuf=null,ruidoCorto=null;
  function preparar(audio,mix){
    if(ac===audio)return;ac=audio;salida=mix;
    const n=ac.sampleRate;ruidoBuf=ac.createBuffer(1,n,n);const d=ruidoBuf.getChannelData(0);
    // ruido estilo NES: valor sostenido unos cuantos samples (más "granuloso")
    let v=0;for(let i=0;i<n;i++){if(i%3===0)v=Math.random()*2-1;d[i]=v}
    ruidoCorto=ac.createBuffer(1,n,n);const e=ruidoCorto.getChannelData(0);let r=1;
    for(let i=0;i<n;i++){if(i%24===0){const b=((r>>0)^(r>>6))&1;r=(r>>1)|(b<<14)}e[i]=(r&1)?.8:-.8}      // ruido periódico metálico
  }
  const listo=()=>ac&&ac.state==='running'&&salida;
  // pulso: pasos [[hz, duración]] encadenados, onda square/triangle, con barrido opcional hasta 'fin'
  function nota(hz,dur,vol=.1,onda='square',t0=0,fin=null){
    if(!listo())return;const t=ac.currentTime+t0,o=ac.createOscillator(),g=ac.createGain();
    o.type=onda;o.frequency.setValueAtTime(hz,t);if(fin)o.frequency.exponentialRampToValueAtTime(fin,t+dur);
    g.gain.setValueAtTime(vol,t);g.gain.setValueAtTime(vol,t+dur*.7);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
    o.connect(g).connect(salida);o.start(t);o.stop(t+dur+.02);
  }
  function ruido(dur,vol=.2,t0=0,corte=8000,metal=false){
    if(!listo())return;const t=ac.currentTime+t0,s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();
    s.buffer=metal?ruidoCorto:ruidoBuf;f.type='lowpass';f.frequency.value=corte;
    g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
    s.connect(f).connect(g).connect(salida);s.start(t,Math.random()*.5);s.stop(t+dur+.02);
  }
  const arpegio=(notas,paso,vol=.09,onda='square',t0=0)=>notas.forEach((h,i)=>nota(h,paso*1.1,vol,onda,t0+i*paso));
  const SON={
    golpe:()=>{ruido(.07,.22,0,5200);nota(220,.06,.08,'square',0,90)},                       // básico conecta
    impactoEsp:()=>{ruido(.16,.3,0,3800);nota(180,.14,.11,'square',0,55);nota(90,.12,.1,'triangle',.02,40)},
    bloqueo:()=>{ruido(.05,.16,0,9000,true);nota(1320,.04,.06,'square');nota(990,.05,.05,'square',.03)},
    bloqueoEsp:()=>{ruido(.09,.2,0,7000,true);nota(880,.06,.07,'square');nota(660,.08,.06,'square',.04)},
    rotura:()=>{ruido(.35,.32,0,6000,true);arpegio([988,740,523,392,262,196],.045,.1);nota(70,.3,.12,'triangle',.05,35)},
    aire:()=>{ruido(.05,.06,0,2600)},
    salto:()=>nota(180,.12,.07,'square',0,420),
    especial:()=>{nota(260,.05,.08);nota(392,.05,.08,'square',.05);nota(523,.1,.07,'square',.1,780)},
    mostro:()=>{arpegio([131,165,196,262,330,392,523,659,784,1047],.032,.09);ruido(.4,.08,.05,2000)},   // activación: carga ascendente
    cartel:()=>{arpegio([523,659,784],.06,.08,'square',.32);nota(1047,.22,.09,'square',.5);nota(262,.42,.07,'triangle',.32)}, // fanfarria del cartel
    mostroImpacto:()=>{ruido(.6,.38,0,4200);nota(110,.5,.14,'square',0,30);nota(55,.55,.12,'triangle',.03,28);arpegio([784,523,392,262],.05,.06,'square',.12)},
    pelea:()=>{nota(392,.1,.09);nota(523,.1,.09,'square',.1);nota(784,.22,.1,'square',.2)},
    ko:()=>{ruido(.3,.25,0,3000);arpegio([523,392,330,262,196,131],.07,.1,'square',.05)},
    empate:()=>arpegio([392,392,330],.1,.08,'triangle'),
    final:()=>arpegio([523,659,784,1047,784,1047],.08,.09),
    elegir:()=>nota(660,.04,.07,'square',0,880),
    volver:()=>nota(520,.05,.07,'square',0,330),
    victoria:()=>{arpegio([523,523,523,659,784,659,784,1047],.09,.09);arpegio([262,330,392,523],.18,.06,'triangle')},
    derrota:()=>arpegio([392,370,349,330,311,294,262],.11,.08,'triangle'),
    cuenta:()=>nota(880,.05,.06)
  };
  window.MostroUI={texto,ancho,preparar,son:k=>{try{SON[k]?.()}catch(_){}}};
})();

(() => {
  'use strict';
  const {roster,stages,Match,clamp,poseFrame,battleHz,VIDA_MAX,ROUND_SEG}=window.MostroCombate;
  const input=window.MostroEntrada,nexo=window.MostroNexo;let UI=window.MostroUI;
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
  let superFx=null,hitStop=0,shake=0,flash=0,flashColor='#fff',ghosts=[],mostroListo=false,avisos=[],items=[],cuentaAnt=-1;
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
        audio=new Audio();mix=audio.createGain();mix.gain.value=.40;mix.connect(audio.destination);UI?.preparar(audio,mix);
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
  // NEXOTLAN · todos los sonidos son 8-bit generados con código (ui8.js)
  const SFX_ALIAS={impacto:'golpe',mostroCarga:'cartel'};
  function sfx(event){if(!UI||!sound||paused||!audio||audio.state!=='running'||!event)return;UI.son(SFX_ALIAS[event]||event);}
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
  // NEXOTLAN · Menús dibujados en el canvas con fuente de píxel (antes eran HTML y rompían el estilo 8-bit).
  // items: {label, fn}; el dibujo guarda su rectángulo en item.r para tocar/hacer clic.
  function select(index){if(!items.length)return;const n=(index+items.length)%items.length;if(n!==choice&&screen!=='title')sfx('elegir');choice=n;}
  function activar(i){const it=items[i];if(!it)return;unlock();if(screen!=='title')sfx('elegir');it.fn();}
  function arteFin(id){const im=$('arteFin');if(!im)return;if(id){im.src=assets[id].src;im.hidden=false;}else{im.hidden=true;im.removeAttribute('src');}}
  function show(next) {
    arteFin(next==='victory'?'victoria':next==='gameover'?'gameover':null);
    screen=next;syncTrack();items=[];choice=0;menu.className='';menu.replaceChildren();
    root.classList.toggle('en-menu',next!=='battle');
    $('pausa').disabled=next!=='battle'&&next!=='pause';
    if(next==='battle'){canvas.focus({preventScroll:true});return;}
    if(next==='title')items=[{label:'',fn:()=>show('fighter')}];
    else if(next==='fighter'){
      items=roster.map((r,i)=>({label:r.name,pj:i,fn:()=>{player=i;show('stage');}}));
      items.push({label:'VOLVER',fn:()=>{sfx('volver');show('title');}});choice=player;
    }else if(next==='stage'){
      items=stages.map((e,i)=>({label:e.name,esc:i,fn:()=>{stage=i;start();}}));
      items.push({label:'VOLVER',fn:()=>{sfx('volver');show('fighter');}});choice=stage;
    }else if(next==='pause'){
      items=[{label:'CONTINUAR',fn:resume},{label:'ABANDONAR',fn:()=>{report('salida');reset();}}];
    }else if(next==='gameover'){input.limpia();gameOverUntil=previous+4000;sfx('derrota');}
    else if(next==='victory'){
      input.limpia();sfx('victoria');
      items=[{label:'REINICIAR',fn:()=>{stage=tour.firstStage;start();}},{label:'SALIR',fn:exit}];
    }else if(next==='continue'){
      input.limpia();continueUntil=previous+10000;cuentaAnt=-1;
      items=[{label:'SÍ, CONTINUAR',fn:()=>{if(screen!=='continue'||previous>=continueUntil)return;tour.ticks+=match.ticks;nextFight();}},{label:'TERMINAR',fn:endDefeat}];
    }else if(next==='result'){
      items=[{label:'NUEVO CIRCUITO',fn:()=>{stage=tour.firstStage;start();}},{label:'SELECCIÓN',fn:()=>{reset();show('fighter');}},{label:'SALIR',fn:exit}];
    }
  }
  function volverMenu(){
    if(screen==='title'){if(nexo.hosted){sfx('volver');exit();}return;}
    if(screen==='stage'){sfx('volver');show('fighter');}
    else if(screen==='fighter'){sfx('volver');show('title');}
    else if(screen==='pause')resume();
    else if(screen==='result'){sfx('volver');reset();}
  }
  // ── dibujo de menús ──
  const marco=(x,y,w,h,borde,fondo='#1d1027')=>{ctx.fillStyle='#0a050f';ctx.fillRect(x-1,y-1,w+2,h+2);ctx.fillStyle=borde;ctx.fillRect(x,y,w,h);ctx.fillStyle=fondo;ctx.fillRect(x+1,y+1,w-2,h-2);};
  function boton(it,i,x,y,w,h=15){
    const sel=i===choice;it.r=[x,y,w,h];
    marco(x,y,w,h,sel?'#ffdd64':'#aa61a3',sel?'#4b2342':'#291638');
    UI.texto(ctx,it.label,x+w/2,y+h-3,sel?'#ffe37d':'#fce8cc','center',1);
    if(sel&&marker%30<20){UI.texto(ctx,'>',x-8,y+h-3,'#ffdd64','left',1);UI.texto(ctx,'<',x+w+3,y+h-3,'#ffdd64','left',1);}
  }
  function filaBotones(lista,y,w0){
    const n=lista.length,gap=8,w=Math.min(w0||110,Math.floor((canvas.width-24-gap*(n-1))/n)),total=n*w+gap*(n-1);let x=Math.round((canvas.width-total)/2);
    lista.forEach(it=>{boton(it,items.indexOf(it),x,y,w);x+=w+gap;});
  }
  function fondoMenu(w,alfa=.22){
    ctx.fillStyle='#120819';ctx.fillRect(0,0,w,180);
    const fb=assets.castillo;if(fb){ctx.save();ctx.globalAlpha=alfa;const k=Math.max(w/fb.width,180/fb.height);
      ctx.drawImage(fb,(w-fb.width*k)/2,(180-fb.height*k)/2,fb.width*k,fb.height*k);ctx.restore();}
    ctx.fillStyle='#0000002a';for(let y=0;y<180;y+=2)ctx.fillRect(0,y,w,1);      // líneas de TV
  }
  function arteCompleto(img,w){
    ctx.fillStyle='#0c0611';ctx.fillRect(0,0,w,180);if(!img)return;
    const k=Math.min(w/img.width,180/img.height);ctx.drawImage(img,Math.round((w-img.width*k)/2),Math.round((180-img.height*k)/2),Math.round(img.width*k),Math.round(img.height*k));
  }
  function partir(t,max){const pal=t.toUpperCase().split(' '),l=[''];for(const p of pal){const c=l[l.length-1]?l[l.length-1]+' '+p:p;if(UI.ancho(c)>max&&l[l.length-1])l.push(p);else l[l.length-1]=c;}return l;}
  function dibujarMenu(w){
    if(screen==='title'){arteCompleto(assets.titulo,w);items[0].r=[0,0,w,180];return;}
    if(screen==='fighter'||screen==='stage'){
      fondoMenu(w);
      UI.texto(ctx,screen==='fighter'?'ELIGE PERSONAJE':'ELIGE ESCENARIO',w/2,27,'#ffdf70','center',2,'#6c245d');
      const lista=items.filter(it=>it.pj!==undefined||it.esc!==undefined),n=lista.length,gap=6;
      const cw=Math.min(screen==='fighter'?84:120,Math.floor((w-20-gap*(n-1))/n)),iw0=cw-6,ih0=Math.round(iw0/(screen==='fighter'?1.48:1.9)),ch=ih0+32,tot=n*cw+gap*(n-1);let x=Math.round((w-tot)/2);const y=40;
      lista.forEach((it,i)=>{
        const sel=items.indexOf(it)===choice,bob=sel?(marker%40<20?-1:0):0;it.r=[x,y,cw,ch];
        marco(x,y+bob,cw,ch,sel?'#ffdd64':'#794664',sel?'#3a1838':'#1d1027');
        const img=screen==='fighter'?assets['portrait-'+roster[it.pj].id]:assets[stages[it.esc].id];
        if(img){const iw=iw0,ih=ih0;ctx.save();ctx.beginPath();ctx.rect(x+3,y+3+bob,iw,ih);ctx.clip();
          const k=Math.max(iw/img.width,ih/img.height);ctx.drawImage(img,x+3+(iw-img.width*k)/2,y+3+bob+(ih-img.height*k)/2,img.width*k,img.height*k);ctx.restore();
          if(!sel){ctx.fillStyle='#12081955';ctx.fillRect(x+3,y+3+bob,iw,ih);}
          const ls=partir(it.label,cw-6);ls.forEach((l,j)=>UI.texto(ctx,l,x+cw/2,y+ih+(ls.length>1?14:19)+bob+j*9,sel?'#ffe37d':'#e8b8de','center',1));}
        x+=cw+gap;
      });
      const v=items[items.length-1];boton(v,items.length-1,Math.round(w/2-40),y+ch+10,80);
      if(screen==='fighter'){const r=roster[choice<4?choice:player];UI.texto(ctx,'VELOCIDAD '+'◆'.repeat(Math.round(r.speed*2))+'   PODER '+'◆'.repeat(Math.round(r.power*4)),w/2,y+ch+42,'#9fd8ff','center',1);}
      return;
    }
    if(screen==='pause'){
      ctx.fillStyle='#0c0612d8';ctx.fillRect(0,0,w,180);
      UI.texto(ctx,'PAUSA',w/2,30,'#ffdf70','center',2,'#6c245d');
      ['SALTO: ARRIBA, TAMBIÉN EN DIAGONAL · GUARDIA C / A','GOLPE Z (X EN MANDO) · ESPECIAL X (B EN MANDO)','ARRIBA+ESPECIAL ASCENDENTE · ABAJO+ESPECIAL BARRIDO',
       'GUARDIA: AGUANTA TODO HASTA QUE SU BARRA SE ROMPE','SI SE ROMPE QUEDAS MAREADO · SUÉLTALA PARA RECARGAR',
       'MOSTRO: BARRA MORADA LLENA Y DE CERCA · V / Y / RB'].forEach((l,i)=>UI.texto(ctx,l,w/2,48+i*12,i>=3&&i<=4?'#9fd8ff':'#e8b8de','center',1));
      filaBotones(items,128,96);return;
    }
    if(screen==='gameover'){ctx.clearRect(0,0,w,180);return;}
    if(screen==='victory'){
      ctx.clearRect(0,0,w,180);
      ctx.fillStyle='#0c0612d8';ctx.fillRect(0,156,w,24);
      UI.texto(ctx,(tour.score+match.score).toLocaleString('es-MX')+' PTS',10,173,'#ffe37d','left',1);
      filaBotones(items,161,80);return;
    }
    if(screen==='continue'){
      fondoMenu(w,.12);
      if(assets['logo-pixel'])ctx.drawImage(assets['logo-pixel'],Math.round(w/2-31),3,62,24);
      UI.texto(ctx,'¿QUIERES CONTINUAR?',w/2,44,'#ffdf70','center',2,'#6c245d');
      const img=assets['portrait-'+roster[player].id],left=Math.max(0,Math.ceil((continueUntil-previous)/1000));
      if(img){const ih=76,iw=Math.round(img.width*ih/img.height),x0=Math.round(w/2-iw-14);marco(x0-2,52,iw+4,ih+4,'#794664');ctx.drawImage(img,x0,54,iw,ih);}
      UI.texto(ctx,String(Math.min(10,left)),w/2+40,124,left<=3&&marker%20<10?'#ff5c92':'#fff0c4','center',7,'#6c245d');
      filaBotones(items,150,120);return;
    }
    if(screen==='result'){
      ctx.fillStyle='#0c0612d8';ctx.fillRect(0,0,w,180);const won=match.wins[0]===2;
      UI.texto(ctx,won?'¡CIRCUITO COMPLETADO!':'DERROTA',w/2,52,won?'#ffdf70':'#ff5c92','center',2,'#6c245d');
      if(won)UI.texto(ctx,'BONO DE 100 MONEDAS',w/2,72,'#9fd8ff','center',1);
      UI.texto(ctx,match.wins.join(' - ')+' · '+(tour.score+match.score).toLocaleString('es-MX')+' PUNTOS',w/2,88,'#e8b8de','center',1);
      filaBotones(items,118,96);
    }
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
  function text(t,x,y,color='#fff0c4',align='center',size=9){UI.texto(ctx,t,x,y,color,align,size>=15?2:1);}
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
  function draw(){
    ctx.imageSmoothingEnabled=false;
    if(match&&(screen==='battle'||screen==='pause'||screen==='result'))dibujarCombate();
    if(screen!=='battle'&&screen!=='loading')dibujarMenu(canvas.width);
  }
  function dibujarCombate() {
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
    for(const f of match.f){if(f.mareo>0){const x=Math.round(f.x-cam),y=floor-f.y-66;
      for(let i=0;i<3;i++){const a=marker*.18+i*2.09;ctx.fillStyle=i%2?'#fff27a':'#ffdd64';const sx=Math.round(x+Math.cos(a)*11),sy=Math.round(y+Math.sin(a)*3);
        ctx.fillRect(sx-1,sy,3,1);ctx.fillRect(sx,sy-1,1,3);}}}
    for(const a of avisos){const x=Math.round(a.x-cam),k=a.life/a.max;UI.texto(ctx,a.txt,x,Math.round(a.y-(1-k)*14),a.color,'center',1);}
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
    ctx.fillStyle='#160a22dc';ctx.fillRect(4,4,width-8,37);
    text(roster[p.id].name.toUpperCase(),9,13,'#ffe5b0','left');
    text(roster[c.id].name.toUpperCase()+' · CPU',width-9,13,'#ffe5b0','right');
    bar(9,17,119,p.hp*100/VIDA_MAX,'#ecbe47');bar(width-128,17,119,c.hp*100/VIDA_MAX,'#ef5579',true);
    // NEXOTLAN · barra de guardia (fina, bajo la vida)
    [[p,9,false],[c,width-128,true]].forEach(([f,x,rev])=>{const ww=Math.round(119*f.guardia/100),col=f.guardiaBloq?(marker%16<8?'#ff5c92':'#7a2140'):f.guardia<35?'#ffb347':'#7fd8ff';
      ctx.fillStyle='#211027';ctx.fillRect(x-1,24,121,4);ctx.fillStyle=col;ctx.fillRect(rev?x+119-ww:x,25,ww,2);});
    bar(9,31,66,p.meter,p.meter===100?'#fb7fe8':'#8e72ef');
    bar(width-75,31,66,c.meter,c.meter===100?'#fb7fe8':'#8e72ef',true);
    text('◆'.repeat(match.wins[0])+'◇'.repeat(2-match.wins[0]),89,38,'#f8da6c','left');
    text('◆'.repeat(match.wins[1])+'◇'.repeat(2-match.wins[1]),width-88,38,'#f8da6c','right');
    text(String(Math.ceil(match.time/battleHz)).padStart(2,'0'),center,27,'#fff0ce','center',18);
    if(p.meter===100||p.move?.seq===19)text(p.move?.seq===19?'¡MOSTRO!':'MOSTRO LISTO · V / Y / RB',10,52,'#ff89e7','left');
    if(match.phase==='ready'||match.phase==='roundEnd'||(match.phase==='fight'&&match.time>ROUND_SEG*battleHz-18)){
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
      else volverMenu();
      return;
    }
    if(screen!=='battle'){
      // NEXOTLAN · B del mando (o Retroceso) vuelve al menú anterior
      if(key('cancelar')){volverMenu();return;}
      if(screen==='gameover')return;
      if(key('izq')||key('arriba'))select(choice-1);
      if(key('der')||key('abajo'))select(choice+1);
      if(key('confirmar')||key('ataque')||(screen==='title'&&(key('salto')||key('mostro')||key('giro'))))activar(choice);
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
      if(hit.rotura){const g=match.f[1-hit.quien];shake=Math.max(shake,8);flash=4;flashColor='#9fd8ff';
        avisos.push({txt:'¡GUARDIA ROTA!',x:g.x,y:stages[stage].floor-g.y-70,life:45,max:45,color:'#9fd8ff'});
        fx.push({x:hit.x,y:stages[stage].floor-hit.y,life:14,max:14,anillo:true,color:'#9fd8ff'});}
      if(hit.mostro&&!hit.block){
        hitStop=10;shake=14;flash=9;flashColor=palettes[match.f[hit.quien].id];sfx('mostroImpacto');
        fx.push({x:hit.x,y:stages[stage].floor-hit.y,life:18,max:18,anillo:true,color:palettes[match.f[hit.quien].id]});
      }
    }
    fx=fx.filter(f=>--f.life>0);avisos=avisos.filter(a=>--a.life>0);
  }
  function frame(now) {
    if(closed)return;
    acc+=Math.min(90,now-(previous||now));previous=now;
    const interval=1000/(screen==='battle'?battleHz:60);
    while(acc>=interval){acc-=interval;step();}
    if(screen==='continue'){
      const left=Math.max(0,Math.ceil((continueUntil-now)/1000));
      if(left!==cuentaAnt){cuentaAnt=left;if(left>0)sfx('cuenta');}
      if(now>=continueUntil+600)endDefeat();
    }
    if(screen==='gameover'&&now>=gameOverUntil)reset();
    draw();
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
    $('pantalla').setAttribute('aria-label',on?'Reducir':'Pantalla completa');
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
  addEventListener('pointerdown',unlock,{signal});
  canvas.addEventListener('pointerdown',e=>{
    if(screen==='battle'||screen==='loading'||screen==='gameover')return;
    const r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*canvas.width,y=(e.clientY-r.top)/r.height*180;
    const i=items.findIndex(it=>it.r&&x>=it.r[0]&&x<=it.r[0]+it.r[2]&&y>=it.r[1]&&y<=it.r[1]+it.r[3]);
    if(i>=0){choice=i;activar(i);}
  },{signal});addEventListener('keydown',unlock,{signal});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();},{signal});
  addEventListener('pagehide',e=>{if(!e.persisted)destroy();},{signal});
  touch(matchMedia('(pointer: coarse)').matches);
  // v506 · si la página llegó sin ui8.js (index.html viejo en caché), se carga aquí antes de mostrar los menús
  const cargaUI=UI?Promise.resolve():new Promise((ok,no)=>{const sc=document.createElement('script');sc.src='ui8.js?v=5';sc.onload=()=>{UI=window.MostroUI;UI?ok():no(new Error('ui8'))};sc.onerror=()=>no(new Error('ui8.js'));document.head.appendChild(sc);});
  Promise.all([cargaUI,...[...roster,...stages,{id:'titulo'},{id:'victoria'},{id:'gameover'},{id:'logo-pixel'},...roster.map(f=>({id:'portrait-'+f.id}))].map(item=>load(item.id))]).then(()=>{
    if(closed)return;
    nexo.listen({pausar:pause,reanudar:resume,desmontar:destroy});
    window.Mostroscopy=Object.freeze({estado:()=>({pantalla:screen,detenido:closed,
      ...(match?{personaje:roster[player].id,escenario:stages[stage].id,round:match.round,fase:match.phase,segundos:Math.ceil(match.time/battleHz),
        marcador:[...match.wins],salud:match.f.map(f=>f.hp)}:{})}),pausar:pause,desmontar:destroy});
    if(!input)throw new Error('controles');
    show('title');raf=requestAnimationFrame(frame);nexo.send('listo');
  }).catch(error=>{menu.className='visible';menu.textContent='Error al cargar el juego ('+error.message+').';console.error(error);try{nexo.send('error',{detalle:String(error.message||error)})}catch(_){}});
})();






