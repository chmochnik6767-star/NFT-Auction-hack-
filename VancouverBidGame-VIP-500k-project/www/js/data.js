/* Цены — снимок floorprice.is (floor, GRAM) от 28.11.2026. Обычные подарки: Stars × $0.015 / курс GRAM ≈ $0.966. */
const DATA = (() => {
  const regular = [
    ['heart','Love Heart','💝',15],['teddy','Teddy Bear','🧸',15],['giftbox','Gift Box','🎁',25],['rose','Red Rose','🌹',25],
    ['cake','Birthday Cake','🎂',50],['bouquet','Bouquet of Flowers','💐',50],['rocket','Rocket','🚀',50],['champagne','Champagne Bottle','🍾',50],
    ['trophy','Trophy','🏆',100],['ring','Diamond Ring','💍',100],['gem','Gem','💎',100]
  ].map(([id,name,icon,stars]) => ({id,name,icon,stars,price:+(stars*0.015/0.966).toFixed(2),nft:false}));

  const nft = [
    // тир 1
    ['lunarsnake','Lunar Snake','🐍',4.82],['vicecream','Vice Cream','🍧',4.86],['ramen','Instant Ramen','🍜',4.88],['lolpop','Lol Pop','🍭',4.97],
    ['deskcal','Desk Calendar','📅',6.42],['swagbag','Swag Bag','👜',6.70],['witchhat','Witch Hat','🧙',6.63],['swordl','Light Sword','🗡️',7.33],
    // тир 2
    ['evileye','Evil Eye','🧿',9.63],['santahat','Santa Hat','🎅',9.04],['jellybunny','Jelly Bunny','🐰',10.6],['tophat','Top Hat','🎩',11.1],
    ['jingle','Jingle Bells','🔔',11.8],['sakura','Sakura Flower','🌸',12.4],['pumpkin','Mad Pumpkin','🎃',13.8],['broom','Flying Broom','🧹',14.3],
    // тир 3
    ['crystal','Crystal Ball','🔮',15.1],['lovepotion','Love Potion','🧪',18.2],['dryer','Ionic Dryer','💨',19.1],['stiletto','Sky Stilettos','👠',24.8],
    ['cupid','Cupid Charm','💘',26.4],['rarebird','Rare Bird','🐦',32.1],['skull','Electric Skull','💀',33.3],['rosee','Eternal Rose','🥀',33.5],
    // тир 4
    ['genie','Genie Lamp','🪔',39.2],['toybear','Toy Bear','🐻',41.2],['neko','Neko Helmet','😺',45.2],['voodoo','Voodoo Doll','🪆',45.7],
    ['cigar','Vintage Cigar','🚬',48.2],['frog','Kissed Frog','🐸',55.5],['watch','Swiss Watch','⌚',69.4],['potion','Magic Potion','⚗️',77.9],
    // тир 5
    ['perfume','Perfume Bottle','🧴',87.7],['lowrider','Low Rider','🚗',93.6],['arm','Mighty Arm','💪',139.9],['westside','Westside Sign','🤟',146],
    ['lootbag','Loot Bag','💰',149],['astral','Astral Shard','🌠',149.9],['glasses','Durov’s Glasses','🕶️',155],['helmet','Heroic Helmet','⛑️',201.9],
    // тир 6
    ['cat','Scared Cat','🙀',278.4],['peach','Precious Peach','🍑',305],['cap','Durov’s Cap','🧢',416.5],['dog','Resistance Dog','🐕',513],
    ['icup','Intelligence Cup','🥈',1380],['acup','Algorithm Cup','🏅',1530],['locket','Heart Locket','❤️‍🔥',1575],['socks','Snow Mittens','🧤',9.69],
    ['pepe','Plush Pepe','👑',6650]
  ].map(([id,name,icon,price]) => ({id,name,icon,price,nft:true}));

  /* 11 обычных + 49 NFT = коллекция из 60 предметов */
  const items = [...regular, ...nft];

  const junk = [['📰','Пачка старых газет'],['🪑','Старый стул'],['🛞','Лысая шина'],['📺','Сломанный телевизор'],['🧰','Ржавые инструменты'],['🛹','Треснувший скейт'],['🏒','Сломанная клюшка'],['🪣','Ведро краски']];

  const locations = [
    {id:'eastvan',name:'East Van — гаражи',desc:'Пыльные гаражи за домами. С них всё начинается.',min:4.8,max:7.4,nft:[0,2],lvl:1,wins:0,fee:0,color:['#3b2f2a','#17110f']},
    {id:'port',name:'Порт Ванкувера',desc:'Контейнеры с невостребованным грузом.',min:6,max:15,nft:[1,3],lvl:3,wins:3,fee:60,color:['#1f3a4a','#0b151c']},
    {id:'gastown',name:'Gastown — антикварный склад',desc:'Кирпичные подвалы старого города.',min:14,max:34,nft:[1,3],lvl:6,wins:8,fee:200,color:['#4a2a1f','#190c08']},
    {id:'yaletown',name:'Yaletown — лофты',desc:'Кладовые модных лофтов.',min:33,max:80,nft:[1,3],lvl:10,wins:16,fee:600,color:['#2c2f55','#0e0f20']},
    {id:'westvan',name:'West Vancouver — особняки',desc:'Гаражи с видом на океан.',min:85,max:210,nft:[1,3],lvl:15,wins:28,fee:1800,color:['#1f4636','#091810']},
    {id:'vault',name:'Coal Harbour — тайный сейф',desc:'Закрытые торги. Здесь прячут Plush Pepe.',min:200,max:7000,nft:[1,3],lvl:21,wins:45,fee:6000,color:['#4a3b12','#171204']}
  ];

  const bots = [
    {name:'Дед Степан',icon:'👴',mood:0.80,jump:0.03,lines:['Дороговато…','Ну, ещё разок.','В моё время дешевле было.']},
    {name:'Лиза Флип',icon:'👩‍💼',mood:0.97,jump:0.08,lines:['Это окупится.','Считаю маржу…','Беру!']},
    {name:'Макс Кит',icon:'🐳',mood:1.15,jump:0.25,lines:['Деньги не проблема.','Поднимаю!','Моё.']},
    {name:'Крипто Кевин',icon:'🧑‍💻',mood:1.08,jump:0.18,lines:['To the moon!','Холдим.','Флор растёт!']},
    {name:'Тётя Роза',icon:'👵',mood:0.88,jump:0.05,lines:['Ой, там мишка!','Ещё чуть-чуть.','Внукам подарю.']},
    {name:'Тихий Джин',icon:'🕵️',mood:1.00,jump:0.04,lines:['…','Хм.','Я видел достаточно.']},
    {name:'Бруно',icon:'🧔',mood:0.93,jump:0.15,lines:['Не отдам!','Давай ещё!','Это мой гараж.']},
    {name:'Ника NFT',icon:'👩‍🎤',mood:1.04,jump:0.10,lines:['Редкий фон, чую.','Хочу в коллекцию.','Плюс шаг.']}
  ];

  const upgrades = [
    {id:'light',name:'Мощный фонарик',icon:'🔦',desc:'Шире луч',cost:[25,120,500]},
    {id:'battery',name:'Батарея',icon:'🔋',desc:'+4 секунды осмотра',cost:[20,90,350]},
    {id:'xray',name:'Рентген-сканер',icon:'🩻',desc:'Просвечивает ещё одну закрытую коробку',cost:[60,300,1200]},
    {id:'drone',name:'Дрон-инспектор',icon:'🛸',desc:'Примерная оценка лота (точнее с уровнем)',cost:[100,450,1600]},
    {id:'loupe',name:'Лупа эксперта',icon:'🔍',desc:'Шанс распознать подделку: 35 / 60 / 90%',cost:[50,250,900]},
    {id:'trader',name:'Связи на маркете',icon:'🤝',desc:'+4% к цене продажи',cost:[150,700,2500]}
  ];

  const ranks = [[1,'Новичок из гаража'],[3,'Перекупщик'],[6,'Антиквар'],[10,'Владелец лофта'],[15,'Магнат'],[21,'Босс пентхауса']];
  return {items,junk,locations,bots,upgrades,ranks};
})();
if (typeof module !== 'undefined') module.exports = DATA;
