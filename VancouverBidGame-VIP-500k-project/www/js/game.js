(() => {
const D=DATA, L=Logic, $=s=>document.querySelector(s);
const KEY='vancouver-bid-sponsor500-v1';
const item=id=>D.items.find(i=>i.id===id);
const num=v=>(Math.round(v*100)/100).toLocaleString('ru-RU',{maximumFractionDigits:2});
const g=v=>`<span class="money">${num(v)}<i class="gm" role="img" aria-label="грам"></i></span>`;
const gt=v=>`<span class="money">${num(v)} грам</span>`;
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
let S=load(), timers=[], A=null, screen='title';

function load(){
  try{ const s=JSON.parse(localStorage.getItem(KEY)); if(s&&s.v===1){const n=L.newState(); return {...n,...s,up:{...n.up,...s.up}};} }catch(e){}
  return L.newState();
}
function save(){ try{localStorage.setItem(KEY,JSON.stringify(S));}catch(e){} }
const hasSave=()=>S.auctions>0||S.inv.length>0;
function later(fn,ms){const t=setTimeout(fn,ms);timers.push(t);return t;}
function clearTimers(){timers.forEach(clearTimeout);timers=[];}

/* ---------- звук ---------- */
const sfx=Sound.fx;

const onEnter=(el,fn)=>el.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();e.stopPropagation();fn();}});
function toast(msg){const t=document.createElement('div');t.className='toast';t.innerHTML=msg;$('#toasts').appendChild(t);setTimeout(()=>t.remove(),3200);}

/* ---------- каркас ---------- */
function hud(){
  const need=L.xpNeed(S.level);
  $('#hud').innerHTML=`<div class="lvl"><b>${S.level}</b></div>
  <div class="xpbox"><span><b class="nick">${esc(S.nick)}</b> · ${L.rank(S.level)}</span><div class="bar"><i style="width:${100*S.xp/need}%"></i></div><small>${S.xp} / ${need} XP</small></div>
  <div class="bal">${g(S.gram)}</div>
  <button class="icon" id="snd" aria-label="Звук">${S.sound?'🔊':'🔇'}</button>`;
  $('#snd').onclick=()=>{S.sound=!S.sound;save();Sound.apply();hud();};
}
const svg=d=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const NAV=[['map',svg('M12 21s-7-6.2-7-11.5a7 7 0 0114 0C19 14.8 12 21 12 21zM12 12a2.5 2.5 0 100-5 2.5 2.5 0 000 5z'),'Локации'],
 ['inv',svg('M3 8l9-5 9 5v9l-9 5-9-5zM3 8l9 5 9-5M12 13v9'),'Склад'],['shop',svg('M14 6a4 4 0 005 5l-9 9a2.8 2.8 0 01-4-4l9-9zM14 6l3-3 1 4 4 1-3 3'),'Улучшения'],
 ['coll',svg('M7 4h10v5a5 5 0 01-10 0zM7 6H4a3 3 0 003 5M17 6h3a3 3 0 01-3 5M12 14v4M8 21h8'),'Коллекция'],['stats',svg('M12 12a4 4 0 100-8 4 4 0 000 8zM4 21c1-5 15-5 16 0'),'Профиль']];
const applyGfx=()=>{document.body.dataset.gfx=S.gfx;};
/* реклама: ссылка открывается в Telegram или браузере; кнопка копирования — запасной путь */
function promo(){
  const row=(url,icon,title,text)=>url?`<a class="promo" href="${url}" target="_blank" rel="noopener"><span>${icon}</span><div><b>${title}</b><small>${text}</small></div><em>Открыть</em></a>
    <button type="button" class="copy" data-copy="${url}">Скопировать ссылку</button>`
   :`<div class="promo soon"><span>${icon}</span><div><b>${title}</b><small>Ссылка скоро появится</small></div></div>`;
  return `<div class="promos"><small class="dim">Реклама</small>${row(PROMO.chat,'💬','Наш Telegram-чат','Заходи: обсудим лоты и окупы')}${row(PROMO.channel,'📣','Наш Telegram-канал','Новости и обновления игры')}</div>`;
}
document.addEventListener('click',e=>{
  if(e.target.closest('button')&&!e.target.closest('.bids,#custombid'))sfx.click();
  const c=e.target.closest('[data-copy]'); if(!c)return; const url=c.dataset.copy;
  const fail=()=>modal(`<h2>Ссылка</h2><p class="link">${url}</p><button type="button" class="btn" data-close>Закрыть</button>`);
  navigator.clipboard?navigator.clipboard.writeText(url).then(()=>toast('Ссылка скопирована'),fail):fail();
});
function go(name){
  clearTimers(); A=null; screen=name;
  document.body.dataset.screen=name; applyGfx();
  $('#nav').innerHTML=NAV.map(([id,i,t])=>`<button data-go="${id}" class="${id===name?'on':''}"><span>${i}</span>${t}${id==='inv'&&S.inv.length?`<em>${S.inv.length}</em>`:''}</button>`).join('');
  $('#nav').querySelectorAll('button').forEach(b=>b.onclick=()=>go(b.dataset.go));
  hud(); ({title,map,inv,shop,coll,stats,settings})[name]();
  $('#main').scrollTop=0;
}

