// Один расчёт для кампании, графика и каталога. Исходные замеры не меняются.
(() => {
  'use strict';
  const data = window.DIFFICULTY;
  const labels = {green:'В порядке', yellow:'Проверить', red:'Нужна правка', gray:'Ещё не переработаны'};
  const palette = {green:'#188858', yellow:'#b87504', red:'#cd3850', gray:'#8490a6'};
  const fmt = n => n == null ? '—' : n.toLocaleString('ru-RU',{maximumFractionDigits:2});
  const passMargin = 5;
  const cents = n => Math.round(n * 100);
  const mean = (a,b) => [a,b].every(Number.isFinite) ? Math.round((cents(a)+cents(b))/2)/100 : null;
  const goal = data.i.map((target,j) => mean(target,data.d[j]));
  // Обе границы считаем тем же способом, что и цель.
  function bounds(metric, n) {
    const j=n-1;
    const minI=Math.max(0,cents(data.i[j])-100*passMargin)/100;
    const maxI=Math.min(10000,cents(data.i[j])+100*passMargin)/100;
    if(metric==='i')return [minI,maxI];
    if(metric==='d')return [data.lo[j],data.hi[j]];
    return [mean(minI,data.lo[j]),mean(maxI,data.hi[j])];
  }
  const checks = {
    plan:'Умный бот не прошёл все расстановки на трёх скоростях.',
    stable:'Можно стабильно выигрывать, освобождая полный запас.',
    outlier:'Сложность выбора панды сильно зависит от расстановки.',
    reserve:'Игра через полный запас слишком часто приводит к победе.',
    adaptive:'Бот слишком часто побеждает, меняя тактику при заполнении запаса.',
    spread:'В одних расстановках игра без плана срабатывает гораздо чаще, чем в других.',
    limit:'Некоторые партии не успели закончиться. Их исход пока неизвестен.',
    mixLow:'Случайные нажатия дают меньше побед, чем ожидалось.',
    mixHigh:'Случайные нажатия дают больше побед, чем ожидалось.',
    repeatColors:'В двух расстановках повторяется порядок цветов.'
  };
  function evaluate(l) {
    const aim = goal[l.n-1];
    if (l.status==='gray') return {...l, aim, total:null, why:'Уровень ещё не переработан. Пока есть только план.'};
    const total = mean(l.index,l.d);
    const gap = Number.isFinite(l.index) ? cents(l.index)-cents(l.target) : null;
    const passOut = gap!=null && Math.abs(gap)>passMargin*100;
    const choiceOut = l.d!=null && (l.d<l.lo || l.d>l.hi);
    const critical = l.flags.find(f=>f.key==='plan'||f.key==='stable');
    const other = l.flags.find(f=>checks[f.key]);
    const status = (critical || l.loss || (passOut && choiceOut)) ? 'red' :
      (total==null || passOut || choiceOut || other) ? 'yellow' : 'green';
    const reasons=[];
    if (critical) reasons.push(checks[critical.key]);
    if (total==null && !critical) reasons.push('Для общего балла нужны оба замера.');
    if (passOut) reasons.push('Простым ботам пройти уровень '+(gap>0?'труднее':'проще')+', чем задумано.');
    if (choiceOut) reasons.push('Выбрать панду '+(l.d>l.hi?'труднее':'проще')+', чем задумано.');
    if (other && !critical) reasons.push(checks[other.key]);
    if (!reasons.length) reasons.push('Обе оценки в норме. Проверки расстановок пройдены.');
    else if (passOut && !choiceOut && l.d!=null && !other) reasons.push('Выбор панды в норме.');
    return {...l, aim, total, status, passOut, choiceOut, why:reasons.join(' ')};
  }
  const levels = data.levels.map(evaluate);
  const checked = levels.filter(l=>l.status!=='gray');
  const comparable = checked.filter(l=>l.total!=null);
  const avg = key => comparable.length
    ? Math.round(comparable.reduce((sum,l)=>sum+cents(l[key]),0)/comparable.length)/100 : null;
  const counts = Object.fromEntries(Object.keys(labels).map(k=>[k,levels.filter(l=>l.status===k).length]));
  const campaign = {checked:checked.length, size:comparable.length, total:avg('total'), aim:avg('aim'), counts};
  window.BALANCE = {levels, goal, campaign, labels, palette, passMargin, fmt, bounds};
})();
