// Навчальні ціни. Проміжні розрахунки в копійках.
export const GAMES=Object.freeze([
['uno','UNO','Для компанії',299,2,10,20],['dobble','Dobble','Для компанії',499,2,8,15],
['codenames','Кодові імена','Для компанії',849,4,8,30],['dixit','Dixit','Для компанії',1399,3,8,30],
['kittens','Вибухові кошенята','Для компанії',699,2,5,15],['monopoly','Монополія','Сімейні',1199,2,6,90],
['carcassonne','Каркасон','Сімейні',1299,2,5,45],['catan','Катан','Сімейні',1799,3,4,90],
['azul','Азул','Сімейні',1599,2,4,45],['ticket','Ticket to Ride: Європа','Сімейні',2199,2,5,60],
['splendor','Splendor','Стратегії',1499,2,4,30],['wonders','7 Wonders','Стратегії',1999,3,7,45],
['pandemic','Пандемія','Кооперативні',1699,2,4,60],['mars','Тераформування Марса','Стратегії',2799,1,5,120],
['wingspan','Крила','Стратегії',2499,1,5,70],['chess','Шахи','Для двох',599,2,2,60],
['hive','Вулик','Для двох',1099,2,2,20],['patchwork','Печворк','Для двох',1199,2,2,30],
['jungle','Jungle Speed','Для компанії',799,2,10,20],['hanabi','Hanabi','Кооперативні',599,2,5,25],
].map(([id,title,genre,price,minPlayers,maxPlayers,minutes])=>Object.freeze({id,title,genre,price,minPlayers,maxPlayers,minutes})));
export const PLANS=Object.freeze({starter:{title:'Легкий старт',price:699,games:1},family:{title:'Сімейний вечір',price:1199,games:2},expert:{title:'Ігровий клуб',price:1699,games:3}});
export const TERMS=Object.freeze({'1':0,'3':5,'6':10,'12':15});
export const PACKS=Object.freeze({none:0,gift:80,premium:150});
const fail=(field,error)=>({ok:false,field,error});
const integer=(raw,max)=>typeof raw==='string'&&/^\d+$/.test(raw.trim())&&Number.isSafeInteger(Number(raw))&&Number(raw)>=1&&Number(raw)<=max;
export function calculate(input){
 if(!input||typeof input!=='object')return fail('mode','Оберіть купівлю чи підписку.');
 const {mode,items,plan,months,quantity,packaging,delivery}=input;
 if(!['buy','subscription'].includes(mode))return fail('mode','Оберіть формат зі списку.');
 if(!Object.hasOwn(PACKS,packaging))return fail('packaging','Оберіть пакування зі списку.');
 if(!['pickup','post','courier'].includes(delivery))return fail('delivery','Оберіть доставку зі списку.');
 let subtotal=0,discount=0,units=0,shipments=1,periods=1,description='';
 if(mode==='buy'){
  if(!Array.isArray(items)||!items.length||items.length>GAMES.length)return fail('items','Додайте хоча б одну гру до набору.');
  const seen=new Set();
  for(const item of items){
   const game=GAMES.find(g=>g.id===item?.id);
   if(!game||seen.has(item.id))return fail('items','У наборі є невідома або повторена гра.');
   if(!integer(item.quantity,20))return fail('items','Кількість кожної гри: ціле число від 1 до 20.');
   seen.add(item.id);units+=Number(item.quantity);subtotal+=game.price*100*Number(item.quantity);
  }
  if(units>100)return fail('items','Максимум 100 ігор у наборі.');
  description=`${units} ігор у наборі. Одноразова купівля.`;
 }else{
  if(!Object.hasOwn(PLANS,plan))return fail('plan','Оберіть тариф зі списку.');
  if(typeof months!=='string'||!Object.hasOwn(TERMS,months))return fail('months','Термін: 1, 3, 6 або 12 місяців.');
  if(!integer(quantity,5))return fail('quantity','Кількість боксів: ціле число від 1 до 5.');
  periods=Number(months);shipments=periods;units=Number(quantity);
  subtotal=PLANS[plan].price*100*units*periods;discount=Math.round(subtotal*TERMS[months]/100);
  description=`${PLANS[plan].title}: ${units} бокс/міс., ${PLANS[plan].games*units} ігор/міс., ${periods} міс. Повна передоплата; без автоматичного продовження.`;
 }
 const goods=subtotal-discount,packagingCost=PACKS[packaging]*100*units*shipments;
 const deliveryRate=delivery==='pickup'?0:delivery==='post'?80:120;
 const freeShipping=goods/shipments>=200000,shipping=freeShipping?0:deliveryRate*100*shipments;
 const total=goods+packagingCost+shipping;
 if(!Number.isSafeInteger(total)||total<0)return fail('items','Неможливо обчислити суму.');
 return {ok:true,subtotal:subtotal/100,discount:discount/100,packaging:packagingCost/100,shipping:shipping/100,total:total/100,monthly:mode==='subscription'?Math.round(total/periods)/100:null,periods,freeShipping,description};
}
