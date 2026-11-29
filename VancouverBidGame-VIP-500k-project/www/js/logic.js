/* Чистая игровая логика без DOM — используется игрой и симулятором баланса. */
const nftRoll = typeof NFT!=='undefined' ? NFT.roll : (r=>Math.floor(r()*9));
const Logic = (D => {
  const FEE = 0.02; // комиссия p2p-продажи подарков в Telegram с ноября 2026
  const rnd = (a,b,r=Math.random) => a + r()*(b-a);
  const int = (a,b,r=Math.random) => Math.floor(rnd(a,b+1,r));
  const pick = (a,r=Math.random) => a[Math.floor(r()*a.length)];
  const round = v => Math.round(v*100)/100;
  const gauss = (r=Math.random) => Math.sqrt(-2*Math.log(1-r()))*Math.cos(2*Math.PI*r());

  function newState(){
    return {v:1,nick:'',gram:500000,xp:0,level:1,wins:0,auctions:0,spent:0,earned:0,best:0,unlocked:['eastvan'],
      up:{light:0,battery:0,xray:0,drone:0,loupe:0,trader:0},inv:[],found:{},market:{},sound:true,uid:1,gfx:'mid',vol:{fx:0.8,music:0.4},vaultWins:0,ending:''};
  }
  const nftPool = loc => D.items.filter(i => i.nft && i.price>=loc.min && i.price<=loc.max);
  /* дешёвое выпадает чаще дорогого */
  function weighted(pool,r){
    const w = pool.map(i => Math.pow(i.price,-1.15)), sum = w.reduce((a,b)=>a+b,0);
    let x = r()*sum;
    for (let i=0;i<pool.length;i++){ x-=w[i]; if (x<=0) return pool[i]; }
    return pool[pool.length-1];
  }
  const marketPrice = (s,id) => round(D.items.find(i=>i.id===id).price * (s.market[id]||1));
  const sellPrice = (s,id) => round(marketPrice(s,id) * (1-FEE) * (1+0.04*s.up.trader));

  function makeLot(s,locIdx,r=Math.random){
    const loc = D.locations[locIdx], pool = nftPool(loc), things = [];
    const add = (o) => things.push(o);
    const nNft = int(loc.nft[0],loc.nft[1],r);
    for (let i=0;i<nNft;i++) add({type:'gift',id:weighted(pool,r).id});
    /* джекпот: предмет из следующей локации */
    let jackpot=false;
    if (r()<0.04){ const nx=D.locations[locIdx+1]; const p = nx? nftPool(nx) : D.items.filter(i=>i.price>1000); add({type:'gift',id:weighted(p,r).id}); jackpot=true; }
    const regs = D.items.filter(i=>!i.nft);
    for (let i=int(1,3,r);i>0;i--) add({type:'gift',id:pick(regs,r).id});
    for (let i=int(1,2,r);i>0;i--){ const j=pick(D.junk,r); add({type:'junk',icon:j[0],name:j[1],value:round(loc.min*rnd(0,0.04,r))}); }
    if (r()<0.25) add({type:'fake',id:pick(pool,r).id});
    things.forEach(t=>t.boxed = r()<0.25);
    /* ценная находка в коробке */
    if (r()<0.06){ const nx=D.locations[locIdx+1]; const p = nx? nftPool(nx) : D.items.filter(i=>i.price>1000); things.push({type:'gift',id:weighted(p,r).id,boxed:true,treasure:true}); jackpot=true; }
    /* пустые коробки: снаружи не отличить от полных */
    for (let i=int(0,2,r);i>0 && things.length<12;i--) things.push({type:'empty',boxed:true});
    things.length=Math.min(things.length,12);
    things.forEach(t=>{ if(t.type==='gift'){t.bd=nftRoll(r); t.num=1+Math.floor(r()*90000);} });
    /* расстановка: 2 полки и пол, по 4 места */
    const cells=[...Array(12).keys()].sort(()=>r()-0.5);
    things.forEach((t,i)=>{
      const c=cells[i];
      t.x = 4 + (c%4)*24 + rnd(0,6,r); t.row = Math.floor(c/4);
    });
    const value = round(things.reduce((a,t)=>a+itemValue(s,t),0));
    const typical = typicalValue(locIdx);
    return {loc:locIdx,things,value,typical,jackpot};
  }
  function itemValue(s,t){ return t.type==='gift' ? sellPrice(s,t.id) : t.type==='junk' ? t.value : 0; }

  const typCache = [];
  function typicalValue(i){
    if (typCache[i]) return typCache[i];
    const loc=D.locations[i], p=nftPool(loc);
    const w=p.map(x=>Math.pow(x.price,-1.15)), sum=w.reduce((a,b)=>a+b,0);
    const avg=p.reduce((a,x,k)=>a+x.price*w[k],0)/sum;
    return typCache[i] = round(avg*(loc.nft[0]+loc.nft[1])/2 + 1.4);
  }

  /* Боты видят лот не полностью: смесь настоящей цены и «средней по локации» плюс ошибка. */
  function makeBots(lot,r=Math.random){
    const n=int(3,4,r);
    return [...D.bots].sort(()=>r()-0.5).slice(0,n).map(b=>{
      const guess = 0.55*Math.min(lot.value, lot.typical*3) + 0.45*lot.typical;
      let limit = guess * b.mood * Math.exp(0.24*gauss(r)) * 0.80;
      if (r()<0.05) limit*=1.35; // азарт
      return {...b,limit:round(limit),out:false};
    });
  }
  const openingBid = lot => round(Math.max(0.5, lot.typical*0.2));
  const stepFor = (lot,cur) => { const raw=Math.max(lot.typical*0.05, cur*0.06); const q = raw<1?0.1:raw<10?0.5:raw<100?1:10; return round(Math.max(q,Math.round(raw/q)*q)); };

  const xpNeed = lvl => Math.round(45*Math.pow(lvl,1.2));
  /* возвращает список новых уровней */
  function addXp(s,n){
    s.xp+=n; const ups=[];
    while (s.xp>=xpNeed(s.level)){ s.xp-=xpNeed(s.level); s.level++; const bonus=s.level*3; s.gram=round(s.gram+bonus); ups.push({level:s.level,bonus}); }
    return ups;
  }
  const auctionXp = (locIdx,won,profit) => Math.round((15 + (won?25:0) + (profit>0?20:0)) * (1+locIdx*0.45));

  function tickMarket(s,r=Math.random){
    D.items.forEach(i=>{
      let m=s.market[i.id]||1;
      m += (1-m)*0.08 + rnd(-0.04,0.04,r)*(i.nft?1:0);
      s.market[i.id]=Math.min(1.25,Math.max(0.8,m));
    });
  }
  const canUnlock = (s,i) => { const l=D.locations[i]; return s.level>=l.lvl && s.wins>=l.wins && s.gram>=l.fee && s.unlocked.includes(D.locations[i-1].id); };
  const rank = lvl => D.ranks.filter(r=>lvl>=r[0]).pop()[1];

  return {FEE,rnd,int,pick,round,newState,makeLot,makeBots,openingBid,stepFor,itemValue,sellPrice,marketPrice,xpNeed,addXp,auctionXp,tickMarket,canUnlock,rank,typicalValue};
})(typeof DATA!=='undefined'?DATA:require('./data.js'));
if (typeof module !== 'undefined') module.exports = Logic;
