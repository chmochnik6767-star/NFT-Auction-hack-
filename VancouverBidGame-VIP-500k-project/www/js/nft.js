/* Свои карточки коллекционных подарков: фон, узор, номер, редкость. Значки — системные эмодзи. */
const NFT = (() => {
  const BACKDROPS=[
    ['Ночной океан','#3f7fd0','#12264d',22],['Изумруд','#3fbf8a','#0c3b34',18],['Закат','#ff9a5a','#6b1f3a',16],['Аметист','#a77bea','#2c1660',14],
    ['Малина','#f06a9b','#571338',12],['Графит','#8d97a8','#1d2230',9],['Лёд','#a9e6ff','#27607f',6],['Золото','#ffdd75','#7a4a05',2.5],['Чёрный бархат','#4a4a55','#050507',0.5]];
  const roll=(r=Math.random)=>{let x=r()*100;for(let i=0;i<BACKDROPS.length;i++){x-=BACKDROPS[i][3];if(x<=0)return i;}return 0;};
  /* у старых сохранений фона и номера нет — выводим их из номера предмета */
  const meta=x=>({bd:x.bd??(x.u*7)%BACKDROPS.length,num:x.num??1000+(x.u*7919)%90000});
  const tier=p=>p>=270?['Легендарный','leg']:p>=85?['Эпический','epic']:p>=30?['Редкий','rare']:p>=9?['Необычный','unc']:['Обычный','com'];
  const art=(it,m,cls='')=>{
    if(!it.nft) return `<div class="art plain ${cls}"><span class="ico">${it.icon}</span></div>`;
    const b=BACKDROPS[m?m.bd:0];
    const pat=Array.from({length:8},(_,i)=>`<i style="--n:${i}">${it.icon}</i>`).join('');
    return `<div class="art ${tier(it.price)[1]} ${cls}" style="--c1:${b[1]};--c2:${b[2]}"><div class="pat">${pat}</div><span class="ico">${it.icon}</span>${m?`<small class="serial">#${m.num}</small>`:''}</div>`;
  };
  return {BACKDROPS,roll,meta,tier,art};
})();