/* ---------- обложка ---------- */
function title(){
  $('#main').innerHTML=`<div class="cover">${Cover.svg()}
   <div class="coverbtns"><button class="btn big" id="play">${hasSave()?'ПРОДОЛЖИТЬ':'ИГРАТЬ'}</button>
   <button class="btn ghost" id="how">Как играть</button><button class="btn ghost" id="cfg">⚙ Настройки</button></div>
   ${promo()}
   <p class="note">Фан-игра. Грамы здесь игровые: их нельзя купить, вывести или обменять. Не связана с Telegram и CrazyGames.</p></div>`;
  $('#play').onclick=()=>{sfx.mine();S.nick?go('map'):askNick(()=>go('map'));};
  $('#how').onclick=help; $('#cfg').onclick=()=>go('settings');
}
function askNick(done){
  const m=modal(`<h2>${S.nick?'Сменить ник':'Как тебя зовут на аукционе?'}</h2><div class="nickform">
  <input id="nickin" maxlength="16" autocomplete="off" placeholder="Твой ник" value="${esc(S.nick)}">
  <small class="dim">От 2 до 16 символов</small><button type="button" class="btn big" id="nickok">Готово</button><button type="button" class="btn ghost" data-close>Отмена</button></div>`);
  const submit=()=>{const v=m.querySelector('#nickin').value.trim().slice(0,16);
    if(v.length<2){toast('Ник слишком короткий');return;} S.nick=v;save();m.hidden=true;sfx.coin();done();};
  m.querySelector('#nickok').onclick=submit; onEnter(m.querySelector('#nickin'),submit);
  m.querySelector('#nickin').focus();
}
function help(){
  modal(`<h2>Как играть</h2><ol class="how">
  <li><b>Осмотр.</b> Води фонариком по тёмному гаражу, пока не села батарея. Задержи луч на предмете — он попадёт в заметки.</li>
  <li><b>Торги.</b> Перебивай ботов. Своя ставка — введи сумму и нажми Enter. Пробел или Enter — обычная ставка.</li>
  <li><b>Вскрытие.</b> Гараж открывается, предметы оцениваются по очереди. Можно окупиться, а можно уйти в минус.</li>
  <li><b>Коробки.</b> Внутри может быть пусто, а может лежать редкий подарок.</li>
  <li><b>Подделки.</b> Блёклый подарок без блеска ✦ — скорее всего фейк и стоит 0.</li>
  <li><b>Рост.</b> За каждый аукцион дают XP. Уровень, победы и грамы открывают новые локации.</li></ol>
  <button class="btn" data-close>Понятно</button>`);
}
function modal(html){const m=$('#modal');m.innerHTML=`<div class="sheet">${html}</div>`;m.hidden=false;m.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>m.hidden=true);return m;}

/* ---------- локации ---------- */
function map(){
  const broke = S.gram < L.openingBid({typical:L.typicalValue(0)})*3 && !S.inv.length;
  const fin=S.unlocked.includes('vault')?`<div class="card finale"><h3>🗝️ Гараж №0</h3><p>${S.ending?'Легенда пройдена. Можно пережить финал ещё раз.':'Последний лот Ванкувера. Соперник один.'}</p>
   ${Ending.ready(S)?`<button class="btn big" id="final">Финальный аукцион</button>`:`<p class="meta">Побед в тайном сейфе: ${S.vaultWins} / ${Ending.NEED_VAULT_WINS}</p>`}</div>`:'';
  $('#main').innerHTML=`<h1>Локации</h1>${fin}${broke?`<button class="card job" id="job">🧹 Баланс на нуле. Подработать грузчиком: +15 G</button>`:''}
  <div class="grid locs">${D.locations.map((l,i)=>{
    const open=S.unlocked.includes(l.id), can=!open&&L.canUnlock(S,i);
    const req=(ok,t)=>`<li class="${ok?'ok':''}">${ok?'✔':'✖'} ${t}</li>`;
    return `<div class="card loc ${open?'':'locked'}" style="--a:${l.color[0]};--b:${l.color[1]}">
    <div class="num">${i+1}</div><h3>${l.name}</h3><p>${l.desc}</p>
    <p class="meta">Обычный лот ≈ ${g(L.typicalValue(i))}</p>
    ${open?`<button class="btn" data-play="${i}">На аукцион</button>`:
    `<ul class="req">${req(S.level>=l.lvl,'Уровень '+l.lvl)}${req(S.wins>=l.wins,`Побед: ${S.wins}/${l.wins}`)}${req(S.gram>=l.fee,'Взнос '+g(l.fee))}</ul>
     <button class="btn" data-open="${i}" ${can?'':'disabled'}>🔒 Открыть</button>`}</div>`}).join('')}</div>${promo()}`;
  const f=$('#final'); if(f) f.onclick=()=>{ if(S.gram<500){toast('Для финала нужно хотя бы 500 грамов');return;} inspect(5,Ending.lot(S)); };
  const j=$('#job'); if(j) j.onclick=()=>{S.gram=L.round(S.gram+15);save();go('map');};
  document.querySelectorAll('[data-play]').forEach(b=>b.onclick=()=>inspect(+b.dataset.play));
  document.querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>{
    const i=+b.dataset.open; if(!L.canUnlock(S,i))return; S.gram=L.round(S.gram-D.locations[i].fee); S.unlocked.push(D.locations[i].id); save(); sfx.win(); toast('Открыта локация: '+D.locations[i].name); go('map');
  });
}

