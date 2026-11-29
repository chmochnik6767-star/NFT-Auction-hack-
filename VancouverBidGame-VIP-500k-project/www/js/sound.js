/* Весь звук синтезируется на лету: эффекты, реверберация, фоновая музыка, джингл. */
function makeKit(ac){
  const master=ac.createDynamicsCompressor(), fxBus=ac.createGain(), musBus=ac.createGain();
  master.connect(ac.destination); fxBus.connect(master); musBus.connect(master);
  /* «гаражное» эхо */
  const rev=ac.createConvolver(), len=Math.floor(ac.sampleRate*1.4), ir=ac.createBuffer(2,len,ac.sampleRate);
  for(let c=0;c<2;c++){const d=ir.getChannelData(c);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,3);}
  rev.buffer=ir; const wet=ac.createGain(); wet.gain.value=0.28; rev.connect(wet); wet.connect(fxBus);
  const nb=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate), nd=nb.getChannelData(0);
  for(let i=0;i<nd.length;i++)nd[i]=Math.random()*2-1;
  const env=(at,dur,vol,att,bus,echo)=>{const v=ac.createGain();v.gain.setValueAtTime(0.0001,at);
    v.gain.exponentialRampToValueAtTime(vol,at+att);v.gain.exponentialRampToValueAtTime(0.0001,at+dur);v.connect(bus);if(echo)v.connect(rev);return v;};
  const tone=(f,o={})=>{const {at=0,dur=0.3,type='sine',vol=0.2,to,att=0.008,bus=fxBus,echo=true}=o,t=ac.currentTime+0.02+at,s=ac.createOscillator();
    s.type=type;s.frequency.setValueAtTime(f,t);if(to)s.frequency.exponentialRampToValueAtTime(to,t+dur);
    s.connect(env(t,dur,vol,att,bus,echo));s.start(t);s.stop(t+dur+0.05);};
  const noise=(o={})=>{const {at=0,dur=0.2,f=1000,to,q=1,vol=0.3,att=0.005,type='bandpass',bus=fxBus,echo=true}=o,t=ac.currentTime+0.02+at;
    const s=ac.createBufferSource(),fl=ac.createBiquadFilter();s.buffer=nb;s.loop=true;fl.type=type;fl.Q.value=q;
    fl.frequency.setValueAtTime(f,t);if(to)fl.frequency.exponentialRampToValueAtTime(to,t+dur);
    s.connect(fl).connect(env(t,dur,vol,att,bus,echo));s.start(t,Math.random());s.stop(t+dur+0.05);};
  /* колокольчик/монета: несколько негармонических призвуков */
  const bell=(f,at=0,vol=0.12,dur=0.6)=>[[1,1],[2.76,.45],[5.4,.2]].forEach(([m,k])=>tone(f*m,{at,dur:dur/Math.sqrt(m),vol:vol*k}));
  const knock=(at=0,vol=0.8)=>{tone(190,{at,dur:.22,vol,to:55});tone(420,{at,dur:.07,vol:vol*.4,type:'triangle',to:260});noise({at,dur:.06,f:2200,vol:vol*.5});};
  const fx={
    click:()=>{noise({dur:.04,f:3200,q:2,vol:.15,echo:false});},
    bid:()=>{tone(392,{dur:.18,type:'triangle',vol:.22});tone(784,{dur:.1,vol:.08});noise({dur:.03,f:1800,vol:.12});},
    mine:()=>{tone(523,{dur:.16,type:'triangle',vol:.24});tone(784,{at:.07,dur:.28,type:'triangle',vol:.22});},
    tick:()=>{tone(1100,{dur:.06,vol:.1,type:'square'});knock(0,.18);},
    hammer:()=>{knock(0,.7);knock(.16,.9);},
    spot:()=>bell(1568,0,.05,.35),
    coin:()=>{bell(1319,0,.1,.35);bell(1976,.07,.09,.5);},
    box:()=>{noise({dur:.18,f:700,to:250,q:.8,vol:.45});noise({at:.2,dur:.12,f:1400,vol:.25});knock(.02,.2);},
    door:()=>{noise({dur:1.3,f:180,to:520,q:.7,vol:.5,att:.15,type:'lowpass'});for(let i=0;i<13;i++){noise({at:i*.095,dur:.05,f:1500+i*70,q:6,vol:.22});}knock(1.32,.5);},
    win:()=>{[523,659,784,1047].forEach((f,i)=>{tone(f,{at:i*.1,dur:.5,type:'triangle',vol:.2});bell(f*2,i*.1,.04,.5);});[523,659,784].forEach(f=>tone(f,{at:.42,dur:1,type:'sawtooth',vol:.03}));},
    lose:()=>{[330,311,262].forEach((f,i)=>tone(f,{at:i*.18,dur:.4,type:'triangle',vol:.2,to:f*.96}));},
    jackpot:()=>{fx.win();for(let i=0;i<14;i++)bell(1200+Math.random()*1800,.5+i*.07,.06,.4);}
  };
  /* ворота → два удара молотка → фанфара → блеск */
  const intro=()=>{
    noise({dur:1.1,f:100,to:2600,vol:.35,att:.8});tone(41,{dur:1.15,type:'sawtooth',vol:.14,to:82,att:.5});
    for(let i=0;i<9;i++)noise({at:i*.1,dur:.05,f:1400+i*120,q:7,vol:.16});
    knock(1.1,.8);knock(1.38,1);tone(55,{at:1.38,dur:.9,vol:.5,to:35});
    [392,523,659,784,1047].forEach((f,i)=>{tone(f,{at:1.7+i*.11,dur:.45,type:'triangle',vol:.17});tone(f/2,{at:1.7+i*.11,dur:.25,type:'square',vol:.035});});
    [131,262,330,392,523,659].forEach(f=>{tone(f,{at:2.3,dur:2.2,type:'triangle',vol:.1,att:.05});tone(f*1.006,{at:2.3,dur:2.2,type:'sawtooth',vol:.018,att:.2});});
    for(let i=0;i<8;i++)bell([2093,2637,3136,4186][i%4],2.4+i*.1,.045,.8);
  };
  /* спокойный бит: 4 аккорда по такту */
  const CHORDS=[[220,262,330,392],[175,220,262,330],[262,330,392,494],[196,247,294,370]], BEAT=60/78;
  const bar=(n,at)=>{const c=CHORDS[n%4],o={bus:musBus,echo:false};
    c.forEach(f=>tone(f,{...o,at,dur:BEAT*3.9,type:'triangle',vol:.045,att:.35}));
    [0,1.5,2].forEach(b=>tone(c[0]/2,{...o,at:at+b*BEAT,dur:BEAT*.8,vol:.16,att:.02}));
    [0,2].forEach(b=>tone(110,{...o,at:at+b*BEAT,dur:.2,vol:.22,to:42}));
    [1,3].forEach(b=>noise({...o,at:at+b*BEAT,dur:.14,f:1700,vol:.07}));
    for(let i=0;i<8;i++)noise({...o,at:at+i*BEAT/2,dur:.04,f:8000,type:'highpass',vol:i%2?.025:.04});
    if(n%2)[c[3],c[2],c[1]].forEach((f,i)=>tone(f*2,{...o,at:at+(1+i*.75)*BEAT,dur:.6,vol:.035}));
  };
  return {ac,fx,intro,bar,barLen:BEAT*4,fxBus,musBus};
}

