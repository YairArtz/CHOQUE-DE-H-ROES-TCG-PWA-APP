/* NEXOTLÁN 488 · Forja Dimensional · Temple perfecto y Fundición de cartas.
   TEMPLE PERFECTO: 3 piezas × 5 golpes. Golpea cuando la aguja cruce el punto de temple (dorado; el centro blanco
   es PERFECTO). Cada pieza la aguja va más rápido y la zona se estrecha. Perfecto 3 · Bien 1 · Fallo 0 (máx. 45).
   FUNDICIÓN: 3 copias sobrantes de la misma rareza → 1 carta al azar de la rareza siguiente (la regla vive en
   actividades-r27.js: api.fundibles / api.fundir). Toda la escena se dibuja con código en un <canvas>. */
(function(root){'use strict';
const UI='490a',PIEZAS=3,GOLPES=5,MAXP=PIEZAS*GOLPES*3;
const PIEZA=[{n:'DAGA',L:215,h:17,tip:62},{n:'ESPADA',L:285,h:15,tip:74},{n:'MANDOBLE',L:318,h:20,tip:82}];
const RITMO=[{per:1.7,w:.115,pw:.032},{per:1.35,w:.095,pw:.027},{per:1.08,w:.08,pw:.022}];
const RZ=[null,{n:'COMÚN',c:'#c3cde2'},{n:'RARA',c:'#36d6ff'},{n:'JOYA',c:'#ffd166'}];
function premio(p){return p>=40?8:p>=30?6:p>=18?4:p>0?2:0;}
const lerp=(a,b,k)=>a+(b-a)*k,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const eIn=k=>k*k*k,eOut=k=>1-Math.pow(1-k,3),eIO=k=>k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;
// Color del metal según el calor (0 frío … 1 blanco amarillo)
const CAL=[[0,[70,62,66]],[.22,[122,26,12]],[.45,[214,62,20]],[.7,[255,148,42]],[.88,[255,214,120]],[1,[255,246,206]]];
function calor(k,a=1){k=cl(k);let i=1;while(i<CAL.length-1&&CAL[i][0]<k)i++;const [k0,c0]=CAL[i-1],[k1,c1]=CAL[i],t=(k-k0)/(k1-k0||1);return `rgba(${c0.map((v,j)=>Math.round(lerp(v,c1[j],t))).join(',')},${a})`;}
function rrect(g,x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath();}
function hash(n){n=Math.sin(n*127.1)*43758.5453;return n-Math.floor(n);}

// ── Sonido sintetizado (sin archivos): martillazo sobre yunque, vapor del temple, fuego y fundición ──
function audio(api){
  let ctx=null,out=null;
  const get=()=>{try{if(api.mudo&&api.mudo())return null;if(!ctx){ctx=new (root.AudioContext||root.webkitAudioContext)();out=ctx.createGain();out.gain.value=.55;out.connect(ctx.destination);}if(ctx.state==='suspended')ctx.resume();return ctx;}catch(_){return null}};
  const ruido=(c,seg)=>{const b=c.createBuffer(1,Math.max(1,c.sampleRate*seg|0),c.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;const s=c.createBufferSource();s.buffer=b;return s;};
  const env=(c,t,a,at,dec)=>{const g=c.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(a,t+at);g.gain.exponentialRampToValueAtTime(.0001,t+at+dec);return g;};
  function golpe(q){const c=get();if(!c)return;const t=c.currentTime+.005;
    const f0=q===2?1210:q===1?940:430;
    const parc=q===0?[[1,.32,.09],[1.93,.14,.06]]:[[1,.5,q===2?1.7:1.05],[2.76,.3,q===2?1.1:.7],[5.4,.17,.45],[8.93,.09,.28]];
    parc.forEach(([r,a,d])=>{const o=c.createOscillator();o.type='sine';o.frequency.value=f0*r*(1+(Math.random()-.5)*.006);const g=env(c,t,a,.003,d);o.connect(g).connect(out);o.start(t);o.stop(t+d+.1);});
    if(q===2){const o=c.createOscillator();o.type='triangle';o.frequency.value=f0*2;const g=env(c,t+.02,.08,.01,1.2);o.connect(g).connect(out);o.start(t);o.stop(t+1.4);}
    const n=ruido(c,.09),bp=c.createBiquadFilter();bp.type='bandpass';bp.frequency.value=q===0?800:3400;bp.Q.value=.9;n.connect(bp).connect(env(c,t,q===0?.55:.38,.002,.07)).connect(out);n.start(t);
    const th=c.createOscillator();th.frequency.setValueAtTime(160,t);th.frequency.exponentialRampToValueAtTime(48,t+.14);th.connect(env(c,t,.5,.002,.16)).connect(out);th.start(t);th.stop(t+.22);}
  function vapor(){const c=get();if(!c)return;const t=c.currentTime,n=ruido(c,1.6),hp=c.createBiquadFilter();hp.type='highpass';hp.frequency.setValueAtTime(5200,t);hp.frequency.linearRampToValueAtTime(2600,t+1.4);
    n.connect(hp).connect(env(c,t,.3,.03,1.45)).connect(out);n.start(t);}
  function fuego(){const c=get();if(!c)return;const t=c.currentTime,n=ruido(c,.9),lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.setValueAtTime(300,t);lp.frequency.linearRampToValueAtTime(1400,t+.35);lp.frequency.linearRampToValueAtTime(400,t+.85);
    n.connect(lp).connect(env(c,t,.45,.25,.6)).connect(out);n.start(t);}
  function chapoteo(){const c=get();if(!c)return;const t=c.currentTime,o=c.createOscillator();o.type='sine';o.frequency.setValueAtTime(420,t);o.frequency.exponentialRampToValueAtTime(90,t+.22);o.connect(env(c,t,.4,.005,.25)).connect(out);o.start(t);o.stop(t+.3);
    const n=ruido(c,.3),lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=900;n.connect(lp).connect(env(c,t,.25,.01,.25)).connect(out);n.start(t);}
  function vertido(){const c=get();if(!c)return;const t=c.currentTime,n=ruido(c,1.4),bp=c.createBiquadFilter();bp.type='bandpass';bp.frequency.value=520;bp.Q.value=.7;
    const g=c.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.4,t+.2);g.gain.setValueAtTime(.4,t+1.0);g.gain.exponentialRampToValueAtTime(.001,t+1.35);n.connect(bp).connect(g).connect(out);n.start(t);
    for(let i=0;i<7;i++){const o=c.createOscillator(),tt=t+.15+i*.15+Math.random()*.06;o.frequency.setValueAtTime(180+Math.random()*160,tt);o.frequency.exponentialRampToValueAtTime(70,tt+.1);o.connect(env(c,tt,.12,.005,.1)).connect(out);o.start(tt);o.stop(tt+.15);}}
  function brillo(rz){const c=get();if(!c)return;const t=c.currentTime,base=rz>=3?659.25:523.25;[1,1.26,1.5,2,2.52].forEach((r,i)=>{const o=c.createOscillator();o.type='sine';o.frequency.value=base*r;const tt=t+i*.075;o.connect(env(c,tt,.16,.01,1.1)).connect(out);o.start(tt);o.stop(tt+1.2);});}
  return {golpe,vapor,fuego,chapoteo,vertido,brillo,cerrar(){try{ctx&&ctx.close()}catch(_){}}};
}

// ── Lienzo con bucle de animación. Usa clientWidth/Height (en el celular el escenario está girado con CSS) ──
function lienzo(wrap,dibujar){
  // El lienzo nunca debe empujar el tamaño de su caja (si faltara el CSS, crecería en bucle con el ResizeObserver)
  const cv=document.createElement('canvas');cv.className='fj-cv';cv.style.cssText='position:absolute;inset:0;width:100%;height:100%;display:block';
  if(getComputedStyle(wrap).position==='static')wrap.style.position='relative';wrap.style.overflow='hidden';wrap.append(cv);const g=cv.getContext('2d');
  let W=1,H=1,dpr=1,raf=0,vivo=true,last=performance.now();const t0=last;
  const ajustar=()=>{const w=Math.max(1,Math.min(4096,wrap.clientWidth)),h=Math.max(1,Math.min(4096,wrap.clientHeight)),d=Math.min(2,root.devicePixelRatio||1);
    if(Math.abs(w-W)<1&&Math.abs(h-H)<1&&d===dpr)return;W=w;H=h;dpr=d;cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);};
  const ro=root.ResizeObserver?new ResizeObserver(ajustar):null;if(ro)ro.observe(wrap);ajustar();
  const paso=now=>{if(!vivo)return;if(!cv.isConnected){vivo=false;ro&&ro.disconnect();return;}const dt=Math.min(.05,(now-last)/1000);last=now;
    g.setTransform(dpr,0,0,dpr,0,0);const s=Math.min(W/1000,H/560),ox=(W-1000*s)/2,oy=(H-560*s)/2;
    try{dibujar(g,{W,H,s,ox,oy,dt,t:(now-t0)/1000,x0:-ox/s,x1:(W-ox)/s,y0:-oy/s,y1:(H-oy)/s})}catch(e){console.warn('Forja · lienzo',e);vivo=false;}
    raf=requestAnimationFrame(paso);};
  raf=requestAnimationFrame(paso);
  return {cv,parar(){vivo=false;cancelAnimationFrame(raf);ro&&ro.disconnect();}};
}

// ── Escena de la fragua: muro de piedra, horno, yunque, pieza al rojo, tenazas y martillo dimensional ──
const PIV={x:845,y:212},CONT={x:565,y:253},LH=Math.hypot(CONT.x-PIV.x,CONT.y-PIV.y),THC=Math.atan2(CONT.y-PIV.y,CONT.x-PIV.x),ALZA=.78;
function fragua(){
  const F={h:0,hAnt:[0,0,0,0],ham:null,chisp:[],brasas:[],vaho:[],textos:[],flash:0,onda:0,temblor:0,
    pieza:{x:0,prog:0,cal:1,temple:0,tipo:PIEZA[0]},movs:[]};
  for(let i=0;i<26;i++)F.brasas.push(brasa(true));
  function brasa(ini){return {x:150+Math.random()*70,y:ini?260+Math.random()*170:420,vx:(Math.random()-.5)*14,vy:-(22+Math.random()*40),r:.8+Math.random()*1.8,v:ini?Math.random()*3:0,max:2.2+Math.random()*2.6};}
  // Martillazo: sube→baja (0.11 s), rebote y vuelve a alzarse. q: 2 perfecto · 1 bien · 0 fallo (-1: sin juicio, solo decorativo)
  F.golpear=(q,alImpacto)=>{F.ham={f:'baja',k:0,h0:F.h,q,cb:alImpacto};};
  F.texto=(txt,col,y=228)=>F.textos.push({txt,col,y,v:0});
  F.mover=(de,a,seg,fin)=>F.movs.push({de,a,seg,k:0,fin});
  F.paso=dt=>{
    F.hAnt.unshift(F.h);F.hAnt.length=4;
    const H=F.ham;
    if(H){H.k+=dt;
      if(H.f==='baja'){const k=cl(H.k/.11);F.h=lerp(H.h0,1,eIn(k));if(k>=1){H.f='rebote';H.k=0;impacto(H.q);H.cb&&H.cb();}}
      else if(H.f==='rebote'){const k=cl(H.k/.1);F.h=lerp(1,.42,eOut(k));if(k>=1){H.f='sube';H.k=0;}}
      else{const k=cl(H.k/.32);F.h=lerp(.42,0,eIO(k));if(k>=1)F.ham=null;}}
    F.flash=Math.max(0,F.flash-dt*5.5);F.onda=Math.max(0,F.onda-dt*2.6);F.temblor=Math.max(0,F.temblor-dt*28);
    for(const p of F.chisp){p.v+=dt;p.vy+=900*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.y>318&&p.x>430&&p.x<705&&p.vy>0){p.y=318;p.vy*=-.32;p.vx*=.6;}else if(p.y>468&&p.vy>0){p.y=468;p.vy*=-.25;p.vx*=.5;}}
    F.chisp=F.chisp.filter(p=>p.v<p.max);
    for(const b of F.brasas){b.v+=dt;b.x+=b.vx*dt+Math.sin(b.v*3+b.r)*8*dt;b.y+=b.vy*dt;if(b.v>b.max)Object.assign(b,brasa(false));}
    for(const v of F.vaho){v.v+=dt;if(v.v<0)continue;v.y-=(48+v.r)*dt;v.x+=v.vx*dt+Math.sin(v.v*5+v.r)*14*dt;v.r+=16*dt;}F.vaho=F.vaho.filter(v=>v.v<v.max);
    for(const t of F.textos)t.v+=dt;F.textos=F.textos.filter(t=>t.v<1.1);
    for(const m of F.movs){m.k+=dt;const k=eIO(cl(m.k/m.seg));F.pieza.x=lerp(m.de,m.a,k);if(m.k>=m.seg){m.hecho=true;m.fin&&m.fin();}}F.movs=F.movs.filter(m=>!m.hecho);
  };
  function impacto(q){
    if(q<0&&q!==-1)return;const n=q===2?64:q===1?34:q===0?10:22;
    const cx=CONT.x+F.pieza.x+(Math.random()-.5)*18,cy=309;
    for(let i=0;i<n;i++){const a=-Math.PI/2+(Math.random()-.5)*(q===0?1.2:2.7),sp=(q===2?420:300)+Math.random()*(q===2?520:340);
      F.chisp.push({x:cx,y:cy,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,v:0,max:.35+Math.random()*(q===2?.9:.55),oro:q===2&&Math.random()<.5});}
    F.flash=q===0?.35:1;F.onda=q===0?0:1;F.temblor=q===2?9:q===1?5:2.5;
  }
  F.templar=()=>{for(let i=0;i<46;i++)F.vaho.push({x:CONT.x+F.pieza.x+(Math.random()-.5)*F.pieza.tipo.L*.9,y:304,vx:(Math.random()-.5)*34,r:5+Math.random()*8,v:-Math.random()*.7,max:1.1+Math.random()*.9});};
  F.dibujar=(g,v,opc={})=>{
    const t=v.t;const fl=.82+.1*Math.sin(t*7.3)+.08*Math.sin(t*13.1+1);
    // fondo a lo ancho del lienzo
    const bg=g.createLinearGradient(0,0,0,v.H);bg.addColorStop(0,'#1b0f0d');bg.addColorStop(.62,'#120a0a');bg.addColorStop(1,'#070405');g.fillStyle=bg;g.fillRect(0,0,v.W,v.H);
    g.save();const sh=F.temblor;g.translate(v.ox+(Math.random()-.5)*sh*v.s,v.oy+(Math.random()-.5)*sh*v.s);g.scale(v.s,v.s);
    // Muro de piedra
    g.save();g.globalAlpha=.55;
    for(let r=0;r<9;r++){const y=r*52-10,off=(r%2)*48;for(let c=Math.floor((v.x0-off)/96)-1;c<(v.x1-off)/96+1;c++){const x=c*96+off,hh=hash(r*31+c*7);
      rrect(g,x+3,y+3,90,46,6);g.fillStyle=`rgb(${38+hh*14|0},${26+hh*9|0},${26+hh*8|0})`;g.fill();g.strokeStyle='rgba(0,0,0,.45)';g.lineWidth=2;g.stroke();
      g.fillStyle='rgba(255,190,140,.05)';g.fillRect(x+6,y+5,84,3);}}
    g.restore();
    // Luz de la fragua sobre el muro
    g.save();g.globalCompositeOperation='lighter';let rg=g.createRadialGradient(180,370,10,180,370,520);rg.addColorStop(0,`rgba(255,120,40,${.34*fl})`);rg.addColorStop(.5,`rgba(200,60,20,${.12*fl})`);rg.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=rg;g.fillRect(v.x0,v.y0,v.x1-v.x0,v.y1-v.y0);g.restore();
    // Piso
    const pg=g.createLinearGradient(0,466,0,560);pg.addColorStop(0,'#2a1a16');pg.addColorStop(1,'#0b0607');g.fillStyle=pg;g.fillRect(v.x0,466,v.x1-v.x0,v.y1-466);
    g.fillStyle='rgba(255,170,100,.12)';g.fillRect(v.x0,466,v.x1-v.x0,2);
    for(let i=Math.floor(v.x0/120)-1;i<v.x1/120+1;i++){g.strokeStyle='rgba(0,0,0,.35)';g.lineWidth=2;g.beginPath();g.moveTo(i*120,468);g.lineTo(i*120-40,v.y1);g.stroke();}
    // Horno (izquierda)
    g.save();
    g.beginPath();g.moveTo(60,170);g.lineTo(300,170);g.lineTo(312,470);g.lineTo(48,470);g.closePath();const fg=g.createLinearGradient(48,0,312,0);fg.addColorStop(0,'#2b1e1d');fg.addColorStop(.5,'#3b2a27');fg.addColorStop(1,'#241817');g.fillStyle=fg;g.fill();
    for(let r=0;r<6;r++)for(let c=0;c<4;c++){const x=62+c*60+(r%2)*30-15,y=186+r*48;if(x<56||x>270)continue;rrect(g,x,y,56,42,5);g.fillStyle=`rgba(${70+hash(r*9+c)*30|0},${48+hash(r+c*5)*18|0},${44},.55)`;g.fill();}
    g.beginPath();g.moveTo(40,170);g.lineTo(320,170);g.lineTo(276,92);g.lineTo(84,92);g.closePath();g.fillStyle='#1f1514';g.fill();g.fillStyle='#d4ad60';g.fillRect(40,166,280,6);
    g.fillStyle='#160e0d';g.fillRect(138,-40,84,134);
    // boca encendida
    g.beginPath();g.moveTo(96,446);g.lineTo(96,352);g.quadraticCurveTo(178,268,262,352);g.lineTo(262,446);g.closePath();
    rg=g.createRadialGradient(178,420,6,178,400,150);rg.addColorStop(0,`rgba(255,250,215,${fl})`);rg.addColorStop(.25,'#ffc25a');rg.addColorStop(.55,'#ff6a1a');rg.addColorStop(.85,'#8a1d07');rg.addColorStop(1,'#3a0b04');g.fillStyle=rg;g.fill();
    g.save();g.clip();for(let i=0;i<7;i++){const x=104+i*24,h=44+Math.sin(t*6+i*1.7)*14+Math.sin(t*11+i)*7;const lg=g.createLinearGradient(0,446-h,0,446);lg.addColorStop(0,'rgba(255,240,180,0)');lg.addColorStop(1,'rgba(255,230,150,.55)');g.fillStyle=lg;g.beginPath();g.moveTo(x-16,446);g.quadraticCurveTo(x-4,446-h*.6,x+Math.sin(t*5+i)*6,446-h);g.quadraticCurveTo(x+6,446-h*.5,x+16,446);g.fill();}g.restore();
    for(let i=0;i<9;i++){const x=108+i*18,a=.6+.4*Math.sin(t*5.2+i*2.1);g.fillStyle=`rgba(255,${120+i*8},40,${a})`;g.beginPath();g.ellipse(x,444,11,6,0,0,Math.PI*2);g.fill();}
    g.lineWidth=8;g.strokeStyle='#4a3532';g.beginPath();g.moveTo(96,448);g.lineTo(96,352);g.quadraticCurveTo(178,268,262,352);g.lineTo(262,448);g.stroke();
    g.restore();
    // Brasas que suben
    g.save();g.globalCompositeOperation='lighter';for(const b of F.brasas){const a=cl(1-b.v/b.max)*.9;g.fillStyle=`rgba(255,${150+b.r*30|0},70,${a})`;g.beginPath();g.arc(b.x,b.y,b.r,0,Math.PI*2);g.fill();}g.restore();
    // Barril de agua (derecha)
    const bx=905;g.fillStyle='#3e2618';rrect(g,bx-48,388,96,82,10);g.fill();g.fillStyle='rgba(0,0,0,.25)';g.fillRect(bx-48,388,14,82);
    g.fillStyle='#2b2b31';g.fillRect(bx-50,402,100,6);g.fillRect(bx-50,450,100,6);
    g.fillStyle='#1d3c55';g.beginPath();g.ellipse(bx,390,44,9,0,0,Math.PI*2);g.fill();g.strokeStyle=`rgba(140,210,255,${.35+.15*Math.sin(t*2)})`;g.lineWidth=1.5;g.beginPath();g.ellipse(bx+Math.sin(t)*6,390,22,4,0,0,Math.PI*2);g.stroke();
    // Tocón de madera
    const tg=g.createLinearGradient(455,0,690,0);tg.addColorStop(0,'#3a2216');tg.addColorStop(.5,'#5a3624');tg.addColorStop(1,'#2f1b12');g.fillStyle=tg;rrect(g,452,440,238,30,4);g.fill();
    g.strokeStyle='rgba(0,0,0,.3)';g.lineWidth=1.5;for(let i=0;i<5;i++){g.beginPath();g.moveTo(460+i*48,444);g.lineTo(470+i*48,468);g.stroke();}
    // Yunque
    g.save();g.beginPath();g.moveTo(432,318);g.lineTo(700,318);g.lineTo(714,330);g.lineTo(714,352);g.lineTo(664,358);g.quadraticCurveTo(632,370,628,398);g.lineTo(676,418);g.lineTo(690,444);g.lineTo(448,444);g.lineTo(462,418);g.lineTo(510,398);g.quadraticCurveTo(504,372,474,358);g.quadraticCurveTo(410,360,356,330);g.quadraticCurveTo(392,316,432,318);g.closePath();
    let ag=g.createLinearGradient(0,318,0,444);ag.addColorStop(0,'#5d6474');ag.addColorStop(.12,'#3a3f4b');ag.addColorStop(.6,'#23262e');ag.addColorStop(1,'#15171c');g.fillStyle=ag;g.fill();
    g.clip();rg=g.createRadialGradient(250,380,20,250,380,360);rg.addColorStop(0,`rgba(255,120,40,${.45*fl})`);rg.addColorStop(1,'rgba(255,120,40,0)');g.globalCompositeOperation='lighter';g.fillStyle=rg;g.fillRect(340,300,380,160);
    if(F.flash>0){rg=g.createRadialGradient(CONT.x+F.pieza.x,318,4,CONT.x+F.pieza.x,318,200);rg.addColorStop(0,`rgba(255,230,170,${.55*F.flash})`);rg.addColorStop(1,'rgba(255,200,120,0)');g.fillStyle=rg;g.fillRect(340,300,380,160);}
    g.restore();
    g.strokeStyle='rgba(210,220,240,.55)';g.lineWidth=2;g.beginPath();g.moveTo(400,322);g.quadraticCurveTo(410,318,432,318);g.lineTo(700,318);g.stroke();
    g.fillStyle='rgba(0,0,0,.5)';g.fillRect(612,322,12,10);
    // Pieza al rojo y tenazas
    dibPieza(g,F.pieza,t);
    // Onda de choque sobre la cara del yunque
    if(F.onda>0){const k=1-F.onda;g.save();g.globalCompositeOperation='lighter';g.strokeStyle=`rgba(255,220,150,${F.onda*.8})`;g.lineWidth=3*F.onda+1;g.beginPath();g.ellipse(CONT.x+F.pieza.x,313,30+k*150,4+k*14,0,0,Math.PI*2);g.stroke();g.restore();}
    // Martillo (con estela de movimiento)
    if(F.ham&&F.ham.f==='baja')F.hAnt.forEach((h,i)=>{if(Math.abs(h-F.h)>.04)martillo(g,h,t,.16-i*.035);});
    martillo(g,F.h,t,1);
    // Chispas
    g.save();g.globalCompositeOperation='lighter';g.lineCap='round';
    for(const p of F.chisp){const a=cl(1-p.v/p.max);g.strokeStyle=p.oro?`rgba(255,236,150,${a})`:`rgba(255,${Math.round(160+90*a)},${Math.round(60+120*a)},${a})`;g.lineWidth=1.2+a*1.6;g.beginPath();g.moveTo(p.x,p.y);g.lineTo(p.x-p.vx*.022,p.y-p.vy*.022);g.stroke();}
    if(F.flash>0){rg=g.createRadialGradient(CONT.x+F.pieza.x,308,0,CONT.x+F.pieza.x,308,110*F.flash+20);rg.addColorStop(0,`rgba(255,255,235,${.9*F.flash})`);rg.addColorStop(.4,`rgba(255,200,110,${.35*F.flash})`);rg.addColorStop(1,'rgba(255,150,60,0)');g.fillStyle=rg;g.fillRect(CONT.x+F.pieza.x-140,170,280,280);}
    g.restore();
    // Vapor del temple
    for(const w of F.vaho){if(w.v<0)continue;const a=Math.sin(cl(w.v/w.max)*Math.PI)*.26;const vg=g.createRadialGradient(w.x,w.y,0,w.x,w.y,w.r);vg.addColorStop(0,`rgba(235,240,250,${a})`);vg.addColorStop(1,'rgba(235,240,250,0)');g.fillStyle=vg;g.beginPath();g.arc(w.x,w.y,w.r,0,Math.PI*2);g.fill();}
    // Textos que saltan
    for(const x of F.textos){const k=x.v,a=k<.15?k/.15:cl(1-(k-.6)/.5),sc=k<.15?lerp(1.6,1,eOut(k/.15)):1;g.save();g.translate(CONT.x+F.pieza.x,x.y-k*34);g.scale(sc,sc);g.globalAlpha=a;g.font='900 34px Orbitron, Arial, sans-serif';g.textAlign='center';g.lineWidth=6;g.strokeStyle='rgba(10,5,5,.85)';g.strokeText(x.txt,0,0);g.shadowColor=x.col;g.shadowBlur=18;g.fillStyle=x.col;g.fillText(x.txt,0,0);g.restore();}
    if(opc.encima)opc.encima(g);
    g.restore();
    // Viñeta
    const vg=g.createRadialGradient(v.W/2,v.H*.45,Math.min(v.W,v.H)*.35,v.W/2,v.H*.5,Math.max(v.W,v.H)*.75);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,.55)');g.fillStyle=vg;g.fillRect(0,0,v.W,v.H);
  };
  function dibPieza(g,p,t){
    const cx=CONT.x+p.x,base=318,ti=p.tipo,L=lerp(165,ti.L,p.prog),hg=lerp(21,ti.h,p.prog),tip=ti.tip*p.prog;
    const lx=cx-L/2,rx=cx+L/2,top=base-hg;
    // tenazas
    g.save();g.globalAlpha=p.x<0?cl(1+p.x/200):1;g.lineCap='round';g.lineJoin='round';
    const jx=rx+22;[[0,'#1c1d22',9],[0,'#4b4f5c',3]].forEach(([_,c,w])=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(jx-14,top-3);g.lineTo(jx+18,top-6);g.lineTo(jx+170,base+52);g.stroke();g.beginPath();g.moveTo(jx-14,base+3);g.lineTo(jx+18,base+5);g.lineTo(jx+160,base+66);g.stroke();});
    g.fillStyle='#6a707e';g.beginPath();g.arc(jx+18,(top+base)/2,4.5,0,Math.PI*2);g.fill();
    g.restore();
    // espiga
    const espiga=()=>{g.beginPath();g.rect(rx-2,top+hg*.28,30,hg*.44);};
    // hoja
    const hoja=()=>{g.beginPath();g.moveTo(lx+tip,top);g.lineTo(rx,top);g.lineTo(rx,base);g.lineTo(lx+tip*.4,base);g.quadraticCurveTo(lx+tip*.12,base-hg*.25,lx,base-hg*.5);g.lineTo(lx+tip*.15,top+hg*.2);g.closePath();};
    const k=p.cal;g.save();g.globalAlpha=p.x<0?cl(1+p.x/200):1;
    if(p.temple<.5){g.shadowColor=calor(k,.9);g.shadowBlur=8+30*k;}else{g.shadowColor=`rgba(120,225,255,${.75*p.temple})`;g.shadowBlur=14;}
    const gr=g.createLinearGradient(0,top,0,base);
    if(p.temple>0){const a=p.temple;gr.addColorStop(0,mezcla(calor(Math.min(1,k+.12)),'#f6f9ff',a));gr.addColorStop(.5,mezcla(calor(k),'#b9c3d6',a));gr.addColorStop(1,mezcla(calor(k*.7),'#5d6679',a));}
    else{gr.addColorStop(0,calor(Math.min(1,k+.15)));gr.addColorStop(.55,calor(k));gr.addColorStop(1,calor(k*.72));}
    g.fillStyle=gr;espiga();g.fill();hoja();g.fill();g.shadowBlur=0;
    // filo brillante y vaceo central cuando ya tiene forma
    g.strokeStyle=p.temple>0?`rgba(255,255,255,${.55*p.temple})`:calor(Math.min(1,k+.3),.9);g.lineWidth=1.4;g.beginPath();g.moveTo(lx+tip,top+.6);g.lineTo(rx,top+.6);g.stroke();
    if(p.prog>.5){g.strokeStyle=`rgba(0,0,0,${.22*(p.prog-.5)*2})`;g.lineWidth=1.5;g.beginPath();g.moveTo(lx+tip+6,top+hg*.5);g.lineTo(rx-8,top+hg*.5);g.stroke();}
    // reflejo que recorre el acero templado
    if(p.temple>.6){g.save();hoja();g.clip();const sx=lx+((t*.6)%1.6-.3)*(L+60);const sg=g.createLinearGradient(sx-30,0,sx+30,0);sg.addColorStop(0,'rgba(255,255,255,0)');sg.addColorStop(.5,`rgba(255,255,255,${.7*(p.temple-.6)/.4})`);sg.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=sg;g.fillRect(lx,top-2,L,hg+4);g.restore();}
    g.restore();
  }
  function mezcla(c1,hex,a){const m=c1.match(/[\d.]+/g).map(Number),h=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));return `rgb(${h.map((x,i)=>Math.round(lerp(m[i],x,a))).join(',')})`;}
  function martillo(g,h,t,alfa){
    const th=THC+(1-h)*ALZA+(F.ham?0:Math.sin(t*2.1)*.018);
    g.save();g.globalAlpha=alfa;g.translate(PIV.x,PIV.y);
    // anillo dimensional que sostiene el martillo
    if(alfa===1){g.save();g.globalCompositeOperation='lighter';for(let i=0;i<2;i++){g.strokeStyle=i?'rgba(204,85,255,.55)':'rgba(54,214,255,.7)';g.lineWidth=2;g.setLineDash(i?[4,9]:[14,7]);g.lineDashOffset=(i?-1:1)*t*40;g.beginPath();g.arc(0,0,30+i*9,0,Math.PI*2);g.stroke();}
      g.setLineDash([]);const rg=g.createRadialGradient(0,0,0,0,0,34);rg.addColorStop(0,'rgba(120,230,255,.5)');rg.addColorStop(1,'rgba(54,214,255,0)');g.fillStyle=rg;g.beginPath();g.arc(0,0,34,0,Math.PI*2);g.fill();g.restore();}
    g.rotate(th);
    // mango
    const mg=g.createLinearGradient(0,-8,0,8);mg.addColorStop(0,'#8a5a38');mg.addColorStop(.5,'#6a4128');mg.addColorStop(1,'#3e2416');g.fillStyle=mg;rrect(g,6,-7,LH-14,14,6);g.fill();
    g.fillStyle='#2a1a12';for(let i=0;i<5;i++)g.fillRect(20+i*11,-7.5,6,15);
    g.fillStyle='#d4ad60';g.fillRect(LH-34,-7.5,6,15);
    // cabeza de acero (la cara de golpe mira hacia -y)
    g.save();g.translate(LH,0);
    const cg=g.createLinearGradient(-22,0,22,0);cg.addColorStop(0,'#2a2e38');cg.addColorStop(.35,'#7c8496');cg.addColorStop(.55,'#9aa3b6');cg.addColorStop(1,'#3a3f4b');g.fillStyle=cg;
    g.beginPath();g.moveTo(-22,-44);g.lineTo(22,-44);g.lineTo(22,26);g.lineTo(13,48);g.lineTo(-13,48);g.lineTo(-22,26);g.closePath();g.fill();
    g.fillStyle='#c9d1e0';g.fillRect(-22,-46,44,5);
    g.strokeStyle='rgba(0,0,0,.45)';g.lineWidth=1.5;g.strokeRect(-22,-30,44,0.01);
    if(alfa===1){g.save();g.globalCompositeOperation='lighter';const rl=.55+.25*Math.sin(t*3);g.strokeStyle=`rgba(80,225,255,${rl})`;g.lineWidth=2;g.beginPath();g.moveTo(-8,-12);g.lineTo(0,-22);g.lineTo(8,-12);g.lineTo(0,-2);g.closePath();g.moveTo(0,-2);g.lineTo(0,14);g.stroke();g.restore();}
    g.restore();g.restore();
  }
  return F;
}

