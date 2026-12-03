(() => {
  'use strict';
  const battleHz=45;
  // NEXOTLAN · peleas más largas: vida 160 (antes 100) y rounds de 60 s (antes 45). El daño de cada golpe no cambia.
  const VIDA_MAX=160,ROUND_SEG=60;
  const roster = [
    {id:'piscuario',name:'Piscuario',speed:1.30,power:1.13,reach:1.04,range:39,ai:'presión'},
    {id:'charro',name:'El Charro Negro',speed:1.49,power:.96,reach:1.42,range:65,ai:'distancia'},
    {id:'luzbelle',name:'Luzbelle',speed:1.78,power:.96,reach:1.12,range:47,ai:'movilidad'},
    {id:'vampiro',name:'La Mujer Vampiro',speed:1.92,power:.92,reach:1.02,range:33,ai:'aéreo',jump:6.2}
  ];
  const stages = [
    {id:'dance',name:'Dance Macabre',floor:151},
    {id:'lab',name:'Laboratorio abandonado',floor:156},
    {id:'castillo',name:'Castillo embrujado',floor:160}
  ];
  const attacks = {
    // Startup, active and recovery ticks, followed by damage and guard level.
    10:[3,6,7,8,'medio'], 11:[3,7,8,10,'medio'], 12:[6,8,12,14,'medio'],
    13:[4,8,9,9,'bajo'], 14:[5,8,10,11,'alto'], 15:[4,8,10,11,'alto'],
    16:[6,11,13,15,'medio'],17:[7,12,14,16,'medio'],18:[5,10,13,14,'medio'],
    19:[11,16,20,36,'alto']
  };
  const bufferTicks=10;
  const attackDirection=(cmd,dir)=>cmd.up?'up':cmd.down?'down':
    cmd.move*dir>0?'forward':cmd.move*dir<0?'back':'neutral';
  const specialPoses={neutral:16,forward:17,back:18,down:13,up:15};
  function poseFrame(f) {
    const list=window.FOTOGRAMAS[f.id][f.anim-1];
    const last=list.length-1;
    if(f.move){
      const m=f.move,t=m.viewTick;
      // NEXOTLAN · Modo Mostro: antes el cuadro de energía (el último) duraba 1-2 ticks y no se veía.
      // Carga en el arranque, golpe en los primeros 5 ticks activos y la energía se sostiene el resto del tiempo activo.
      if(m.seq===19){
        if(t<m.wind)return Math.min(2,Math.floor(t*3/m.wind));
        const a=t-m.wind;
        if(a<5)return Math.min(last-1,3+Math.floor(a*(last-3)/5));
        if(a<m.active)return last;
        return t-m.wind-m.active<8?last-1:0;
      }
      const firstActive=Math.min(last,1);
      if(t<m.wind)return Math.min(firstActive,Math.floor(t*(firstActive+1)/m.wind));
      if(t<m.wind+m.active)return firstActive+Math.floor((t-m.wind)*(last-firstActive+1)/m.active);
      // Withdraw to the opening pose once the strike is no longer active.
      return t-m.wind-m.active<3?firstActive:0;
    }
    if(f.pose===f.anim||[5,9,23,26].includes(f.anim))return Math.min(Math.floor(f.age/6),last);
    if(f.anim>=6&&f.anim<=8)return clamp(Math.floor((6-f.vy)*list.length/12),0,last);
    return Math.floor(f.age/(f.anim===1?10:6))%list.length;
  }
  function worldBands(f,striking) {
    const list=window.FOTOGRAMAS[f.id][f.anim-1];
    const frame=poseFrame(f);
    const energy=f.anim===19&&frame===list.length-1;
    const source=list[energy&&!striking?frame-1:frame];
    const x=f.x+(energy&&striking?35*f.dir:0),y=f.y+(energy&&striking?11:0);
    return source[striking?8:7].map(([l,b,r,t])=>[
      x+(f.dir===1?l:-r),y+b,x+(f.dir===1?r:-l),y+t
    ]);
  }
  const clamp = (n,min,max) => Math.max(min,Math.min(max,n));
  const fighter = (id,x,dir,meter=0) => ({id,x,dir,hp:VIDA_MAX,meter,y:0,vy:0,vx:0,kick:0,
    anim:1,age:0,move:null,stun:0,landing:0,guard:false,low:false,
    combo:0,comboTime:0,dash:0,lastTap:-100,tapDir:0,aiWait:0,brain:{},queued:null,lastDirection:null,pose:0,recovery:0,evade:0,evadeDelay:0,
    guardia:100,guardiaPausa:0,guardiaBloq:false,mareo:0});
  // NEXOTLAN · Barra de guardia (estilo Dragon Ball Advanced Adventure): la guardia absorbe todo el daño y gasta la barra;
  // si se vacía, la guardia se ROMPE: el golpe entra completo y quedas mareado. Recarga al dejar de cubrirte.
  const GUARDIA_COSTO={normal:13,special:34,mostro:88},GUARDIA_MAREO=50,GUARDIA_MIN=35;
  class Match {
    constructor(player,stage,cpu=(player+1+Math.floor(Math.random()*(roster.length-1)))%roster.length,rank=0) {
      this.rank=clamp(rank,0,3);this.ids=[player,cpu];this.stage=stage;this.wins=[0,0];this.round=0;
      this.ticks=0;this.score=0;this.width=[540,450,473][stage];this.events=[];this.contacts=[];
      this.newRound();
    }
    newRound() {
      const meters=this.f?.map(f=>f.meter) ?? [0,0];
      this.f=[fighter(this.ids[0],this.width/2-44,1,meters[0]),fighter(this.ids[1],this.width/2+44,-1,meters[1])];
      this.round=this.wins[0]+this.wins[1]+1;this.time=battleHz*ROUND_SEG;this.phase='ready';this.delay=80;this.winner=null;
    }
    finishRound(winner) {
      this.winner=winner;
      if(winner!==null)this.wins[winner]++;
      this.phase='roundEnd';this.delay=126;
      this.events.push(winner===null?'empate':'ko');
      this.f.forEach((f,i)=>{
        f.move=null; f.pose=winner===null?21:(i===winner?27:28); f.anim=f.pose; f.age=0;
        f.y=0;f.vy=0;
      });
    }
    cpu(f,opp) {
      const distance=Math.abs(f.x-opp.x);
      const style=roster[f.id];
      const towards=Math.sign(opp.x-f.x);
      if(f.aiWait-- > 0) return {...f.brain,do:null,jump:false,mode:false};
      const chance=Math.random();
      const delay=style.ai==='movilidad'?14:style.ai==='distancia'?18:16;
      f.aiWait=delay+5-this.rank*3+Math.floor(Math.random()*4);
      const guard=Boolean(f.guardia>GUARDIA_MIN&&!f.guardiaBloq&&opp.move&&opp.move.t>=6-this.rank&&distance<56&&chance<.20+this.rank*.09+(opp.move.kind==='mostro'?.25:0));
      const move=guard?0:(distance>style.range?towards:(style.ai==='distancia'&&distance<33?-towards:0));
      let action=null;
      const opening=opp.move&&opp.move.t>=opp.move.wind+opp.move.active;
      if(!guard&&distance<78&&chance>.78-this.rank*.035)action='special';
      else if(!guard&&distance<45&&(chance>.34-this.rank*.05||(this.rank>=2&&opening)))action='normal';
      f.brain={move,guard,down:guard&&opp.move?.type==='bajo'};
      return {...f.brain,do:action,up:action==='special'&&opp.y>12,jump:!guard&&distance>48&&chance<(style.ai==='aéreo'?.43:style.ai==='movilidad'?.27:.10),
        mode:f.meter>=100&&distance<58};
    }
    plan(f,cmd) {
      const style=roster[f.id];
      const direction=attackDirection(cmd,f.dir);
      if(direction!=='neutral')f.lastDirection={value:direction,until:this.ticks+3};
      if(cmd.mode&&f.meter>=100){
        f.queued={kind:'mostro',direction:'neutral',until:this.ticks+bufferTicks};
      }else if(cmd.do&&f.queued?.kind!=='mostro'){
        const saved=direction==='neutral'&&f.lastDirection?.until>=this.ticks?f.lastDirection.value:direction;
        f.queued={kind:cmd.do,direction:saved,until:this.ticks+bufferTicks};
      }
      if(f.queued?.until<this.ticks)f.queued=null;
      // Accept a near-simultaneous direction after the special button as well.
      if(f.move?.kind==='special'&&f.move.seq!==19&&f.move.direction==='neutral'&&f.move.t<=3&&direction!=='neutral'){
        const elapsed=f.move.t;
        this.startAttack(f,specialPoses[direction],'special',direction,false);
        f.move.t=elapsed;
      }
      if(f.queued&&f.move?.kind==='normal'&&f.move.hit&&f.move.t>=f.move.wind+2)f.move=null;
      f.age++;f.comboTime=Math.max(0,f.comboTime-1);
      const onGround=f.y===0;
      f.low=Boolean(onGround&&cmd.down);
      f.guard=Boolean(onGround&&cmd.guard&&!f.move&&!f.stun&&!f.guardiaBloq);
      if(f.mareo>0)f.mareo--;
      if(f.guardiaPausa>0)f.guardiaPausa--;
      else if(!f.guard&&!f.stun&&f.guardia<100){f.guardia=Math.min(100,f.guardia+(f.guardiaBloq?.75:.5));if(f.guardiaBloq&&f.guardia>=GUARDIA_MIN)f.guardiaBloq=false;}
      if(f.stun>0&&!--f.stun&&f.pose===22)f.recovery=24;
      else if(f.recovery>0)f.recovery--;
      if(f.evadeDelay>0)f.evadeDelay--;
      if(f.evade>0)f.evade--;
      if(onGround&&f.guard&&!f.low&&cmd.tap&&cmd.move===-f.dir&&!f.evadeDelay&&!f.recovery){
        f.evade=23;f.evadeDelay=54;f.age=0;
      }
      if(f.landing>0)f.landing--;
      if(f.dash>0)f.dash--;
      if(!f.move&&!f.stun&&!f.guard&&!f.landing&&!f.recovery&&!f.evade) {
        if(f.queued){
          const {kind,direction:aim}=f.queued;f.queued=null;
          if(kind==='mostro'){
            f.meter=0;this.startAttack(f,19,kind);
          }else if(kind==='normal'){
            const combo=f.comboTime>0?f.combo:0;
            const seq=!onGround?15:aim==='down'?13:aim==='neutral'?10+combo:14;
            this.startAttack(f,seq,kind,aim);
          }else{
            this.startAttack(f,specialPoses[aim],kind,aim);
          }
        } else if(cmd.jump&&onGround&&!cmd.down) {
          f.vy=style.jump||5.65;f.y=.01;f.vx=cmd.move*style.speed*1.25;
          this.events.push('salto');
        } else if(cmd.tap&&onGround&&cmd.move) {
          if(f.tapDir===cmd.move&&this.ticks-f.lastTap<17)f.dash=16;
          f.tapDir=cmd.move;f.lastTap=this.ticks;
        }
      }
      const move=f.move;
      if(move){
        move.viewTick=move.t;
        if(move.kind==='special'&&move.direction==='up'&&move.t===move.wind-2){
          f.vy=Math.max(f.vy,3.6);f.y=Math.max(f.y,.01);f.vx=f.dir*1.2;
        }
      }
      let speed=0;
      if(!onGround||f.y>0) {
        speed=f.vx;f.y+=f.vy;f.vy-=.32;
        if(f.y<=0){f.y=0;f.vy=0;f.landing=5;}
      } else if(f.move) {
        if(move.t<move.wind+2){
          const advance=move.kind==='normal'?(move.direction==='down'?.35:1.55):
            ({forward:2.4,down:1.55,neutral:f.id===1?.4:1.6,back:0,up:.5})[move.direction];
          speed=f.dir*advance;
        }else if(move.kind==='special'&&move.direction==='back'&&move.t>=move.wind+move.active){
          speed=-f.dir*.75;
        }
      } else if(f.evade) {
        speed=-f.dir*(f.evade>12?2.1:0);
      } else if(!f.guard&&!f.stun&&!f.low&&!f.landing&&!f.recovery) {
        speed=(cmd.move||0)*style.speed*(f.dash?1.8:1);
      }
      f.x=clamp(f.x+speed+f.kick,17,this.width-17);f.kick*=.73;
      const seq=f.move?.seq||(f.stun?f.pose:f.recovery?23:f.evade?26:f.guard?(f.low?25:24):f.y>0?(f.vx*f.dir>.3?7:f.vx*f.dir<-.3?8:6):
        f.landing?9:f.low?5:f.dash&&speed?4:speed?(speed*f.dir>0?2:3):1);
      if(f.anim!==seq){f.anim=seq;f.age=0;}
    }
    startAttack(f,seq,kind='normal',direction='neutral',sound=true) {
      const [wind,active,recover,base,type]=attacks[seq];
      const damage=kind==='special'&&seq<16?base+4:base;
      f.move={seq,kind,direction,wind,active,total:wind+active+recover,damage,type,t:0,
        viewTick:0,hit:false};
      f.age=0;
      if(sound)this.events.push(kind==='mostro'?'mostro':kind==='special'?'especial':'aire');
    }
    contact(f,g) {
      const m=f.move;
      if(!m||g.evade>14||m.hit||m.t<m.wind||m.t>=m.wind+m.active)return null;
      const body=worldBands(g,false);
      for(const [l,b,r,t] of worldBands(f,true)){
        for(const [gl,gb,gr,gt] of body){
          const x0=Math.max(l,gl),x1=Math.min(r,gr),y0=Math.max(b,gb),y1=Math.min(t,gt);
          if(x0>=x1||y0>=y1)continue;
          const block=g.guard&&(f.x-g.x)*g.dir>0&&(m.type==='medio'||(m.type==='bajo')===g.low);
          return {m,block,x:(x0+x1)/2,y:(y0+y1)/2};
        }
      }
      return null;
    }
    hit(f,g,{m,block,x,y},side) {
      let rotura=false;
      if(block){
        g.guardia-=Math.round(GUARDIA_COSTO[m.kind]*roster[f.id].power);g.guardiaPausa=55;
        if(g.guardia<=0){g.guardia=0;g.guardiaBloq=true;g.guard=false;block=false;rotura=true;g.guardiaPausa=GUARDIA_MAREO+20;}
      }
      this.contacts.push({x,y,block,rotura,mostro:m.kind==='mostro',quien:f===this.f[0]?0:1});
      m.hit=true;
      const damage=block?0:Math.round(m.damage*roster[f.id].power);
      g.hp=Math.max(0,g.hp-damage);
      g.meter=clamp(g.meter+(block?11:damage*2),0,100);
      if(m.kind!=='mostro')f.meter=clamp(f.meter+(block?10:20),0,100);
      g.kick=f.dir*(block?1.05:m.kind==='normal'?1.45:3.3);
      if(!block) {
        g.stun=m.seq===19?29:(m.seq>=16?17:11);
        if(rotura){g.stun=Math.max(g.stun,GUARDIA_MAREO);g.mareo=GUARDIA_MAREO;}
        g.pose=m.seq===19?22:20;g.anim=g.pose;g.age=0;
        g.move=null;
        if(m.seq>=10&&m.seq<=12){f.combo=(m.seq-9)%3;f.comboTime=47;}
        if(side===0)this.score+=damage*10;
      }
      this.events.push(rotura?'rotura':block?(m.kind==='normal'?'bloqueo':'bloqueoEsp'):m.kind==='mostro'?'golpeMostro':m.kind==='special'?'impactoEsp':'golpe');
    }
    step(cmd) {
      this.contacts.length=0;
      if(this.phase==='over')return;
      if(this.phase==='ready'){
        if(this.delay<=bufferTicks && cmd.do){
          const p=this.f[0];
          p.queued={kind:cmd.do,direction:attackDirection(cmd,p.dir),until:this.ticks+1};
        }
        if(--this.delay===0){this.phase='fight';this.events.push('pelea');}
        return;
      }
      if(this.phase==='roundEnd'){
        this.f.forEach(f=>f.age++);
        if(--this.delay===0){
          if(this.wins.includes(2)){this.phase='over';this.events.push('final');}
          else this.newRound();
        }
        return;
      }
      this.ticks++;this.time--;
      const [p,c]=this.f;
      if(!p.move)p.dir=p.x<=c.x?1:-1;
      if(!c.move)c.dir=c.x>=p.x?-1:1;
      this.plan(p,cmd);this.plan(c,this.cpu(c,p));
      if(Math.abs(p.x-c.x)<25&&Math.abs(p.y-c.y)<21) {
        const center=(p.x+c.x)/2, dir=p.x<=c.x?1:-1;
        p.x=clamp(center-12.5*dir,17,this.width-17);
        c.x=clamp(p.x+25*dir,17,this.width-17);
        p.x=c.x-25*dir;
      }
      const pHit=this.contact(p,c),cHit=this.contact(c,p);
      if(pHit)this.hit(p,c,pHit,0);
      if(cHit)this.hit(c,p,cHit,1);
      for(const f of this.f)if(f.move&&++f.move.t>=f.move.total)f.move=null;
      if(!p.hp||!c.hp||this.time<=0) {
        this.finishRound(p.hp===c.hp?null:p.hp>c.hp?0:1);
      }
    }
  }
  window.MostroCombate={roster,stages,Match,clamp,poseFrame,worldBands,battleHz,VIDA_MAX,ROUND_SEG};
})();




