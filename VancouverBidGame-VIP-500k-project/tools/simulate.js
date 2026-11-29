/* Симулятор баланса: node tools/simulate.js */
const L=require('../www/js/logic.js'), D=require('../www/js/data.js');
const top=b=>Math.max(...b.map(x=>x.limit));
console.log('Локация            средн.лот  цена/ценность(медиана)  окуп,если перебить всех  | игрок с неполной информацией: побед, окуп, средний итог');
D.locations.forEach((loc,i)=>{
  const s=L.newState(), N=40000; let sum=0,ratio=[],plus=0,w=0,wp=0,net=0;
  for(let n=0;n<N;n++){
    const lot=L.makeLot(s,i), t=top(L.makeBots(lot)), price=Math.max(t,L.openingBid(lot))*1.03;
    sum+=lot.value; ratio.push(price/lot.value); if(lot.value>price)plus++;
    /* игрок видит ~70% ценности с ошибкой и торгуется до 90% своей оценки */
    const seen=lot.things.reduce((a,x)=>a+(Math.random()<0.7?L.itemValue(s,x):0),0);
    const lim=(0.6*seen/0.7+0.4*lot.typical)*0.9;
    if(lim>price){w++;if(lot.value>price)wp++;net+=lot.value-price;}
  }
  ratio.sort((a,b)=>a-b);
  console.log(loc.id.padEnd(10),(sum/N).toFixed(1).padStart(8),ratio[N/2|0].toFixed(2).padStart(12),(100*plus/N).toFixed(0).padStart(16)+'%   |',(100*w/N).toFixed(0)+'%',(100*wp/w).toFixed(0)+'%',(net/w).toFixed(1));
});
