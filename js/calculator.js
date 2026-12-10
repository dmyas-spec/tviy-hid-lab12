import {calculate,GAMES} from './calculator-core.mjs';
const money=value=>new Intl.NumberFormat('uk-UA',{style:'currency',currency:'UAH'}).format(value);
document.querySelectorAll('[data-calculator]').forEach(root=>{
 const form=root.querySelector('form'),e=form.elements,error=root.querySelector('[data-error]'),status=root.querySelector('[data-status]'),submit=form.querySelector('[type=submit]'),basket=root.querySelector('[data-basket]');
 let items=[{id:'uno',quantity:'2'}],locked=false,timer;
 function gameInfo(){const g=GAMES.find(g=>g.id===e.game.value);root.querySelector('[data-game-info]').textContent=g?`${g.genre} · ${g.minPlayers}–${g.maxPlayers} гравців · орієнтовно ${g.minutes} хв.`:'Спробуйте іншу назву або категорію.';}
 function options(){const selected=e.game.value,query=e.search.value.trim().toLocaleLowerCase('uk');
  const games=GAMES.filter(g=>(e.genre.value==='all'||g.genre===e.genre.value)&&g.title.toLocaleLowerCase('uk').includes(query));
  e.game.replaceChildren(...games.map(g=>new Option(`${g.title} — ${money(g.price)}`,g.id)));
  if(games.some(g=>g.id===selected))e.game.value=selected;
  root.querySelector('[data-game-count]').textContent=`Знайдено ${games.length} із ${GAMES.length} ігор`;
  root.querySelector('[data-add-game]').disabled=!games.length;gameInfo();
 }
 function renderBasket(){basket.replaceChildren();for(const item of items){
  const g=GAMES.find(g=>g.id===item.id),row=document.createElement('div');row.className='basket-row';
  const name=document.createElement('span');name.textContent=g.title;
  const price=document.createElement('small');price.textContent=`${money(g.price)} / шт.`;name.append(price);
  const qty=document.createElement('input');qty.type='number';qty.min='1';qty.max='20';qty.step='1';qty.value=item.quantity;qty.setAttribute('aria-label',`Кількість: ${g.title}`);qty.setAttribute('aria-describedby','calc-error');
  qty.addEventListener('input',()=>{item.quantity=qty.value;status.textContent='';update();});
  const remove=document.createElement('button');remove.type='button';remove.className='basket-remove';remove.textContent='×';remove.setAttribute('aria-label',`Прибрати: ${g.title}`);
  remove.addEventListener('click',()=>{items=items.filter(i=>i!==item);renderBasket();update();e.game.focus();});
  row.append(name,qty,remove);basket.append(row);
 }if(!items.length){const p=document.createElement('p');p.className='field-hint';p.textContent='Набір порожній. Оберіть гру та додайте її до набору.';basket.append(p);}}
 function update(){const subscription=e.mode.value==='subscription';
  const buy=root.querySelector('[data-buy-fields]'),sub=root.querySelector('[data-sub-fields]');buy.hidden=subscription;buy.disabled=subscription;sub.hidden=!subscription;sub.disabled=!subscription;
  const result=calculate({mode:e.mode.value,items,plan:e.plan.value,months:e.months.value,quantity:e.quantity.value,packaging:e.packaging.value,delivery:e.delivery.value});
  root.querySelectorAll('[aria-invalid]').forEach(el=>el.removeAttribute('aria-invalid'));error.textContent=result.ok?'':result.error;submit.disabled=!result.ok||locked;
  if(!result.ok){if(result.field==='items')basket.querySelectorAll('input').forEach(el=>el.setAttribute('aria-invalid','true'));else e[result.field]?.setAttribute('aria-invalid','true');}
  root.querySelector('output').textContent=result.ok?money(result.total):'—';root.querySelector('[data-total-label]').textContent=subscription?'За весь термін підписки':'Вартість набору';
  root.querySelector('[data-monthly]').textContent=result.ok&&subscription?`У середньому ${money(result.monthly)} / місяць`:'';
  root.querySelector('[data-description]').textContent=result.ok?result.description:'';
  for(const key of ['subtotal','discount','packaging','shipping'])root.querySelector(`[data-cost="${key}"]`).textContent=result.ok?(key==='discount'&&result.discount?'-':'')+money(result[key]):'—';
  root.querySelector('[data-free-shipping]').textContent=result.ok&&result.freeShipping?'Доставка безкоштовна: ігор за відправлення від 2000 грн.':'';
  return result;
 }
 root.querySelector('[data-add-game]').addEventListener('click',()=>{const g=GAMES.find(g=>g.id===e.game.value);if(!g)return;const existing=items.find(i=>i.id===g.id);
  if(existing){if(Number(existing.quantity)>=20){status.textContent='Максимум 20 примірників однієї гри.';return;}existing.quantity=String((Number(existing.quantity)||0)+1);}else items.push({id:g.id,quantity:'1'});
  renderBasket();update();status.textContent=`Додано: ${g.title}.`;
 });
 form.addEventListener('input',event=>{status.textContent='';if(['search','genre'].includes(event.target.name))options();else if(event.target.name==='game')gameInfo();update();});
 form.addEventListener('change',event=>{if(event.target.name==='genre')options();if(event.target.name==='game')gameInfo();update();});
 form.addEventListener('submit',event=>{event.preventDefault();if(locked)return;const r=update();if(!r.ok)return;locked=true;update();status.textContent=`Навчальний розрахунок підтверджено: ${money(r.total)}. Оплата й оформлення не виконуються.`;timer=setTimeout(()=>{locked=false;update();},1000);});
 form.addEventListener('reset',()=>{clearTimeout(timer);locked=false;items=[{id:'uno',quantity:'2'}];setTimeout(()=>{status.textContent='';options();renderBasket();update();},0);});
 options();renderBasket();update();
});