const Sound = (() => {
  let kit=null, cfg=()=>({sound:true,vol:{fx:.8,music:.4}}), timer=null, next=0, n=0;
  function get(){ if(!kit){try{kit=makeKit(new (window.AudioContext||window.webkitAudioContext)());apply();}catch(e){}} return kit; }
  function apply(){ if(!kit)return; const c=cfg(); kit.fxBus.gain.value=c.sound?c.vol.fx:0; kit.musBus.gain.value=c.sound?c.vol.music:0; }
  const fx=new Proxy({},{get:(_,name)=>()=>{const c=cfg();if(!c.sound||!c.vol.fx)return;const k=get();if(!k)return;try{k.ac.resume();apply();k.fx[name]();}catch(e){}}});
  /* музыка планируется чуть заранее, чтобы не было рывков */
  function music(){
    if(timer)return;
    timer=setInterval(()=>{const c=cfg();
      if(!kit||kit.ac.state!=='running'||!c.sound||!c.vol.music||document.hidden||(window.Splash&&Splash.visible()))return;
      const now=kit.ac.currentTime; if(next<now)next=now+0.1;
      if(next-now<0.4){kit.bar(n++,next-now);next+=kit.barLen;}
    },150);
    document.addEventListener('pointerdown',()=>{const k=get();if(k)k.ac.resume();});
    document.addEventListener('visibilitychange',()=>{if(kit){document.hidden?kit.ac.suspend():kit.ac.resume();}});
  }
  return {get,fx,apply,init:f=>{cfg=f;apply();music();}};
})();