/* ---------- сцена гаража ---------- */
const iconOf=t=>t.type==='junk'?t.icon:t.type==='empty'?'':item(t.id).icon;
const boxHtml=inner=>`<span class="crate"><i class="flap l"></i><i class="flap r"></i><span class="inside">${inner||''}</span><span class="front">?</span></span>`;
function thingHtml(t,k,cls=''){
  const look=t.type==='junk'?'junk':t.type==='fake'?'gift fake':t.type==='gift'?'gift '+(item(t.id).nft?'nft':''):'void';
  const body=t.boxed?boxHtml(iconOf(t)||'<small>пусто</small>'):`<span class="obj">${iconOf(t)}</span>`;
  return `<div class="thing ${look} ${t.boxed?'isbox':''} ${t.xray?'xray':''} ${cls}" data-k="${k}" style="left:${t.x}%;bottom:${[66,39,7][t.row]}%">${body}</div>`;
}
function garageHtml(lot,{id='garage',mode='',cls=()=>''}={}){
  const l=D.locations[lot.loc];
  return `<div class="garage ${mode}" id="${id}" style="--a:${l.color[0]};--b:${l.color[1]}">
  <i class="lamp"></i><i class="shelf s1"></i><i class="shelf s2"></i><i class="floor"></i>
  ${lot.things.map((t,k)=>thingHtml(t,k,cls(t,k))).join('')}
  ${mode.includes('dark')?'<div class="shade"></div>':''}${mode.includes('opening')?'<div class="door"><b>VANCOUVER BID</b></div>':''}</div>`;
}

/* ---------- осмотр с фонариком ---------- */
function noteFor(t){
  if(t.boxed&&!t.xray) return '📦 Закрытая коробка';
  if(t.type==='empty') return '📭 Коробка пустая';
  if(t.type==='junk') return `${t.icon} ${t.name}`;
  const it=item(t.id);
  if(t.flagged) return `${it.icon} ${it.name} — <b class="bad">похоже на ПОДДЕЛКУ</b>`;
  return `${it.icon} ${it.name} · ${g(L.marketPrice(S,t.id))}`;
}
function inspect(i,special){
  if(!special&&S.gram < L.openingBid({typical:L.typicalValue(i)})){toast('Не хватает грамов даже на стартовую ставку');return;}
  clearTimers(); screen='inspect'; document.body.dataset.screen='inspect';
  const lot=special||L.makeLot(S,i), loc=lot.final?{name:'Гараж №0',color:D.locations[i].color}:D.locations[i];
  lot.things.filter(t=>t.boxed).sort(()=>Math.random()-0.5).slice(0,S.up.xray).forEach(t=>t.xray=true);
  const loupe=[0,.35,.6,.9][S.up.loupe];
  lot.things.forEach(t=>{ if(t.type==='fake'&&Math.random()<loupe) t.flagged=true; });
  let drone='';
  if(S.up.drone){const e=[0,.45,.3,.15][S.up.drone], mid=lot.value*L.rnd(1-e/2,1+e/2); drone=`<div class="drone">🛸 Дрон: лот стоит примерно ${g(mid*(1-e))} – ${g(mid*(1+e))}</div>`;}
  const time=12+4*S.up.battery, radius=[62,80,100,125][S.up.light];
  $('#main').innerHTML=`<div class="stagehead"><h2>${loc.name}</h2><span id="clock"></span></div>
  <div class="battery"><i id="batt"></i></div>
  ${garageHtml(lot,{mode:'dark'})}
  ${drone}<div class="notes"><h4>Заметки <small id="cnt">0 / ${lot.things.length}</small></h4><ul id="notes"><li class="dim">Води фонариком и задерживай луч на предметах</li></ul></div>
  <button class="btn big" id="start">К торгам ▶</button>`;
  const G=$('#garage'), seen=new Set(); let pos=null;
  G.style.setProperty('--r',radius+'px'); sfx.door();
  const move=e=>{
    const r=G.getBoundingClientRect(), off=e.pointerType==='touch'?45:0;
    pos={x:e.clientX-r.left-G.clientLeft,y:e.clientY-r.top-G.clientTop-off};
    G.style.setProperty('--x',pos.x+'px');G.style.setProperty('--y',pos.y+'px');
  };
  G.onpointermove=move; G.onpointerdown=e=>{try{G.setPointerCapture(e.pointerId)}catch(_){} move(e);};
  const start=Date.now(), dwell={}; let last=start;
  const tick=()=>{
    const now=Date.now(), dt=now-last; last=now; const left=Math.max(0,time-(now-start)/1000);
    $('#batt').style.width=100*left/time+'%'; $('#clock').textContent='🔋 '+Math.ceil(left)+' с';
    if(pos) G.querySelectorAll('.thing').forEach(el=>{
      const k=+el.dataset.k; if(seen.has(k))return;
      const cx=el.offsetLeft+el.offsetWidth/2, cy=el.offsetTop+el.offsetHeight/2;
      if(Math.hypot(cx-pos.x,cy-pos.y)<radius*0.6){ dwell[k]=(dwell[k]||0)+dt;
        if(dwell[k]>280){ if(!seen.size)$('#notes').innerHTML=''; seen.add(k); el.classList.add('seen'); sfx.spot();
          $('#notes').insertAdjacentHTML('beforeend',`<li>${noteFor(lot.things[k])}</li>`); $('#cnt').textContent=seen.size+' / '+lot.things.length; } }
    });
    if(left<=0) begin(); else later(tick,80);
  };
  const begin=()=>{clearTimers();auction(lot,seen);};
  $('#start').onclick=begin; tick(); $('#main').scrollTop=0;
}

