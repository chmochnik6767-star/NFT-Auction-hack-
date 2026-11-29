/* Финал: «Гараж №0» и две концовки */
const Ending = (() => {
  const NEED_VAULT_WINS=3;
  const ready=s=>s.unlocked.includes('vault')&&(s.vaultWins||0)>=NEED_VAULT_WINS;
  /* особый лот и соперник с высоким лимитом */
  function lot(s){
    const place=(id,x,row,extra={})=>({type:'gift',id,x,row,bd:7,num:1,boxed:false,...extra});
    const things=[place('pepe',40,0,{boxed:true}),place('locket',12,1),place('cap',68,1),place('trophy',28,2),
      {type:'junk',icon:'🔨',name:'Старый деревянный молоток',value:1,x:60,row:2,boxed:false},{type:'empty',x:76,row:0,boxed:true}];
    const value=Logic.round(things.reduce((a,t)=>a+Logic.itemValue(s,t),0));
    return {loc:5,things,value,typical:2500,jackpot:false,final:true};
  }
  const boss=()=>[{name:'Мистер Икс',icon:'🎩',mood:1,jump:.3,limit:Logic.round(Logic.rnd(2800,4200)),out:false,
    lines:['Этот гараж ждал меня.','Ты уверен, новичок?','Я помню твой первый лот.','Выше.']}];
  const story=nick=>[
    ['🚪','На дне гаража №0 лежит ключ и конверт. На конверте твоим почерком не написано ничего. Чужим — «Для '+nick+'».'],
    ['🎩','Мистер Икс снимает шляпу. «Тридцать лет я искал того, кто дойдёт от пыльных гаражей East Van до этой двери».'],
    ['🔦','Он протягивает тебе старый фонарик. «Это был первый аукцион Ванкувера. Я купил пустую коробку за один грам и всё равно вернулся на следующий день».'],
    ['📦','Ты открываешь последнюю коробку. Внутри нет подарка. Там список всех лотов, которые ты выиграл и проиграл.'],
    ['⚖️','«Молоток теперь свободен, — говорит он. — Что будешь делать, '+nick+'?»']];
  const finals={
    boss:['👑','БОСС ВАНКУВЕРА','Ты забираешь молоток. Утром весь город знает новое имя на табличке тайного сейфа. Соперники всё так же перебивают ставки, но теперь стартовую цену называешь ты.'],
    pass:['🌅','НОВЫЙ НОВИЧОК','Ты отдаёшь фонарик парню, который мнётся у гаража в East Van с пятьюдесятью грамами в кармане. «Свети в дальний угол», — говоришь ты и уходишь встречать рассвет над заливом.']};
  function play(s,done){
    const el=document.getElementById('ending'), steps=story(s.nick); let i=0;
    const text=t=>String(t).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
    el.hidden=false;
    const scene=()=>{
      const [ico,t]=steps[i], last=i===steps.length-1;
      el.innerHTML=`<div class="scene"><div class="sico">${ico}</div><p>${text(t)}</p>
        ${last?'<button class="btn big" data-end="boss">Забрать молоток</button><button class="btn ghost" data-end="pass">Передать дальше</button>':'<button class="btn big" id="nextscene">Дальше</button>'}</div>`;
      Sound.fx.spot();
      const n=el.querySelector('#nextscene'); if(n)n.onclick=()=>{i++;scene();};
      el.querySelectorAll('[data-end]').forEach(b=>b.onclick=()=>final(b.dataset.end));
    };
    const final=key=>{
      const [ico,title,t]=finals[key]; done(key); Sound.fx.jackpot();
      el.innerHTML=`<div class="scene"><div class="sico">${ico}</div><h2>${title}</h2><p>${t}</p>
      <div class="roll"><div><b>${text(s.nick)}</b><span>${s.auctions} аукционов · ${s.wins} побед</span>${Cover.logo()}<div class="credits">${CREDITS}</div><b>Спасибо за игру!</b></div></div>
      <button class="btn big" id="endclose">Играть дальше</button></div>`;
      el.querySelector('#endclose').onclick=()=>{el.hidden=true;};
    };
    scene();
  }
  return {NEED_VAULT_WINS,ready,lot,boss,play};
})();