// ── Animación de la fundición: las cartas caen al crisol, se funden, se vierten al molde y nace la nueva carta ──
function animFundicion(host,imgs,imgRes,rz,aud){
  return new Promise(res=>{
    const ov=document.createElement('div');ov.className='fj-anim';const salto=document.createElement('button');salto.type='button';salto.className='fj-saltar';salto.textContent='SALTAR ▸';ov.append(salto);host.append(ov);
    const col=RZ[rz].c,cRGB=[1,3,5].map(i=>parseInt(col.slice(i,i+2),16));
    const DUR=6.2;let T=0,fin=false,sonV=false,sonB=false;const caidas=[false,false,false];
    const chisp=[],burb=[];
    const terminar=()=>{if(fin)return;fin=true;L.parar();ov.classList.add('sale');setTimeout(()=>{ov.remove();res();},280);};
    salto.onclick=terminar;ov.addEventListener('pointerdown',e=>{if(e.target===ov||e.target.tagName==='CANVAS')terminar();});
    const L=lienzo(ov,(g,v)=>{
      T+=v.dt;const t=v.t;if(T>=DUR){terminar();return;}
      const bg=g.createRadialGradient(v.W/2,v.H*.75,10,v.W/2,v.H*.6,Math.max(v.W,v.H)*.8);bg.addColorStop(0,'#3a160a');bg.addColorStop(.5,'#170b0a');bg.addColorStop(1,'#060304');g.fillStyle=bg;g.fillRect(0,0,v.W,v.H);
      g.save();g.translate(v.ox,v.oy);g.scale(v.s,v.s);
      // lecho de brasas
      for(let i=0;i<22;i++){const x=300+i*14,a=.5+.5*Math.sin(t*4+i*1.9);g.fillStyle=`rgba(255,${100+(i%5)*20},30,${.35+.45*a})`;g.beginPath();g.ellipse(x,474+Math.sin(i)*3,12,6,0,0,Math.PI*2);g.fill();}
      let rg=g.createRadialGradient(445,470,4,445,460,220);rg.addColorStop(0,'rgba(255,150,60,.5)');rg.addColorStop(1,'rgba(255,80,20,0)');g.save();g.globalCompositeOperation='lighter';g.fillStyle=rg;g.fillRect(200,260,500,300);g.restore();
      // nivel de metal fundido y su color
      const cayeron=[.55,1.0,1.45].filter(x=>T>x+.45).length;const nivel=lerp(0,1,cayeron/3)*(T<3.0?1:T<4.1?1-eIO(cl((T-3.0)/1.0)):0);
      const magia=cl((T-1.9)/.8);
      const cLuz=cRGB.map(x=>Math.round(x+(255-x)*.45)),metal=(a)=>`rgba(${[255,165,55].map((x,i)=>Math.round(lerp(x,cLuz[i],magia*.8))).join(',')},${a})`;
      // molde con forma de carta (derecha)
      const mx=650,my=212,mw=160,mh=224;
      g.fillStyle='#2a201e';rrect(g,mx-22,my-22,mw+44,mh+44,14);g.fill();g.strokeStyle='#d4ad60';g.lineWidth=3;g.stroke();
      g.fillStyle='#120b0b';rrect(g,mx,my,mw,mh,10);g.fill();
      g.save();g.setLineDash([6,6]);g.strokeStyle='rgba(212,173,96,.35)';g.lineWidth=1.5;rrect(g,mx+10,my+10,mw-20,mh-20,6);g.stroke();g.restore();
      if(T<3.2){g.font='900 64px Orbitron, Arial, sans-serif';g.textAlign='center';g.fillStyle=`rgba(${cRGB.join(',')},${.18+.08*Math.sin(t*3)})`;g.fillText('?',mx+mw/2,my+mh/2+22);}
      const lleno=cl((T-3.15)/1.0);
      if(lleno>0){g.save();rrect(g,mx,my,mw,mh,10);g.clip();const y=my+mh*(1-eOut(lleno));const lg=g.createLinearGradient(0,y,0,my+mh);lg.addColorStop(0,metal(1));lg.addColorStop(.35,'rgba(255,236,190,1)');lg.addColorStop(1,'rgba(200,64,12,1)');g.fillStyle=lg;g.fillRect(mx,y,mw,mh);
        for(let i=0;i<4;i++){g.fillStyle=`rgba(255,250,220,${.25+.2*Math.sin(t*5+i)})`;g.fillRect(mx,y+i*2,mw,1.5);}
        // la carta aparece al enfriarse
        const enf=cl((T-4.3)/1.1);if(enf>0&&imgRes){g.globalAlpha=eIO(enf);g.drawImage(imgRes,mx,my,mw,mh);g.globalAlpha=1;
          const sx=mx-60+(mw+120)*cl((T-4.8)/.9);const sg=g.createLinearGradient(sx-40,0,sx+40,0);sg.addColorStop(0,'rgba(255,255,255,0)');sg.addColorStop(.5,'rgba(255,255,255,.65)');sg.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=sg;g.fillRect(mx,my,mw,mh);}
        g.restore();
        if(enf<1){g.save();g.globalCompositeOperation='lighter';g.shadowColor=metal(1);g.shadowBlur=30*(1-enf);g.strokeStyle=metal(.8*(1-enf));g.lineWidth=2;rrect(g,mx,my,mw,mh,10);g.stroke();g.restore();}}
      // rayos de la rareza al nacer la carta
      const naci=cl((T-4.7)/1.2);if(naci>0){g.save();g.globalCompositeOperation='lighter';g.translate(mx+mw/2,my+mh/2);g.rotate(t*.35);for(let i=0;i<14;i++){g.rotate(Math.PI*2/14);const a=(.22+.12*Math.sin(t*3+i))*Math.sin(naci*Math.PI*.9+.2);const rr=g.createLinearGradient(0,0,0,-340);rr.addColorStop(0,`rgba(${cRGB.join(',')},${a})`);rr.addColorStop(1,`rgba(${cRGB.join(',')},0)`);g.fillStyle=rr;g.beginPath();g.moveTo(-14,0);g.lineTo(14,0);g.lineTo(34,-340);g.lineTo(-34,-340);g.closePath();g.fill();}g.restore();}
      // crisol: se inclina para verter
      const incl=T<2.35?0:T<2.9?eIO((T-2.35)/.55):T<4.0?1:T<4.5?1-eIO((T-4.0)/.5):0;
      const cxp=445,cw=170,chh=150,lev=T<2.0?0:T<2.45?eIO((T-2.0)/.45):T<4.3?1:T<4.9?1-eIO((T-4.3)/.6):0,cyp=430-lev*115;
      const RX=cxp+cw/2,RY=cyp-chh;
      if(lev>0){g.save();g.globalCompositeOperation='lighter';for(let i=0;i<3;i++){g.strokeStyle=i===1?`rgba(204,85,255,${.45*lev})`:`rgba(54,214,255,${.6*lev})`;g.lineWidth=2;g.setLineDash(i===1?[5,10]:[18,8]);g.lineDashOffset=(i%2?-1:1)*t*50;g.beginPath();g.ellipse(cxp,cyp+16+i*8,cw*.55+i*14,12+i*3,0,0,Math.PI*2);g.stroke();}g.setLineDash([]);g.restore();}
      g.save();g.translate(RX,RY);g.rotate(incl*.88);g.translate(-cw/2,chh);
      // cuerpo de barro refractario con aros de hierro
      const cuerpo=()=>{g.beginPath();g.moveTo(-cw/2,-chh);g.lineTo(cw/2,-chh);g.bezierCurveTo(cw/2-2,-60,cw/2-14,-8,cw/2-40,0);g.lineTo(-cw/2+40,0);g.bezierCurveTo(-cw/2+14,-8,-cw/2+2,-60,-cw/2,-chh);g.closePath();};
      cuerpo();let cg=g.createLinearGradient(-cw/2,0,cw/2,0);cg.addColorStop(0,'#241c1a');cg.addColorStop(.3,'#6b5548');cg.addColorStop(.48,'#86695a');cg.addColorStop(.75,'#4a3a33');cg.addColorStop(1,'#1a1414');g.fillStyle=cg;g.fill();
      g.save();cuerpo();g.clip();
      rg=g.createRadialGradient(0,20,4,0,20,150);rg.addColorStop(0,`rgba(255,130,40,${.65*(1-lev*.5)})`);rg.addColorStop(1,'rgba(255,90,20,0)');g.globalCompositeOperation='lighter';g.fillStyle=rg;g.fillRect(-cw,-chh,cw*2,chh+20);g.globalCompositeOperation='source-over';
      for(const yy of [-chh+26,-46]){g.fillStyle='#2b2d33';g.fillRect(-cw,yy,cw*2,9);g.fillStyle='rgba(200,210,230,.25)';g.fillRect(-cw,yy,cw*2,2);for(let i=-3;i<=3;i++){g.fillStyle='#7a808e';g.beginPath();g.arc(i*24,yy+4.5,2,0,Math.PI*2);g.fill();}}
      g.fillStyle='rgba(255,255,255,.06)';g.fillRect(-cw*.18,-chh,10,chh);
      g.restore();
      // boca: aro exterior, pico de vertido e interior
      g.beginPath();g.moveTo(cw/2-6,-chh-6);g.lineTo(cw/2+28,-chh-12);g.lineTo(cw/2+4,-chh+8);g.closePath();g.fillStyle='#7a6152';g.fill();
      g.fillStyle='#8a6e5e';g.beginPath();g.ellipse(0,-chh,cw/2+8,15,0,0,Math.PI*2);g.fill();
      g.strokeStyle='rgba(255,190,140,.35)';g.lineWidth=1.5;g.beginPath();g.ellipse(0,-chh,cw/2+8,15,0,Math.PI,Math.PI*2);g.stroke();
      g.fillStyle='#1a0d09';g.beginPath();g.ellipse(0,-chh+1,cw/2-4,10,0,0,Math.PI*2);g.fill();
      // metal fundido
      if(nivel>0){g.save();g.beginPath();g.ellipse(0,-chh+1,cw/2-4,10,0,0,Math.PI*2);g.clip();const mg2=g.createRadialGradient(0,-chh,2,0,-chh,cw/2);mg2.addColorStop(0,'#fffbe6');mg2.addColorStop(.45,metal(1));mg2.addColorStop(1,'rgba(190,60,10,1)');g.globalAlpha=Math.min(1,.35+nivel);g.fillStyle=mg2;g.fillRect(-cw/2,-chh-12,cw,24);g.restore();
        g.save();g.globalCompositeOperation='lighter';g.shadowColor=metal(1);g.shadowBlur=36*nivel;g.fillStyle=metal(.25*nivel);g.beginPath();g.ellipse(0,-chh,cw/2-6,9,0,0,Math.PI*2);g.fill();g.restore();
        for(const b of burb){if(b.v>b.max)continue;g.strokeStyle=`rgba(255,250,220,${.6*(1-b.v/b.max)})`;g.lineWidth=1.5;g.beginPath();g.ellipse(b.x,-chh+1,b.r*(.4+b.v/b.max),b.r*.35*(.4+b.v/b.max),0,Math.PI,0);g.stroke();}}
      g.restore();
      if(nivel>0&&Math.random()<.35)burb.push({x:(Math.random()-.5)*(cw-40),r:3+Math.random()*5,v:0,max:.4+Math.random()*.4});
      for(const b of burb)b.v+=v.dt;
      // chorro de metal entre el pico y el molde
      if(T>2.75&&T<4.15){if(!sonV){sonV=true;aud.vertido();}const a=cl(Math.min((T-2.75)/.2,(4.15-T)/.2));const an=incl*.88,p0={x:RX+Math.cos(an)*24-Math.sin(an)*(-12),y:RY+Math.sin(an)*24+Math.cos(an)*(-12)};
        const p1={x:mx+mw/2,y:my+mh*(1-eOut(lleno))};g.save();g.globalCompositeOperation='lighter';g.lineCap='round';
        for(const [w,al] of [[18,.25],[9,.7],[3.5,1]]){g.strokeStyle=al===1?`rgba(255,250,225,${a})`:metal(al*a);g.lineWidth=w+Math.sin(t*30)*1.2;g.beginPath();g.moveTo(p0.x,p0.y);g.bezierCurveTo(p0.x+40,p0.y-30,p1.x-30+Math.sin(t*18)*3,p0.y-10,p1.x,Math.max(p0.y+20,p1.y));g.stroke();}
        g.restore();if(Math.random()<.6)chisp.push({x:p1.x+(Math.random()-.5)*20,y:Math.max(p0.y+20,p1.y),vx:(Math.random()-.5)*260,vy:-80-Math.random()*220,v:0,max:.5+Math.random()*.4});}
      // las tres cartas caen y se funden
      [.55,1.0,1.45].forEach((t0,i)=>{const k=(T-t0)/.6;if(k<0||k>1.25)return;const im=imgs[i];
        if(k>=.62&&!caidas[i]){caidas[i]=true;aud.chapoteo();for(let j=0;j<22;j++)chisp.push({x:cxp+(Math.random()-.5)*60,y:cyp-chh,vx:(Math.random()-.5)*320,vy:-160-Math.random()*300,v:0,max:.5+Math.random()*.5});}
        const kk=cl(k/.62),x=lerp(300+i*145,cxp+(i-1)*14,eIn(kk)),y=lerp(-150,cyp-chh-40,eIn(kk)),rot=lerp((i-1)*.6,(i-1)*.1,kk),sc=lerp(.82,.42,kk);
        const w=130*sc,h=182*sc;g.save();g.beginPath();g.rect(v.x0,v.y0-400,v.x1-v.x0,cyp-chh-4-(v.y0-400));g.clip();g.translate(x,y+(k>.62?(k-.62)*160:0));g.rotate(rot);
        g.shadowColor='rgba(255,140,50,.8)';g.shadowBlur=20;if(im)g.drawImage(im,-w/2,-h/2,w,h);else{g.fillStyle='#223';g.fillRect(-w/2,-h/2,w,h);}
        g.shadowBlur=0;const tint=cl((kk-.3)/.7)*.85+(k>.62?.15:0);g.globalCompositeOperation='source-atop';g.fillStyle=`rgba(255,110,30,${tint*.7})`;g.fillRect(-w/2,-h/2,w,h);g.restore();});
      // chispas
      g.save();g.globalCompositeOperation='lighter';g.lineCap='round';for(const p of chisp){p.v+=v.dt;p.vy+=700*v.dt;p.x+=p.vx*v.dt;p.y+=p.vy*v.dt;const a=cl(1-p.v/p.max);g.strokeStyle=`rgba(255,${160+90*a|0},90,${a})`;g.lineWidth=2;g.beginPath();g.moveTo(p.x,p.y);g.lineTo(p.x-p.vx*.02,p.y-p.vy*.02);g.stroke();}g.restore();
      for(let i=chisp.length-1;i>=0;i--)if(chisp[i].v>chisp[i].max)chisp.splice(i,1);
      for(let i=burb.length-1;i>=0;i--)if(burb[i].v>burb[i].max)burb.splice(i,1);
      // destello final
      if(T>4.6&&!sonB){sonB=true;aud.brillo(rz);}
      const fl=T<4.6?0:T<4.85?(T-4.6)/.25:cl(1-(T-4.85)/.6);if(fl>0){g.save();g.globalCompositeOperation='lighter';rg=g.createRadialGradient(mx+mw/2,my+mh/2,0,mx+mw/2,my+mh/2,420);rg.addColorStop(0,`rgba(255,255,255,${.75*fl})`);rg.addColorStop(.4,`rgba(${cRGB.join(',')},${.4*fl})`);rg.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=rg;g.fillRect(v.x0,v.y0,v.x1-v.x0,v.y1-v.y0);g.restore();}
      // leyenda
      const etapa=T<1.9?'FUNDIENDO LAS CARTAS…':T<2.8?'EL METAL DESPIERTA…':T<4.3?'VERTIENDO EN EL MOLDE…':'¡NUEVA CARTA '+RZ[rz].n+'!';
      g.font='700 22px Orbitron, Arial, sans-serif';g.textAlign='center';g.fillStyle=T<4.3?'rgba(255,214,150,.9)':col;g.shadowColor='rgba(0,0,0,.8)';g.shadowBlur=8;g.fillText(etapa,500,v.y1-28);g.shadowBlur=0;
      g.restore();
    });
    aud.fuego();
  });
}
function cargarImg(src,ms=3000){return new Promise(r=>{if(!src){r(null);return}const im=new Image();let ok=false;const t=setTimeout(()=>{if(!ok)r(null)},ms);im.onload=()=>{ok=true;clearTimeout(t);r(im)};im.onerror=()=>{clearTimeout(t);r(null)};im.src=src;});}

