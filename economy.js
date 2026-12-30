(() => {
  'use strict';
  // Суммы из Progress, уровни открытия и типы из расписания кампании.
  const levels = window.CAMPAIGN.levels;
  const victory = 40;
  // Локальный календарь. Прохождение и календарь учитываются отдельно.
  const daily = [
    {coin:200},
    {slot:1},
    {heart:1},
    {speed:30},
    {coin:500},
    {shuffle:1, pick:1},
    {coin:1000, heart:2}
  ];
  const rates = {
    E: ['Обычный', 0], M: ['Средний', 0], H: ['Сложный', 1],
    V: ['Очень сложный', 2], T: ['На время', 1]
  };
  const coinPacks = [[1000,49], [5000,199], [10000,349], [25000,699], [50000,1199], [100000,1999]];
  const lifePacks = [[1,500], [5,2000], [10,3500]];
  // Название, монеты, зарядов каждого бустера, жизни, цена в рублях, оформление.
  const sets = [
    ['Маленький набор', 2000, 1, 2, 199, 'small'],
    ['Средний набор', 10000, 2, 5, 399, 'medium'],
    ['Ультра набор', 25000, 5, 15, 899, 'ultra']
  ];
  const costs = [
    ['slot', 'extra_slot', '+1 место на ленте', 300, 'До конца уровня на ленте помещается ещё одна панда.'],
    ['pick', 'pick', 'Выбрать любую панду', 500, 'Можно отправить на ленту панду из глубины очереди. При отмене выбора заряд сохраняется.'],
    ['shuffle', 'shuffle', 'Перемешать панд', 600, 'Меняет порядок панд в очереди. Связанные панды и панды под замком остаются на месте.'],
    ['heart', null, 'Одна жизнь', lifePacks[0][1], 'При запасе меньше пяти можно купить жизнь по нажатию на сердце или в окне «Нет жизней». В магазине можно превысить этот предел.']
  ];
  const byId = id => document.getElementById(id);
  const number = byId('number');
  const range = byId('range');
  const fmt = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0');
  const icon = key => '<svg viewBox="0 0 40 40" aria-hidden="true"><use href="#'+key+'"></use></svg>';
  const type = level => level.time ? 'T' : level.t;
  const stats = Object.fromEntries(Object.keys(rates).map(key => [key, 0]));
  const cumulative = [0];
  for (const l of levels) {
    const key = type(l);
    stats[key]++;
    cumulative.push(cumulative.at(-1) + rates[key][1]);
  }
  const total = levels.length;
  const gems = cumulative[total];
  byId('summary').innerHTML = 'За первую победу — <strong>'+icon('coin')+victory+' монет</strong>. За все '+total+' уровней — <strong>'+icon('coin')+fmt(total * victory)+' монет</strong> и <strong>'+icon('crystal')+gems+' кристаллов</strong>.';
  byId('rates').innerHTML = Object.entries(rates).map(([key, [title, value]]) =>
    '<tr><th scope="row"><i class="type '+key+'"></i>'+title+'</th><td>'+stats[key]+'</td><td>'+value+'</td><td>'+stats[key]*value+'</td></tr>'
  ).join('') + '<tr class="sum"><th scope="row">Итого</th><td>'+total+'</td><td></td><td>'+gems+'</td></tr>';
  const timed = levels.find(l => l.time && l.t === 'H') || levels.find(l => l.time);
  if (timed) {
    byId('timed').textContent = 'Пример на №'+timed.n;
    byId('timed').href = 'levels.html#'+timed.n;
  }

  const amounts = (coins, crystals) =>
    '<span>'+icon('coin')+'<b>'+fmt(coins)+'</b><span class="unit">монет</span></span>'+
    '<span>'+icon('crystal')+'<b>'+crystals+'</b><span class="unit">'+word(crystals,'кристалл','кристалла','кристаллов')+'</span></span>';
  function word(n, one, few, many) {
    if (n%100 >= 11 && n%100 <= 14) return many;
    return n%10 === 1 ? one : (n%10 >= 2 && n%10 <= 4 ? few : many);
  }
  number.max = range.max = total;
  function show(n) {
    const level = levels[n - 1];
    const [label, reward] = rates[type(level)];
    range.value = n;
    range.style.setProperty('--pos', ((n-1)/(total-1)*100)+'%');
    const name = level.title.startsWith('№') ? 'Уровень №'+n : '№'+n+' · '+level.title;
    byId('level').textContent = name;
    byId('tier').textContent = label;
    for (const row of byId('rates').rows) row.classList.toggle('selected', !!row.querySelector('.type.'+type(level)));
    byId('open').href = 'levels.html#'+n;
    byId('prize').innerHTML = amounts(victory, reward);
    byId('through').textContent = n === 1 ? 'Итого после первого уровня' : 'Итого за уровни с №1 по №'+n;
    byId('earned').innerHTML = amounts(n*victory, cumulative[n]);
    range.setAttribute('aria-valuetext', name);
  }
  function select(n) {
    number.value = n;
    show(n);
  }
  range.addEventListener('input', () => select(range.valueAsNumber));
  number.addEventListener('input', () => {
    if (number.value && number.validity.valid) show(number.valueAsNumber);
  });
  number.addEventListener('change', () => select(Math.min(total, Math.max(1, Math.round(number.valueAsNumber || range.valueAsNumber)))));
  number.addEventListener('blur', () => select(range.valueAsNumber));
  byId('limit').textContent = 'из '+total;
  select(levels.find(l => l.t === 'V')?.n || total);

  const speedPrice = 200;
  const meter = byId('gem-meter');
  byId('speed-cost').textContent = speedPrice+' кристаллов';
  byId('gem-balance').innerHTML = icon('crystal')+'<strong>'+gems+' из '+speedPrice+' кристаллов</strong> за '+total+' первых побед';
  meter.max = speedPrice;
  meter.value = gems;
  const gap = speedPrice - gems;
  byId('gem-gap').textContent = gap > 0
    ? 'Даже после всей кампании новому игроку не хватит '+gap+' '+word(gap,'кристалла','кристаллов','кристаллов')+' для покупки ×2. Других источников кристаллов пока нет.'
    : 'Наград за кампанию хватает на покупку ускорителя.';

  // Для сравнения всегда оставляем полную цену. Процент считаем до округления.
  const comparison = byId('comparison');
  document.querySelector('.canopy').innerHTML = '<i></i>'.repeat(19);
  function packs(list, currency, target) {
    const gold = currency === 'gold';
    const [baseCount, basePrice] = list[0];
    byId(target).innerHTML = list.map(([count, price], i) => {
      const rate = price * baseCount / count;
      const saving = Math.round((1 - rate / basePrice) * 100);
      const per = gold
        ? rate.toLocaleString('ru-RU', {maximumFractionDigits:2})+' ₽ за 1 000'
        : rate+' монет за жизнь';
      const title = gold ? fmt(count)+' <span class="visually-hidden">монет</span>' : count+' '+word(count,'жизнь','жизни','жизней');
      const cost = gold ? fmt(price)+' ₽' : icon('coin')+fmt(price)+'<span class="visually-hidden"> монет</span>';
      return '<li><svg class="pack-art" viewBox="0 0 180 132" aria-hidden="true"><use href="#'+currency+'-'+(i+1)+'"/></svg>'+
        '<strong>'+title+'</strong><span class="price-tag">'+cost+'</span>'+
        '<small class="unit-cost">'+per+'<b>'+(i === 0 ? 'Базовая цена' : 'Выгода '+saving+'%')+'</b></small></li>';
    }).join('');
  }
  packs(coinPacks, 'gold', 'coin-packs');
  packs(lifePacks, 'life', 'life-packs');
  function comparePrices() {
    byId('shop').classList.toggle('comparing', comparison.checked);
    byId('compare-note').hidden = !comparison.checked;
    for (const label of document.querySelectorAll('.unit-cost')) label.hidden = !comparison.checked;
  }
  comparison.addEventListener('change', comparePrices);
  comparePrices();

  const prize = (key, value, label) => '<span title="'+label+'">'+icon(key)+'<b>'+value+'</b><span class="visually-hidden"> '+label+'</span></span>';
  byId('sets').innerHTML = sets.map(([name, amount, charges, hearts, rub, tier]) =>
    '<li class="'+tier+'"><div class="set-heading"><h4>'+name+'</h4><b class="price-tag">'+fmt(rub)+' ₽</b></div>'+
      '<div class="rewards">'+prize('coin',fmt(amount),'монет')+
      prize('slot','×'+charges,'добавить место на ленте')+prize('pick','×'+charges,'выбрать любую панду')+
      prize('shuffle','×'+charges,'перемешать панд')+prize('heart','×'+hearts,word(hearts,'жизнь','жизни','жизней'))+
      '</div></li>'
  ).join('');

  byId('products').innerHTML = costs.map(([symbol, lesson, title, price, info]) => {
    const level = lesson && levels.find(l => l.lesson === lesson || l.extraLesson === lesson);
    const unlock = level ? '<a href="levels.html#'+level.n+'">С уровня №'+level.n+'</a>' : 'Быстрая покупка';
    const wins = Math.ceil(price/victory);
    return '<article class="'+symbol+'"><div class="item-icon">'+icon(symbol)+'</div><h3>'+title+'</h3><div class="unlock">'+unlock+
      '</div><p>'+info+'</p><div class="cost">'+icon('coin')+'<b>'+price+'</b> монет</div><small>'+wins+' '+word(wins,'победа','победы','побед')+' × '+victory+' = '+(victory*wins)+' монет</small></article>';
  }).join('');
  const giftName = {
    coin: n => fmt(n)+' монет',
    slot: n => '+'+n+' слот на ленте',
    heart: n => n+' '+word(n,'жизнь','жизни','жизней'),
    speed: n => '×2 на '+n+' минут',
    shuffle: () => 'Перемешать',
    pick: () => 'Выбрать панду'
  };
  const totals = {};
  byId('days').innerHTML = daily.map((reward, i) => {
    const gifts = Object.entries(reward).map(([code, amount]) => {
      totals[code] = (totals[code] || 0) + amount;
      const image = code === 'speed' ? '<img src="media/speed_boost.png" alt="">' : icon(code);
      return '<div class="gift">'+image+'<b>'+giftName[code](amount)+'</b></div>';
    });
    return '<li><span>День '+(i+1)+(reward.shuffle ? ' · по 1 заряду' : '')+'</span>'+gifts.join('')+'</li>';
  }).join('');
  byId('cycle').textContent = 'За цикл — '+giftName.coin(totals.coin)+', '+giftName.heart(totals.heart)+
    ', по одному заряду каждого из трёх бустеров и '+giftName.speed(totals.speed)+'.';
})();