/* ---------- торги ---------- */
function auction(lot,seen){
  const notes=[...seen].map(k=>noteFor(lot.things[k]));
  screen='auction'; document.body.dataset.screen='auction';
  A={lot,bots:lot.final?Ending.boss():L.makeBots(lot),price:L.openingBid(lot),leader:null,phase:0,over:false,passed:false};
  $('#main').innerHTML=`<div class="stagehead"><h2>Торги</h2><span>${D.locations[lot.loc].name}</span></div>
  <div class="rivals">${A.bots.map((b,i)=>`<div class="rival" id="bot${i}"><span>${b.icon}</span><b>${b.name}</b><small></small></div>`).join('')}</div>
  <div class="podium"><small id="who">Стартовая цена</small><div id="price">${g(A.price)}</div><div id="call">Кто больше?</div></div>
  <div class="bids"><button class="btn big" id="b1"></button><button class="btn" id="b3"></button></div>
  <div class="custom"><input id="amt" type="number" step="0.01" min="0" inputmode="decimal" placeholder="Своя сумма"><button type="button" class="btn ghost" id="custombid">Поставить</button></div>
  <button class="btn ghost" id="pass">Пас</button>
  ${garageHtml(lot,{id:'preview',mode:'mini',cls:(t,k)=>seen.has(k)?'':'unseen'})}
  <details class="notes" open><summary>Мои заметки</summary><ul>${notes.length?notes.map(n=>`<li>${n}</li>`).join(''):'<li class="dim">Ничего не разглядел 🙈</li>'}</ul></details>`;
  $('#b1').onclick=()=>playerBid(nextBid(1));
  $('#b3').onclick=()=>playerBid(nextBid(4));
  const custom=()=>{const v=parseFloat($('#amt').value);if(!isNaN(v)){if(playerBid(v))$('#amt').value='';$('#amt').blur();}};
  $('#custombid').onclick=custom; onEnter($('#amt'),custom);
  $('#pass').onclick=pass;
  refresh(); schedule(); $('#main').scrollTop=0;
}
const nextBid=m=>A.leader===null&&m===1?A.price:L.round(A.price+L.stepFor(A.lot,A.price)*m);
function refresh(){
  if(!A||!$('#b1'))return;
  const me=A.leader==='me';
  [['#b1',1,'Ставка'],['#b3',4,'Рывок']].forEach(([s,m,t])=>{const v=nextBid(m);$(s).innerHTML=`${t} ${g(v)}`;$(s).disabled=me||A.over||v>S.gram;});
  $('#price').innerHTML=g(A.price); $('#pass').disabled=me||A.over;
  $('#who').textContent=A.leader===null?'Стартовая цена':me?'Лидирует '+esc(S.nick)+' (ты)':'Лидирует '+A.bots[A.leader].name;
  $('.podium').classList.toggle('mine',me);
  A.bots.forEach((b,i)=>{const el=$('#bot'+i);el.classList.toggle('lead',A.leader===i);el.classList.toggle('out',b.out);});
}
function playerBid(v){
  if(!A||A.over||A.leader==='me')return false; v=L.round(v);
  if(v<nextBid(1)){toast('Минимальная ставка: '+g(nextBid(1)));return false;}
  if(v>S.gram){toast('Не хватает грамов');return false;}
  A.price=v;A.leader='me';A.phase=0;$('#call').textContent='Ставка принята!';sfx.mine();refresh();schedule();return true;
}
function botTurn(){
  const need=nextBid(1);
  const able=[];
  A.bots.forEach((b,i)=>{ if(A.leader===i)return; if(b.limit>=need) able.push(i); else if(!b.out){b.out=true;$('#bot'+i+' small').textContent='Пас';} });
  if(!able.length)return false;
  const i=L.pick(able), b=A.bots[i]; let v=need;
  if(Math.random()<b.jump) v=Math.min(b.limit,L.round(need+L.stepFor(A.lot,A.price)*L.int(2,5)));
  A.price=L.round(Math.max(need,v));A.leader=i;A.phase=0;
  A.bots.forEach((x,k)=>{if(!x.out)$('#bot'+k+' small').textContent='';});
  $('#bot'+i+' small').textContent=Math.random()<0.45?L.pick(b.lines):'Ставка!';
  $('#call').textContent=b.name+' повышает!';sfx.bid();return true;
}
/* очередь: боты отвечают с паузой; тишина → «раз», «два», «продано» */
function schedule(){
  clearTimers(); if(!A||A.over)return;
  const phaseNow=A.phase;
  later(()=>{
    const eager = phaseNow===0?0.92:phaseNow===1?0.8:0.65;
    if(Math.random()<eager && botTurn()){refresh();schedule();return;}
    A.phase++;
    const alive=A.bots.some((b,i)=>i!==A.leader&&b.limit>=nextBid(1));
    if(A.phase===1)$('#call').textContent=A.leader===null?'Кто даст первую цену?':'Раз…';
    else if(A.phase===2){$('#call').textContent=A.leader===null?'Последний шанс…':'Два…';}
    else if(A.phase>=3){
      if(alive&&botTurn()){refresh();schedule();return;}
      return finish();
    }
    sfx.tick();refresh();schedule();
  }, phaseNow===0?L.rnd(700,1500):1500);
}
function pass(){
  if(!A||A.over||A.leader==='me')return;
  A.passed=true;
  let guard=0; while(guard++<500 && botTurn()){}
  finish();
}
function finish(){
  if(!A||A.over)return; A.over=true; clearTimers(); sfx.hammer(); $('#call').textContent='ПРОДАНО!'; refresh();
  const a=A; later(()=>a.leader==='me'?open(a):lost(a),700);
}
function endAuction(a,won,profit,extra=0){
  S.auctions++; const xp=L.auctionXp(a.lot.loc,won,profit)+extra; const ups=L.addXp(S,xp); L.tickMarket(S); save(); hud();
  ups.forEach(u=>toast(`⬆️ Уровень ${u.level}! Бонус +${g(u.bonus)}`));
  return xp;
}
function lost(a){
  sfx.lose();
  const who=a.leader===null?null:a.bots[a.leader];
  const value=a.lot.value, theirs=L.round(value-a.price);
  const xp=endAuction(a,false,0);
  screen='result';
  $('#main').innerHTML=`<div class="result">
  <h2>${who?who.icon+' '+who.name+' забирает лот':'🚪 Лот никто не купил'}</h2>
  ${garageHtml(a.lot,{id:'preview',mode:'shown'})}
  ${who?`<p>Цена: ${g(a.price)} · внутри было на ${g(value)}</p><p class="${theirs>0?'bad':'good'}">${theirs>0?'Соперник заработал '+g(theirs):'Хорошо, что ты не переплатил: соперник в минусе на '+g(-theirs)}</p>`:`<p>Внутри было на ${g(value)}</p>`}
  <p class="xpgain">+${xp} XP</p>
  <button class="btn big" id="again">${a.lot.final?'Взять реванш':'Следующий лот'}</button><button class="btn ghost" id="back">К локациям</button>${S.auctions%4===0?promo():''}</div>`;
  $('#again').onclick=()=>inspect(a.lot.loc,a.lot.final?Ending.lot(S):null); $('#back').onclick=()=>go('map');
}
/* вскрытие: деньги и предметы фиксируются сразу, анимация — только показ */
function open(a){
  screen='open'; document.body.dataset.screen='open';
  const price=a.price, value=a.lot.value, profit=L.round(value-price);
  S.gram=L.round(S.gram-price); S.spent=L.round(S.spent+price); S.wins++; if(a.lot.loc===5&&!a.lot.final) S.vaultWins++;
  const fresh=[], mine=[]; let junkSum=0;
  const rows=a.lot.things.map((t,k)=>{
    const box=t.boxed?'Из коробки · ':'';
    if(t.type==='gift'){const it=item(t.id); const isNew=!S.found[t.id]; if(isNew){S.found[t.id]=1;fresh.push(t.id);} else S.found[t.id]++;
      mine.push(S.uid); S.inv.push({u:S.uid++,id:t.id,bd:t.bd,num:t.num});
      return {k,icon:it.icon,name:it.name,v:L.sellPrice(S,t.id),tag:box+(it.nft?'NFT':'Подарок')+(isNew?' · НОВОЕ':''),cls:it.nft?'nft':'',treasure:t.treasure};}
    if(t.type==='junk'){junkSum+=t.value;return {k,icon:t.icon,name:t.name,v:t.value,tag:box+'Хлам · продан сразу',cls:'junk'};}
    if(t.type==='empty') return {k,icon:'📭',name:'Пустая коробка',v:0,tag:'Внутри ничего',cls:'junk'};
    return {k,icon:item(t.id).icon,name:item(t.id).name,v:0,tag:box+'ПОДДЕЛКА',cls:'fakecard'};
  }).sort((x,y)=>x.v-y.v);
  S.gram=L.round(S.gram+junkSum); S.earned=L.round(S.earned+junkSum); S.best=Math.max(S.best,profit);
  const xp=endAuction(a,true,profit,fresh.length*10);
  $('#main').innerHTML=`<div class="result"><h2>${esc(S.nick)}, лот твой за ${g(price)}!</h2>
  ${garageHtml(a.lot,{id:'reveal',mode:'opening'})}
  <div class="counter"><div><small>Заплачено</small><b>${gt(price)}</b></div><div><small>Насчитано</small><b id="total">${gt(0)}</b></div></div>
  <div id="sum" hidden><div class="verdict ${profit>=0?'good':'bad'}">${profit>=0?'ОКУП +':'МИНУС '}${gt(profit)}</div>
  <p><span class="xpgain">+${xp} XP</span></p>${a.lot.jackpot?'<p class="jack">💥 В этом гараже был редкий предмет из более дорогой локации!</p>':''}</div>
  <div class="acts" id="acts" hidden><button class="btn big" id="sellall">Продать добычу</button><button class="btn" id="keep">Оставить на складе</button></div>
  <button class="btn ghost" id="skip">Открыть всё сразу</button><div class="loot" id="loot"></div></div>`;
  $('#main').scrollTop=0;
  const R=$('#reveal'); let k=0, total=0, fast=false;
  /* показ одного предмета: подсветить → открыть коробку → цена → в сумму */
  const show=r=>{
    const el=R.querySelector(`[data-k="${r.k}"]`); el.classList.remove('now'); el.classList.add('done');
    el.insertAdjacentHTML('beforeend',`<em class="tag ${r.v?'':'zero'}">${gt(r.v)}</em>`);
    if(r.cls==='fakecard') el.classList.add('exposed');
    total=L.round(total+r.v); $('#total').innerHTML=gt(total); $('#total').className=total>=price?'good':'';
    $('#loot').insertAdjacentHTML('afterbegin',`<div class="lootrow ${r.cls}"><span>${r.icon}</span><div><b>${r.name}</b><small>${r.tag}</small></div><em>+${gt(r.v)}</em></div>`);
  };
  const finale=()=>{$('#sum').hidden=false;$('#acts').hidden=false;$('#skip').hidden=true;profit>=0?sfx.win():sfx.lose();if(profit>=0&&S.gfx==='max')confetti();};
  const step=()=>{
    if(k>=rows.length) return finale();
    const r=rows[k++], el=R.querySelector(`[data-k="${r.k}"]`), boxed=el.classList.contains('isbox');
    el.classList.add('now'); if(boxed) sfx.box();
    later(()=>{ el.classList.add('opened'); later(()=>{ show(r); r.treasure?sfx.jackpot():r.v?sfx.coin():sfx.lose(); later(step,450); }, boxed?500:100); }, boxed?550:300);
  };
  $('#skip').onclick=()=>{ if(fast)return; fast=true; clearTimers(); R.classList.add('instant');
    rows.forEach(r=>{const el=R.querySelector(`[data-k="${r.k}"]`); if(!el.classList.contains('done')){el.classList.add('opened');show(r);}}); finale(); };
  const after=()=>{
    if(a.lot.final){$('#acts').innerHTML=`<button type="button" class="btn big" id="story">Открыть конверт ✉️</button><button class="btn ghost" id="back">К локациям</button>`;
      $('#story').onclick=()=>Ending.play(S,key=>{S.ending=key;save();go('map');});}
    else{$('#acts').innerHTML=`<button class="btn big" id="again">Следующий лот</button><button class="btn ghost" id="back">К локациям</button>${S.auctions%4===0?promo():''}`;$('#again').onclick=()=>inspect(a.lot.loc);}
    $('#back').onclick=()=>go('map');};
  $('#sellall').onclick=()=>{const got=sell(mine);toast('Продано на '+g(got)+' (комиссия 2%)');after();};
  $('#keep').onclick=after;
  sfx.door(); later(step,1500);
}
function confetti(){
  const c=document.createElement('div');c.className='confetti';
  c.innerHTML=Array.from({length:60},()=>`<i style="left:${Math.random()*100}%;--d:${Math.random()*.8}s;--h:${Math.random()*360};--x:${Math.random()*120-60}px"></i>`).join('');
  document.body.appendChild(c);setTimeout(()=>c.remove(),3600);
}
function sell(uids){
  let sum=0; S.inv=S.inv.filter(x=>{if(!uids.includes(x.u))return true;sum+=L.sellPrice(S,x.id);return false;});
  sum=L.round(sum);S.gram=L.round(S.gram+sum);S.earned=L.round(S.earned+sum);save();hud();if(sum)sfx.mine();return sum;
}
const trend=id=>{const m=S.market[id]||1,p=Math.round((m-1)*100);return `<span class="${p>0?'good':p<0?'bad':'dim'}">${p>0?'▲':p<0?'▼':'•'} ${Math.abs(p)}%</span>`;};