function montar(host,api){
  const M=root.NXMarco.crear(host,{titulo:'FORJA DIMENSIONAL',sub:'DISTRITO CONVERGENTE',clase:'forja',salir:api.salir});
  const {node,btn,panel,focus,hud}=M;
  const aud=audio(api);let escena=null;
  const parar=()=>{if(escena){escena.parar();escena=null;}};
  const metric=(n,t)=>{const b=node('div','nxm-metric');b.append(node('strong','',String(n)),node('span','',t));return b;};
  // ── Portada: escena viva y las dos opciones ──
  function inicio(){
    parar();hud.replaceChildren();M.setNav(null);
    const p=panel('nxm-dos fj-inicio'),izq=node('div','nxm-col'),der=node('div','nxm-col');
    const wrap=node('div','fj-escena fj-mini');izq.append(wrap);
    const F=fragua();let auto=1.2,n=0;
    escena=lienzo(wrap,(g,v)=>{auto-=v.dt;if(auto<=0&&!F.ham&&!F.movs.length){auto=1.25;F.golpear(-1,()=>{F.pieza.prog=Math.min(1,F.pieza.prog+.25);F.pieza.cal=Math.max(.45,F.pieza.cal-.08);});if(++n%5===0){auto=3.2;setTimeout(()=>{F.templar();let k=0;const iv=setInterval(()=>{k+=.05;F.pieza.temple=Math.min(1,k);if(k>=1)clearInterval(iv);},40);setTimeout(()=>{F.mover(0,520,.6,()=>{F.pieza.prog=0;F.pieza.cal=1;F.pieza.temple=0;F.pieza.tipo=PIEZA[(n/5)%3|0];F.mover(-200,0,.7);});},1500);},500);}}
      F.paso(v.dt);F.dibujar(g,v);});
    const disp=api.estado(),fund=api.fundibles();
    der.append(node('div','nxm-badge','FORJA DIMENSIONAL'),node('h2','','El yunque te espera, '+api.trato()),node('p','','Aquí se templa el acero de todos los universos. Pon a prueba tu ritmo con el martillo o funde tus cartas repetidas para crear una mejor.'));
    const op=node('div','fj-ops');
    const o1=node('div','fj-op');o1.append(node('b','','TEMPLE PERFECTO'),node('p','','3 piezas, 5 golpes cada una. Golpea justo cuando la aguja cruce el punto de temple.'),node('small',disp?'si':'',disp?'◆ PREMIO DEL DÍA DISPONIBLE':'◇ MODO PRÁCTICA'));
    const b1=btn('FORJAR',temple,true);o1.append(b1);
    const o2=node('div','fj-op fund');o2.append(node('b','','FUNDICIÓN DE CARTAS'),node('p','','3 copias sobrantes de la misma rareza → 1 carta al azar de rareza mayor.'),node('small','',fund.length?`◆ ${fund.reduce((a,x)=>a+x.libres,0)} COPIAS PARA FUNDIR`:'◇ SIN COPIAS SOBRANTES'));
    o2.append(btn('FUNDIR CARTAS',fundicion,true));
    op.append(o1,o2);der.append(op);
    const acc=node('div','nxm-actions');acc.append(btn('VOLVER AL DISTRITO',M.salir));der.append(acc);
    p.append(izq,der);focus(b1);
  }
  // ── Temple perfecto ──
  function temple(){
    parar();
    const p=panel('fj-juego');const wrap=node('div','fj-escena');p.append(wrap);
    const ctrl=node('div','fj-ctrl'),tx=node('div','fj-tx');const pips=node('div','fj-pips');tx.append(pips,node('span','fj-ayuda','Toca la escena, pulsa ESPACIO o el botón A'));
    const ab=btn('ABANDONAR',inicio),gb=btn('GOLPEAR',()=>golpe(),true);gb.classList.add('fj-golpe');ctrl.append(tx,ab,gb);p.append(ctrl);
    const F=fragua();F.pieza.x=-200;F.mover(-200,0,.7);
    const estrellas=[];let pieza=0,n=0,pts=0,perf=0,bien=0,fallos=0,ph=Math.random(),aguja=0,zona=nuevaZona(.5),bloq=0,fase='jugar',marca=null,ahora=0,resP=[];
    const pintarHud=()=>{hud.replaceChildren();const a=node('span','','PIEZA');a.append(node('b','',`${Math.min(pieza+1,PIEZAS)}/${PIEZAS}`));const b=node('span','','PUNTOS');b.append(node('b','',String(pts)));hud.append(a,b);
      pips.replaceChildren();for(let i=0;i<GOLPES;i++){const r=resP[i];pips.append(node('i',r===2?'p':r===1?'b':r===0?'f':''));}};
    function nuevaZona(evitar){const R=RITMO[Math.min(pieza||0,2)];let c;do c=.18+Math.random()*.64;while(Math.abs(c-evitar)<.22);return {c,w:R.w,pw:R.pw};}
    pintarHud();
    function golpe(){
      if(fase!=='jugar'||ahora<bloq||F.movs.length)return;bloq=ahora+.42;
      const d=Math.abs(aguja-zona.c),q=d<=zona.pw?2:d<=zona.w?1:0;
      marca={x:aguja,q,v:0};resP[n]=q;n++;pts+=q===2?3:q;if(q===2)perf++;else if(q===1)bien++;else fallos++;
      F.golpear(q,()=>{aud.golpe(q);try{root.GP?.vibrar?.(q===2?120:60,q===2?.7:.35)}catch(_){}
        F.texto(q===2?'¡PERFECTO!':q===1?'BIEN':'FALLO',q===2?'#ffe08a':q===1?'#7fe3ff':'#ff6d7e');
        F.pieza.prog=Math.min(1,n/GOLPES);F.pieza.cal=Math.max(.35,F.pieza.cal-(q===0?.12:.08));});
      pintarHud();
      if(n>=GOLPES){fase='templar';setTimeout(templarPieza,520);}else zona=nuevaZona(aguja);
    }
    function templarPieza(){
      if(!M.vivo()||escena!==L)return;
      const sp=resP.reduce((a,q)=>a+(q===2?3:q),0),est=sp>=13?3:sp>=8?2:1;estrellas[pieza]=est;
      aud.vapor();F.templar();F.texto(PIEZA[pieza].n+' '+'★'.repeat(est)+'☆'.repeat(3-est),'#e8eefc',214);
      let k=0;const iv=setInterval(()=>{k+=.04;F.pieza.temple=Math.min(1,k);F.pieza.cal=Math.max(0,F.pieza.cal-.03);if(k>=1||!M.vivo())clearInterval(iv);},40);
      setTimeout(()=>{if(!M.vivo()||escena!==L)return;
        if(pieza+1>=PIEZAS){fase='fin';setTimeout(resultado,500);return;}
        F.mover(0,520,.6,()=>{pieza++;n=0;resP=[];zona=nuevaZona(.5);Object.assign(F.pieza,{prog:0,cal:1,temple:0,tipo:PIEZA[pieza]});aud.fuego();F.mover(-200,0,.7,()=>{fase='jugar';});pintarHud();});
      },1500);
    }
    const L=escena=lienzo(wrap,(g,v)=>{
      ahora=v.t;const R=RITMO[pieza];if(fase==='jugar'&&!F.movs.length){ph+=v.dt/R.per;const x=ph%1;aguja=x<.5?x*2:2-x*2;}
      F.paso(v.dt);
      F.dibujar(g,v,{encima:g2=>barra(g2,v)});
    });
    function barra(g,v){
      const x0=230,w=540,y=506,h=18,k=cl(.62/v.s,1,1.45);
      g.save();g.translate(500,548);g.scale(k,k);g.translate(-500,-548);g.globalAlpha=fase==='jugar'?1:.45;
      // marco
      g.fillStyle='rgba(8,6,10,.82)';rrect(g,x0-18,y-30,w+36,h+52,10);g.fill();g.strokeStyle='rgba(212,173,96,.7)';g.lineWidth=1.5;g.stroke();
      g.font='700 11px Orbitron, Arial, sans-serif';g.fillStyle='#d4ad60';g.textAlign='left';g.fillText('PUNTO DE TEMPLE',x0,y-12);g.textAlign='right';g.fillStyle='#9ad7ff';g.fillText(PIEZA[pieza].n+' · GOLPE '+Math.min(n+1,GOLPES)+'/'+GOLPES,x0+w,y-12);
      // pista: del frío al calor
      const tg=g.createLinearGradient(x0,0,x0+w,0);tg.addColorStop(0,'#2a1414');tg.addColorStop(.5,'#3d1a10');tg.addColorStop(1,'#2a1414');g.fillStyle=tg;rrect(g,x0,y,w,h,9);g.fill();
      g.save();rrect(g,x0,y,w,h,9);g.clip();
      for(let i=1;i<20;i++){g.fillStyle='rgba(255,255,255,.07)';g.fillRect(x0+i*w/20,y+(i%5?11:4),1,h);}
      if(fase==='jugar'){const zx=x0+(zona.c-zona.w)*w,zw=zona.w*2*w;const zg=g.createLinearGradient(zx,0,zx+zw,0);zg.addColorStop(0,'rgba(245,166,35,.25)');zg.addColorStop(.5,'rgba(255,209,102,.95)');zg.addColorStop(1,'rgba(245,166,35,.25)');g.fillStyle=zg;g.fillRect(zx,y,zw,h);
        const px=x0+(zona.c-zona.pw)*w,pw=zona.pw*2*w;g.fillStyle='#fffbe8';g.shadowColor='#fff';g.shadowBlur=14;g.fillRect(px,y,pw,h);g.shadowBlur=0;}
      g.restore();
      // marca del último golpe
      if(marca){marca.v+=v.dt;const a=cl(1-marca.v/.7);if(a>0){const mx=x0+marca.x*w;g.strokeStyle=marca.q===2?`rgba(255,230,140,${a})`:marca.q===1?`rgba(127,227,255,${a})`:`rgba(255,109,126,${a})`;g.lineWidth=3;g.beginPath();g.moveTo(mx,y-6);g.lineTo(mx,y+h+6);g.stroke();}}
      // aguja
      if(fase==='jugar'){const ax=x0+aguja*w;g.save();g.shadowColor='#fff';g.shadowBlur=12;g.fillStyle='#ffffff';g.fillRect(ax-2,y-7,4,h+14);g.beginPath();g.moveTo(ax-8,y-13);g.lineTo(ax+8,y-13);g.lineTo(ax,y-5);g.closePath();g.fill();g.restore();}
      g.restore();
    }
    wrap.addEventListener('pointerdown',e=>{e.preventDefault();golpe();});
    focus(gb);
    function resultado(){
      if(!M.vivo())return;parar();M.setNav(null);
      const disp=api.estado(),pr=disp?premio(pts):0;
      const rango=pts>=40?'S':pts>=30?'A':pts>=18?'B':'C';
      const p=panel('nxm-dos fj-res'),izq=node('div','nxm-col nxm-res-box'),der=node('div','nxm-col');
      izq.append(node('div','nxm-badge','TEMPLE TERMINADO'),node('div','nxm-score',`${pts}`),node('p','fj-de','de '+MAXP+' puntos · rango '+rango));
      const met=node('div','nxm-metrics');met.append(metric(perf,'PERFECTOS'),metric(bien,'BIEN'),metric(fallos,'FALLOS'));izq.append(met);
      const pz=node('div','fj-piezas');PIEZA.forEach((x,i)=>{const e=node('div','fj-pz e'+(estrellas[i]||0));e.append(node('i'),node('b','',x.n),node('span','','★'.repeat(estrellas[i]||0)+'☆'.repeat(3-(estrellas[i]||0))));pz.append(e);});izq.append(pz);
      const info=node('div','nxm-info'+(disp?'':' practica'));const st=node('p','','Guardando…');info.append(node('strong','',disp?(pr?`PREMIO: ${pr} MONEDAS`:'SIN PREMIO'):'MODO PRÁCTICA'),st);der.append(node('h2','',pts>=40?'¡Acero de leyenda!':pts>=30?'Buen pulso de herrero':pts>=18?'La hoja aguantará':'Hay que volver al yunque'),info);
      const acc=node('div','nxm-actions');const otra=btn('FORJAR DE NUEVO',temple,true);acc.append(otra,btn('FUNDICIÓN',fundicion),btn('VOLVER AL DISTRITO',M.salir));der.append(acc);
      p.append(izq,der);focus(otra);
      if(pts>=40)M.celebrar({titulo:'¡TEMPLE PERFECTO!',sub:`${perf} golpes perfectos`,sello:rango,selloTxt:'RANGO',perfecto:true});
      Promise.resolve(api.finalizar({premio:pr,aciertos:perf,puntos:pts})).then(r=>{if(!M.vivo())return;st.textContent=r&&r.txt||'';if(r&&r.ok&&r.monedas){api.sonido?.('monedas');M.monedas(info,r.monedas);}}).catch(()=>{st.textContent='No se pudo guardar.';});
    }
  }
  // ── Fundición de cartas ──
  function fundicion(){
    parar();M.setNav(null);
    let lista=api.fundibles(),rz=lista.some(x=>x.rz===1)?1:lista.some(x=>x.rz===2)?2:1,sel=[],aviso='',fundiendo=false;
    const disponibles=id=>{const c=lista.find(x=>x.id===id);return c?c.libres-sel.filter(x=>x===id).length:0;};
    function pintar(foco){
      hud.replaceChildren();const a=node('span','','COPIAS');a.append(node('b','',String(lista.reduce((s,x)=>s+x.libres,0))));hud.append(a);
      const p=panel('nxm-dos fj-fund'),izq=node('div','nxm-col'),der=node('div','nxm-col');
      izq.append(node('div','nxm-badge','FUNDICIÓN DE CARTAS'),node('h2','','Tres repetidas, una carta mejor'));
      const crisol=node('div','fj-crisol');
      for(let i=0;i<3;i++){const id=sel[i],c=id&&lista.find(x=>x.id===id);const s=node('button','fj-slot'+(c?' lleno':''));s.type='button';s.style.setProperty('--rz',RZ[rz].c);
        if(c){s.style.backgroundImage=`url("${c.img}")`;s.setAttribute('aria-label','Quitar '+c.nombre);s.append(node('span','fj-quitar','✕'));s.onclick=()=>{sel.splice(i,1);aviso='';pintar('slot');};}else{s.disabled=true;s.append(node('span','','+'));}
        crisol.append(s);}
      crisol.append(node('i','fj-flecha','➜'));const r=node('div','fj-slot fj-meta');r.style.setProperty('--rz',RZ[rz+1].c);r.append(node('span','','?'),node('small','',RZ[rz+1].n));crisol.append(r);
      izq.append(crisol);
      izq.append(node('p','fj-nota',aviso||'Solo se usan copias que están fuera de tu baraja; siempre conservas al menos una de cada carta. Las cartas secretas, BOSS e interactivas no se funden.'));
      const acc=node('div','nxm-actions');const fb=btn(sel.length===3?'FUNDIR':`ELIGE ${3-sel.length} MÁS`,fundir,true);fb.disabled=sel.length!==3;fb.classList.add('fj-fundir');acc.append(fb,btn('VOLVER A LA FORJA',inicio));izq.append(acc);
      // derecha: pestañas y cartas
      const tabs=node('div','fj-tabs');[[1,'COMUNES → RARA'],[2,'RARAS → JOYA']].forEach(([r,t])=>{const n=lista.filter(x=>x.rz===r).reduce((s,x)=>s+x.libres,0);const b=btn(`${t} · ${n}`,()=>{if(rz===r)return;rz=r;sel=[];aviso='';pintar('tab');});b.classList.add('fj-tab');if(rz===r)b.classList.add('on');b.dataset.r=r;tabs.append(b);});
      der.append(tabs);
      const grid=node('div','fj-grid');const mias=lista.filter(x=>x.rz===rz);
      if(!mias.length){const v=node('div','fj-vacio');v.append(node('b','','Sin copias sobrantes'),node('p','',rz===1?'Cuando tengas más copias de una carta común de las que usas en tu baraja, podrás fundirlas aquí. Gana Choques o abre sobres con el Doctor Sitho.':'Necesitas copias sobrantes de cartas raras. Gana Choques o abre sobres con el Doctor Sitho.'));grid.append(v);}
      mias.forEach(c=>{const q=disponibles(c.id);const b=node('button','fj-c'+(q<=0?' agotada':''));b.type='button';b.disabled=q<=0||sel.length>=3;b.dataset.id=c.id;b.setAttribute('aria-label',c.nombre);
        const im=node('span','fj-c-img');im.style.backgroundImage=`url("${c.img}")`;b.append(im,node('b','',c.nombre),node('em','','×'+q));
        b.onclick=()=>{if(disponibles(c.id)<=0||sel.length>=3)return;sel.push(c.id);aviso='';api.sonido?.('pieza');pintar(c.id);};grid.append(b);});
      der.append(grid);p.append(izq,der);
      const f=foco==='tab'?tabs.querySelector('.on'):foco==='slot'?(izq.querySelector('.fj-slot.lleno')||grid.querySelector('.fj-c:not(:disabled)')||tabs.querySelector('.on')):foco&&grid.querySelector(`[data-id="${CSS.escape(foco)}"]:not(:disabled)`);
      focus(sel.length===3?fb:(f||grid.querySelector('.fj-c:not(:disabled)')||tabs.querySelector('.on')));
    }
    async function fundir(){
      if(sel.length!==3||fundiendo)return;fundiendo=true;const elegidas=sel.slice(),imgs=elegidas.map(id=>(lista.find(x=>x.id===id)||{}).img);sel=[];
      const r=api.fundir(elegidas);if(!r||!r.ok)fundiendo=false;if(!r||!r.ok){aviso=(r&&r.txt)||'No se pudo fundir.';lista=api.fundibles();sel=[];pintar();return;}
      const [i1,i2,i3,ir]=await Promise.all([...imgs.map(s=>cargarImg(s)),cargarImg(r.img,4000)]);
      if(!M.vivo())return;
      try{document.activeElement&&document.activeElement.blur()}catch(_){}
      await animFundicion(M.el||host,[i1,i2,i3],ir,r.rz,aud);
      fundiendo=false;if(!M.vivo())return;resultado(r);
    }
    function resultado(r){
      lista=api.fundibles();sel=[];
      hud.replaceChildren();
      const p=panel('nxm-dos fj-nueva'),izq=node('div','nxm-col fj-carta-col'),der=node('div','nxm-col');
      izq.style.setProperty('--rz',RZ[r.rz].c);const c=node('div','fj-carta');c.style.setProperty('--rz',RZ[r.rz].c);c.style.backgroundImage=`url("${r.img}")`;c.append(node('i','fj-brillo'));izq.append(c);
      const tag=node('div','fj-rz',RZ[r.rz].n);tag.style.setProperty('--rz',RZ[r.rz].c);
      der.append(node('div','nxm-badge','¡FUNDICIÓN COMPLETA!'),tag,node('h2','',r.nombre),node('p','',r.extra?'Ya está en tu cofre. Tienes más copias de las que puedes usar: puedes venderla al Doctor Sitho o volver a fundirla.':'Ya está en tu cofre. Agrégala a tu baraja desde 🃏 BARAJA en el Modo Aventura.'));
      const acc=node('div','nxm-actions');const otra=btn('FUNDIR OTRAS',fundicion,true);acc.append(otra,btn('VOLVER A LA FORJA',inicio));der.append(acc);
      p.append(izq,der);focus(otra);
    }
    pintar();
  }
  inicio();
  return {cerrar(){parar();aud.cerrar();M.cerrar();}};
}
root.NXForja={UI,montar};
})(typeof window!=='undefined'?window:globalThis);
