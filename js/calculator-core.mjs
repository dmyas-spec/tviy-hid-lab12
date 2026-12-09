export const PRICES = Object.freeze({family:600, party:450, strategy:1200});
export function calculate({quantity, category, gift, delivery}) {
  if (typeof quantity !== 'string' || !/^[0-9]+$/.test(quantity.trim()))
    return {ok:false, error:'Введіть цілу кількість ігор від 1 до 20.'};
  const count = Number(quantity);
  if (!Number.isSafeInteger(count) || count < 1 || count > 20)
    return {ok:false, error:'Кількість має бути від 1 до 20.'};
  if (!Object.hasOwn(PRICES, category) || !['pickup','courier'].includes(delivery) || typeof gift !== 'boolean')
    return {ok:false, error:'Оберіть доступну категорію та спосіб доставки.'};
  const subtotal = count * PRICES[category];
  const packaging = gift ? count * 80 : 0;
  const shipping = delivery === 'courier' && subtotal < 2000 ? 120 : 0;
  const total = subtotal + packaging + shipping;
  if (!Number.isSafeInteger(total) || total < 0)
    return {ok:false, error:'Неможливо виконати розрахунок.'};
  return {ok:true, subtotal, packaging, shipping, total};
}