/* ---------- склад, магазин, коллекция, профиль ---------- */
const nftCard=(it,x,foot,cls='')=>`<div class="card gcard ${it.nft?'nft':''} ${cls}" ${x?`data-view="${x.u}"`:''}>${NFT.art(it,x?NFT.meta(x):null)}<b>${it.name}</b>${foot}</div>`;
function inv(){
  const list=[...S.inv].sort((a,b)=>L.sellPrice(S,b.id)-L.sellPrice(S,a.id));
  const total=list.reduce((s,x)=>s+L.sellPrice(S,x.id),0);
  $('#main').innerHTML=`<h1>Склад</h1><p class="dim">Рынок меняется после каждого аукциона: можно придержать подарок до роста. Нажми на подарок, чтобы рассмотреть.</p>
  ${list.length?`<button class="btn" id="all">Продать всё за ${g(total)}</button><div class="grid cards">${list.map(x=>{const it=item(x.id);return nftCard(it,x,`<small>${trend(x.id)}</small><button class="btn" data-u="${x.u}">${g(L.sellPrice(S,x.id))}</button>`)}).join('')}</div>`:'<div class="empty">📭<p>Пока пусто. Выиграй лот!</p></div>'}`;
  const a=$('#all'); if(a)a.onclick=()=>{toast('Продано на '+g(sell(S.inv.map(x=>x.u))));go('inv');};
  const sellOne=u=>{sell([u]);sfx.coin();const y=$('#main').scrollTop;go('inv');$('#main').scrollTop=y;};
  document.querySelectorAll('[data-u]').forEach(b=>b.onclick=e=>{e.stopPropagation();sellOne(+b.dataset.u);});
  document.querySelectorAll('[data-view]').forEach(c=>c.onclick=()=>view(+c.dataset.view,sellOne));
}
function view(u,sellOne){
  const x=S.inv.find(i=>i.u===u); if(!x)return; const it=item(x.id), m=NFT.meta(x), b=NFT.BACKDROPS[m.bd];
  const row=(a,c)=>`<tr><td>${a}</td><td>${c}</td></tr>`;
  const md=modal(`${NFT.art(it,it.nft?m:null,'big')}<h2>${it.name}</h2><table class="stats">
  ${it.nft?row('Номер','#'+m.num)+row('Фон',b[0]+' · '+b[3]+'%')+row('Класс',NFT.tier(it.price)[0]):row('Тип','Обычный подарок · '+it.stars+' ⭐')}
  ${row('Рынок',g(L.marketPrice(S,it.id))+' '+trend(it.id))}</table>
  <button type="button" class="btn big" id="vsell">Продать за ${g(L.sellPrice(S,it.id))}</button><button type="button" class="btn ghost" data-close>Закрыть</button>`);
  md.querySelector('#vsell').onclick=()=>{md.hidden=true;sellOne(u);};
}
function settings(){
  const q=[['low','Низкая','Без анимаций и эффектов. Для слабых телефонов'],['mid','Средняя','Анимации и мягкие тени'],['max','Максимальная','Пыль в луче, блеск карточек, конфетти']];
  const slider=(k,t)=>`<label class="slider">${t}<input type="range" min="0" max="100" value="${Math.round(S.vol[k]*100)}" data-vol="${k}"></label>`;
  $('#main').innerHTML=`<h1>Настройки</h1><h3>Графика</h3><div class="gfx">${q.map(([k,n,d])=>`<button type="button" data-q="${k}" class="${S.gfx===k?'on':''}"><b>${n}</b><small>${d}</small></button>`).join('')}</div>
  <h3>Звук</h3><div class="card">${slider('music','🎵 Музыка')}${slider('fx','🔊 Эффекты')}<button type="button" class="btn ghost" id="mute">${S.sound?'Выключить весь звук':'Включить звук'}</button></div>
  <button type="button" class="btn" id="done">Готово</button>`;
  document.querySelectorAll('[data-q]').forEach(b=>b.onclick=()=>{S.gfx=b.dataset.q;save();go('settings');});
  document.querySelectorAll('[data-vol]').forEach(i=>{i.oninput=()=>{S.vol={...S.vol,[i.dataset.vol]:i.value/100};save();Sound.apply();};i.onchange=()=>{if(i.dataset.vol==='fx')sfx.coin();};});
  $('#mute').onclick=()=>{S.sound=!S.sound;save();Sound.apply();go('settings');};
  $('#done').onclick=()=>go(S.nick?'map':'title');
}
function shop(){
  $('#main').innerHTML=`<h1>Улучшения</h1><div class="grid cards wide">${D.upgrades.map(u=>{const l=S.up[u.id],c=u.cost[l];return `<div class="card up"><span>${u.icon}</span><div><b>${u.name}</b><small>${u.desc}</small><div class="pips">${u.cost.map((_,i)=>`<i class="${i<l?'on':''}"></i>`).join('')}</div></div>
  <button class="btn" data-up="${u.id}" ${c===undefined||c>S.gram?'disabled':''}>${c===undefined?'МАКС':g(c)}</button></div>`}).join('')}</div>`;
  document.querySelectorAll('[data-up]').forEach(b=>b.onclick=()=>{const u=D.upgrades.find(x=>x.id===b.dataset.up),c=u.cost[S.up[u.id]];if(c===undefined||c>S.gram)return;S.gram=L.round(S.gram-c);S.up[u.id]++;save();sfx.win();go('shop');});
}
function coll(){
  const n=Object.keys(S.found).length;
  $('#main').innerHTML=`<h1>Коллекция ${n} / ${D.items.length}</h1><div class="bar"><i style="width:${100*n/D.items.length}%"></i></div>
  <p class="dim">Цены: снимок рынка от 28.11.2026 (floor) с игровыми колебаниями.</p>
  <div class="grid cards small">${D.items.map(it=>{const f=S.found[it.id];return `<div class="card gcard ${it.nft?'nft':''} ${f?'':'unknown'}">${NFT.art(it,null)}<b>${f?it.name:'???'}</b><small>${g(L.marketPrice(S,it.id))}</small>${f?`<em>×${f}</em>`:''}</div>`}).join('')}</div>`;
}
function stats(){
  const row=(a,b)=>`<tr><td>${a}</td><td>${b}</td></tr>`;
  $('#main').innerHTML=`<h1>${esc(S.nick)}</h1><p class="dim">${L.rank(S.level)}</p><table class="stats">${row('Уровень',S.level)}${row('Аукционов',S.auctions)}${row('Побед',S.wins)}${row('Потрачено на лоты',g(S.spent))}${row('Выручка с продаж',g(S.earned))}${row('Лучший окуп',g(S.best))}${row('Открыто локаций',S.unlocked.length+' / '+D.locations.length)}${S.ending?row('Концовка',S.ending==='boss'?'👑 Босс Ванкувера':'🌅 Новый новичок'):''}</table>
  <button class="btn ghost" id="cfg">⚙ Настройки</button><button class="btn ghost" id="ren">Сменить ник</button><button class="btn ghost" id="how">Как играть</button><button class="btn ghost" id="cov">Обложка</button><button class="btn ghost" id="intro">Заставка</button><button class="btn danger" id="reset">Начать заново</button>
  ${promo()}<div class="credits">${CREDITS}</div>`;
  $('#cfg').onclick=()=>go('settings');
  $('#ren').onclick=()=>askNick(()=>go('stats')); $('#intro').onclick=()=>Splash.show();
  $('#how').onclick=help; $('#cov').onclick=()=>go('title');
  $('#reset').onclick=()=>{const m=modal(`<h2>Стереть прогресс?</h2><p>Ник, уровень, грамы и склад пропадут.</p><button class="btn danger" id="yes">Да, заново</button><button class="btn ghost" data-close>Отмена</button>`);m.querySelector('#yes').onclick=()=>{S=L.newState();save();m.hidden=true;go('title');};};
}

document.addEventListener('keydown',e=>{
  if(Splash.visible()||screen!=='auction'||!A||e.repeat||!$('#modal').hidden)return;
  if((e.code==='Space'||e.key==='Enter')&&e.target.tagName!=='INPUT'){e.preventDefault();playerBid(nextBid(1));}
});
/* кнопка «Назад» на Android */
window.gameBack=()=>{ if(!$('#ending').hidden){$('#ending').hidden=true;return true;} if(Splash.visible()){Splash.hide();return true;} if(!$('#modal').hidden){$('#modal').hidden=true;return true;} if(screen==='auction'||screen==='inspect'){toast('Сначала закончи аукцион (или нажми «Пас»)');return true;} if(screen!=='title'){go(screen==='map'?'title':'map');return true;} return false; };
go('title');
Sound.init(()=>S);
Splash.init(()=>S.sound);
})();
