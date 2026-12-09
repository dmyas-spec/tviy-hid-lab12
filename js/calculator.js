import {calculate} from './calculator-core.mjs';
const money = value => new Intl.NumberFormat('uk-UA',{style:'currency',currency:'UAH'}).format(value);
document.querySelectorAll('[data-calculator]').forEach(root => {
 const form=root.querySelector('form'), output=root.querySelector('output');
 const error=root.querySelector('[data-error]'), breakdown=root.querySelector('[data-breakdown]');
 const status=root.querySelector('[data-status]'), submit=form.querySelector('[type=submit]');
 let locked=false;
 const read=()=>calculate({quantity:form.elements.quantity.value, category:form.elements.category.value,
   gift:form.elements.gift.checked, delivery:form.elements.delivery.value});
 function update(){
  const result=read(); error.textContent=result.ok?'':result.error;
  form.elements.quantity.setAttribute('aria-invalid',String(!result.ok));
  form.elements.quantity.classList.toggle('border-red-600',!result.ok);
  submit.disabled=!result.ok||locked;
  output.textContent=result.ok?money(result.total):'—';
  breakdown.textContent=result.ok?`Ігри: ${money(result.subtotal)}; пакування: ${money(result.packaging)}; доставка: ${money(result.shipping)}.`:'';
  return result;
 }
 form.addEventListener('input',()=>{status.textContent='';update();});
 form.addEventListener('change',update);
 form.addEventListener('reset',()=>{locked=false;status.textContent='';queueMicrotask(update);});
 form.addEventListener('submit',event=>{event.preventDefault();if(locked)return;
  const result=update();if(!result.ok)return;locked=true;update();
  status.textContent=`Розрахунок підтверджено: ${money(result.total)}. Це навчальна демонстрація.`;
  setTimeout(()=>{locked=false;update();},1000);
 });
 update();
});
