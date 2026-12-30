(()=>{
const $=s=>document.getElementById(s),{palette}=CAMPAIGN,{specs,group}=DEMO, onLevels=!!$('device');
// Старые ссылки и данные движка используют разные имена для одной механики.
const aliases=new Map([['barriers','gates'],['block_pipe','dispensers'],['block_pipes','dispensers']]);
const canonical=k=>aliases.get(k)??k;
const levels=CAMPAIGN.levels.map(l=>({...l,features:[...new Set(l.features.map(canonical))]}));
// Основная серия на обновлённых картах.
const balance={
 "55": {
  "dMin": 22.62,
  "dMax": 28.62,
  "d": 27.22,
  "planned": 12,
  "lost": 0,
  "limits": 0,
  "wins": {
   "mixed": 7,
   "reserve5": 20,
   "adaptive": 20,
   "random": 6
  },
  "spread": {
   "mixed": 60,
   "reserve5": 0,
   "adaptive": 0,
   "random": 60
  }
 },
 "58": {
  "dMin": 66.58,
  "dMax": 72.58,
  "d": 68.35,
  "planned": 12,
  "lost": 0,
  "limits": 0,
  "wins": {
   "mixed": 0,
   "reserve5": 4,
   "adaptive": 2,
   "random": 0
  },
  "spread": {
   "mixed": 0,
   "reserve5": 40,
   "adaptive": 20,
   "random": 0
  }
 },
 "64": {
  "dMin": 26.34,
  "dMax": 32.34,
  "d": 28.54,
  "planned": 12,
  "lost": 0,
  "limits": 0,
  "wins": {
   "mixed": 9,
   "reserve5": 18,
   "adaptive": 15,
   "random": 7
  },
  "spread": {
   "mixed": 80,
   "reserve5": 20,
   "adaptive": 20,
   "random": 60
  }
 },
 "68": {
  "dMin": 45.22,
  "dMax": 51.22,
  "d": 47.63,
  "planned": 12,
  "lost": 0,
  "limits": 0,
  "wins": {
   "mixed": 3,
   "reserve5": 20,
   "adaptive": 12,
   "random": 7
  },
  "spread": {
   "mixed": 20,
   "reserve5": 0,
   "adaptive": 80,
   "random": 80
  }
 },
 "70": {
  "dMin": 23.93,
  "dMax": 29.93,
  "d": 27.6,
  "planned": 12,
  "lost": 0,
  "limits": 0,
  "wins": {
   "mixed": 5,
   "reserve5": 20,
   "adaptive": 17,
   "random": 8
  },
  "spread": {
   "mixed": 60,
   "reserve5": 0,
   "adaptive": 40,
   "random": 40
  }
 },
 "72": {
  "dMin": 45.68,
  "dMax": 51.68,
  "d": 49.36,
  "planned": 12,
  "lost": 0,
  "limits": 0,
  "wins": {
   "mixed": 0,
   "reserve5": 20,
   "adaptive": 7,
   "random": 0
  },
  "spread": {
   "mixed": 0,
   "reserve5": 0,
   "adaptive": 80,
   "random": 0
  }
 },
 "75": {
  "dMin": 81.01,
  "dMax": 87.01,
  "d": 84.1,
  "planned": 12,
  "lost": 0,
  "limits": 3,
  "wins": {
   "mixed": 0,
   "reserve5": 10,
   "adaptive": 1,
   "random": 0
  },
  "spread": {
   "mixed": 0,
   "reserve5": 100,
   "adaptive": 20,
   "random": 0
  }
 },
 "77": {
  "dMin": 81.13,
  "dMax": 87.13,
  "d": 84.65,
  "planned": 12,
  "lost": 0,
  "limits": 2,
  "wins": {
   "mixed": 0,
   "reserve5": 5,
   "adaptive": 1,
   "random": 0
  },
  "spread": {
   "mixed": 0,
   "reserve5": 40,
   "adaptive": 20,
   "random": 0
  }
 },
 "79": {
  "dMin": 46.49,
  "dMax": 52.49,
  "d": 49.48,
  "planned": 12,
  "lost": 0,
  "limits": 0,
  "wins": {
   "mixed": 2,
   "reserve5": 20,
   "adaptive": 15,
   "random": 2
  },
  "spread": {
   "mixed": 20,
   "reserve5": 0,
   "adaptive": 60,
   "random": 20
  }
 },
 "80": {
  "dMin": 27.9,
  "dMax": 33.9,
  "d": 30.58,
  "planned": 12,
  "lost": 0,
  "limits": 0,
  "wins": {
   "mixed": 8,
   "reserve5": 20,
   "adaptive": 17,
   "random": 8
  },
  "spread": {
   "mixed": 80,
   "reserve5": 0,
   "adaptive": 40,
   "random": 40
  }
 },
 "84": {
  "dMin": 47.06,
  "dMax": 53.06,
  "d": 50.12,
  "planned": 12,
  "lost": 0,
  "limits": 0,
  "wins": {
   "mixed": 1,
   "reserve5": 20,
   "adaptive": 11,
   "random": 1
  },
  "spread": {
   "mixed": 20,
   "reserve5": 0,
   "adaptive": 40,
   "random": 20
  }
 },
 "87": {
  "dMin": 47.41,
  "dMax": 53.41,
  "d": 48.49,
  "planned": 12,
  "lost": 0,
  "limits": 0,
  "wins": {
   "mixed": 4,
   "reserve5": 14,
   "adaptive": 12,
   "random": 2
  },
  "spread": {
   "mixed": 40,
   "reserve5": 40,
   "adaptive": 80,
   "random": 20
  }
 },
 "92": {
  "dMin": 69.55,
  "dMax": 75.55,
  "d": 70.96,
  "planned": 12,
  "lost": 0,
  "limits": 0,
  "wins": {
   "mixed": 0,
   "reserve5": 20,
   "adaptive": 9,
   "random": 0
  },
  "spread": {
   "mixed": 0,
   "reserve5": 0,
   "adaptive": 20,
   "random": 0
  }
 },
 "93": {
  "dMin": 25.95,
  "dMax": 31.95,
  "d": 27.36,
  "planned": 12,
  "lost": 0,
  "limits": 0,
  "wins": {
   "mixed": 2,
   "reserve5": 18,
   "adaptive": 12,
   "random": 0
  },
  "spread": {
   "mixed": 40,
   "reserve5": 40,
   "adaptive": 60,
   "random": 0
  }
 },
 "96": {
  "dMin": 69.9,
  "dMax": 75.9,
  "d": 72.18,
  "planned": 12,
  "lost": 0,
  "limits": 0,
  "wins": {
   "mixed": 1,
   "reserve5": 10,
   "adaptive": 7,
   "random": 0
  },
  "spread": {
   "mixed": 20,
   "reserve5": 40,
   "adaptive": 60,
   "random": 0
  }
 },
 "97": {
  "dMin": 48.56,
  "dMax": 54.56,
  "d": 51.82,
  "planned": 12,
  "lost": 0,
  "limits": 0,
  "wins": {
   "mixed": 5,
   "reserve5": 20,
   "adaptive": 15,
   "random": 7
  },
  "spread": {
   "mixed": 60,
   "reserve5": 0,
   "adaptive": 80,
   "random": 60
  }
 }
};
function verdict(l,detail=false){
 const {levels,fmt,labels}=window.BALANCE;
 const r=levels[l.n-1];
 const text=r.status==='gray'?'Ждёт переработки':labels[r.status];
 const score=r.total==null?'':' · '+fmt(r.total)+' из 100';
 const label='<span class="verdict v-'+r.status+'">'+text+score+'</span>';
 return detail?'<div class="level-result">'+label+'<p>Общая цель — '+fmt(r.aim)+' из 100. '+r.why+'</p><a href="difficulty.html#'+l.n+'">Разбор сложности →</a></div>':label;
}
function currentStats(l){
 const result=window.BALANCE.levels[l.n-1];
 const byStrategy=values=>Object.fromEntries(['mixed','reserve5','adaptive','random'].map((key,i)=>[key,values[i]]));
 const b=result.tempos?{dMin:result.lo,dMax:result.hi,d:result.d,planned:result.tempos*result.q,lost:result.loss,limits:result.lim,wins:byStrategy(result.wins),spread:byStrategy(result.spread)}:balance[l.n];
 if(!b)return '';
 const format=x=>x.toFixed(2).replace('.',',');
 const state=b.d===null?'Нужна проверка':b.d<b.dMin?'Ниже цели':b.d>b.dMax?'Выше цели':'В цели';
 const names={reserve5:'Через запас',adaptive:'Адаптивный',mixed:'Смешанный',random:'Случайный'};
 return `<details class="initial-score">
  <summary>При переносе · выбор панды · ${b.d===null?'':('D '+format(b.d)+' · ')}${state}
   <span>Цель D ${format(b.dMin)}–${format(b.dMax)}</span></summary>
  <p>Планировщик прошёл ${b.planned-b.lost} из ${b.planned}${result.tempos?' на шести темпах':''}.${b.lost?' Из-за поражения оценка D не рассчитана.':''}</p>
  <table><thead><tr><th>Спам</th><th>Победы</th><th>Разброс</th></tr></thead>
  <tbody>${Object.keys(names).map(k=>`<tr><th scope="row">${names[k]}</th><td>${b.wins[k]}/20</td><td>${b.spread[k]} п. п.</td></tr>`).join('')}</tbody></table>
  <p>Разброс доли побед между четырьмя расстановками. Лимит симуляции — ${b.limits} из 80 партий со спамом.</p>
 </details>`;
}
function deviceDetails(l){
 if(l.generators){
  const devices=l.generators.map(([, , , stock, size])=>size+' × '+size+' · запас '+stock);
  return '<p>Генератор'+(devices.length===1?'':'ы')+' · '+devices.join(' и ')+'</p>';
 }
 if(l.spans){
  const lengths=l.spans.filter(Boolean);
  return '<p>Длина планок в клетках · '+lengths.join(' и ')+'</p>';
 }
 return '';
}
const tiers={E:'Обычный',M:'Средний',H:'Сложный',V:'Очень сложный'};
const keys=[...new Set(levels.flatMap(l=>l.features))], withKey=k=>levels.filter(l=>l.features.includes(k));
const tier=t=>`<span class="tier ${t}">${tiers[t]}</span>`;
const tag=k=>`<span class="tag">${specs[k][0]}</span>`;
function numberLink(l){
 return '<a href="levels.html#'+l.n+'">'+l.n+'</a>';
}
const option=(id,k,name)=>$(id).add(new Option(name,k));
for(const [k,v] of Object.entries(tiers))option('tier',k,v);
if(onLevels)for(const k of keys)option('device',k,specs[k][0]);
const combo=$(onLevels?'device':'group');
function draw(c){
 const l=levels[Number(c.dataset.n)-1],g=c.getContext('2d');
 let left=Infinity,top=Infinity,right=-1,bottom=-1;
 const cells=[];
 l.picture.forEach((row,y)=>[...row].forEach((a,x)=>{
  if(!palette[a])return;
  cells.push([x,y,palette[a]]);
  left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y);
 }));
 if(!cells.length)return;
 const w=right-left+1,h=bottom-top+1,unit=.92*Math.min(c.width/w,c.height/h);
 const gutter=Math.min(1.05,unit*.065),side=unit-gutter;
 const x0=(c.width-w*unit+gutter)/2,y0=(c.height-h*unit+gutter)/2;
 for(const [x,y,color] of cells){
  const u=x0+(x-left)*unit,v=y0+(y-top)*unit;
  g.fillStyle=color;g.fillRect(u,v,side,side);
  g.fillStyle='#ffffff40';g.fillRect(u,v,side,side*.16);
  g.fillStyle='#0000002a';g.fillRect(u,v+side*.84,side,side*.16);
 }
}
const frame=l=>`<span class="frame"><canvas width="456" height="456" data-n="${l.n}" role="img" aria-label="Мозаика №${l.n}"></canvas></span>`;
const card=l=>`<button class="card" data-open="${l.n}"><span class="cardhead"><strong>№${l.n}</strong>${tier(l.t)}</span>${frame(l)}<span class="caption">${l.title.startsWith('№')?l.size+' × '+l.size+' · '+l.cells+' блоков':l.title}</span>${verdict(l)}<span class="strip">Вариантов · ${l.variants.length} &nbsp; Столбцов · ${l.cols}</span><span class="meta">${l.features.map(tag).join('')||'Без препятствий'}</span></button>`;
const designLink=k=>`<a class="tag link" href="level-design.html#rule-${k}" aria-label="Правила для уровня · ${specs[k][0]}">Правила для уровня →</a>`;
function dev(k){
 const list=withKey(k).filter(l=>!$('tier').value||$('tier').value===l.t);
 return `<article class="card"><div class="cardhead"><h2>${specs[k][0]}</h2><span class="tag">с №${withKey(k)[0].n}</span></div>${DEMO.preview(k)}<p>${specs[k][1]}</p><div class="meta">${[...new Set(list.map(l=>l.t))].map(tier).join('')}</div><div class="meta">${designLink(k)}</div><button class="outline" data-open="${k}">Уровни · ${list.length}</button></article>`;
}
let limit=24, gallery=false;
const art=l=>`<button type="button" class="art" data-open="${l.n}" aria-label="Уровень ${l.n}" title="Уровень ${l.n}">${frame(l).replaceAll('456','240')}<span class="art-number">№${l.n}</span></button>`;
function switchView(onlyImages){
 gallery=onlyImages;
 document.body.classList.toggle('gallery',gallery);
 $('artMode').setAttribute('aria-pressed',String(gallery));
 $('listMode').setAttribute('aria-pressed',String(!gallery));
 const url=new URL(location.href);
 if(gallery)url.searchParams.set('view','gallery');else url.searchParams.delete('view');
 try{history.replaceState(null,'',url)}catch{}
 render();
}

function render(){
 const q=$('find').value.trim().toLowerCase().replace(/^№\s*/,''),t=$('tier').value,d=combo.value;
 const match=l=>!t||t===l.t;
 const rows=onLevels?levels.filter(l=>match(l)&&(!d||(d==='-'?!l.features.length:l.features.includes(d)))&&(/^\d+$/.test(q)?l.n===+q:l.title.toLowerCase().includes(q))):keys.filter(k=>(!d||d===group(k))&&withKey(k).some(l=>match(l)&&(/^\d+$/.test(q)?l.n===+q:specs[k][0].toLowerCase().includes(q))));
 $('amount').textContent=rows.length+' из '+(onLevels?levels.length:keys.length);
 $('cards').innerHTML=(gallery?rows:rows.slice(0,limit)).map(gallery?art:onLevels?card:dev).join('')||'<p class="none">По этим условиям ничего нет. Сбрось фильтры.</p>';
 $('cards').querySelectorAll('canvas').forEach(draw);
 $('pager').innerHTML=!gallery&&rows.length>limit?'<button>Показать ещё · '+(rows.length-limit)+'</button>':'';
}
const modal=$('detail');
const colors={B:'Голубая',D:'Бирюзовая',G:'Зелёная',H:'Тёмно-зелёная',M:'Малиновая',N:'Серая',O:'Оранжевая',P:'Фиолетовая',R:'Красная',S:'Розовая',T:'Мятная',V:'Синяя',W:'Белая',Y:'Жёлтая'};
function showQueue(v,i,reveal){
 const groups=new Map(), cols=v.q.length;
 const columns=v.q.map(col=>{
  if(reveal)return col;
  const front=col.filter(p=>!(p[2]&2)), stock=col.length-front.length;
  if(!stock)return col;
  if(front.length===0)front.push(col[0]);
  if(col.length>front.length)front.push(['pipe',col.length-front.length]);
  return front;
 });
 const depth=Math.max(...columns.map(c=>c.length));
 const places=columns.map((col,x)=>col.map(([color,ammo,flags=0,pair=0,lock=''],y)=>{
  if(pair){if(!groups.has(pair))groups.set(pair,[]);groups.get(pair).push([x*100+50,y*100+50])}
  const pipe=color==='pipe',hidden=!reveal&&!!(flags&1)&&y>0&&!pair;
  const label=pipe?'Панд в бамбуке · '+ammo:hidden?'Скрытая панда':colors[color]+' · '+ammo+(pair?' · Связка':'')+(lock?' · Замок':'');
  const pin=lock?`<svg class="padlock" viewBox="0 0 24 24" aria-label="Замок"><path d="M6 12V8a6 6 0 0112 0v4" fill="none" stroke="#fff" stroke-width="3"/><rect x="2" y="10" width="20" height="13" rx="4" fill="${palette[lock]}" stroke="#16172f" stroke-width="2"/><circle cx="12" cy="16" r="2" fill="#141433"/></svg>`:'';
  return `<span class="pawn${pipe?' spout':''}${reveal&&(flags&2)?' in-pipe':''}" title="${label}" role="img" aria-label="${label}" style="grid-area:${y+1} / ${x+1};--sprite:url('previews/${pipe?'pipes.webp?v=bamboo1':'token'+(hidden?'X':color)+'.webp'}')"><i></i><b>${hidden?'?':ammo}</b>${pin}</span>`;
 }).join('')).join('');
 const links=[...groups.values()].map(pts=>`<polyline points="${pts.map(a=>a.join(',')).join(' ')}"/>`).join('');
 return `<section class="layout" style="--count:${cols};--depth:${depth}"><div class="queue-label"><strong>Вариант ${i+1}</strong><span>Столбцов · ${cols} &nbsp; Панд · ${v.pandas}</span></div>
 <div class="rails">${v.rows.map((n,j)=>`<span title="Столбец ${j+1}">${j+1} <b>× ${n}</b></span>`).join('')}</div>
 <div class="q-grid"><svg class="links" viewBox="0 0 ${100*cols} ${100*depth}" preserveAspectRatio="none" aria-hidden="true"><g stroke="#362654" stroke-width="20">${links}</g><g stroke="#c6a9ff" stroke-width="12">${links}</g><g stroke="#f8efff" stroke-width="3">${links}</g></svg>${places}</div></section>`;
}
function mountQueues(l){
 const box=$('queues');
 const search=new URLSearchParams(location.search);
 const requested=Number(search.get('variant'));
 let which=Number(search.get('level'))===l.n&&Number.isInteger(requested)&&requested>=1&&requested<=l.variants.length?requested-1:-1,reveal=false;
 box.innerHTML=`<div class="queue-heading"><h3>Очереди панд</h3>${l.variants.some(v=>v.hide||v.pipes)?'<label><input id="reveal" type="checkbox"> Показать скрытых панд'+(l.variants.some(v=>v.pipes)?' и запас в бамбуке':'')+'</label>':''}</div>
 <div class="switcher">${l.variants.length>1?'<button data-idx="-1">Все</button>':''}${l.variants.map((v,i)=>`<button data-idx="${i}">Вариант ${i+1}</button>`).join('')}</div><div id="queue-content"></div>
 <p class="queue-help">Первый ряд вверху. Число на панде показывает заряд, перемычки соединяют связки. В заголовке столбца указаны его номер и общее количество панд.${l.variants.some(v=>v.pipes)?' Число над рощей показывает, сколько из них пока в бамбуке.':''}</p>`;
 function paint(){
  box.querySelectorAll('[data-idx]').forEach(b=>{const selected=+b.dataset.idx===which||l.variants.length===1;b.classList.toggle('active',selected);b.setAttribute('aria-pressed',String(selected))});
  const target=$('queue-content');
  target.className=which===-1&&l.variants.length>1?'compare':'single';
  target.innerHTML=l.variants.map((v,i)=>which===-1||i===which?showQueue(v,i,reveal):'').join('');
 }
 box.onclick=e=>{const b=e.target.closest('[data-idx]');if(b){which=+b.dataset.idx;paint()}};
 if($('reveal'))$('reveal').onchange=e=>{reveal=e.target.checked;paint()};
 paint();
}


function gateExamples(){
 return `<div class="gate-sizes">
  <figure><img src="media/barriers.webp" alt="Верхняя планка закрывает всю сторону мозаики"><figcaption>Длинная планка</figcaption></figure>
  <figure><img src="media/gates.webp" alt="Верхняя планка открыла часть мозаики"><figcaption>Короткая планка</figcaption></figure>
 </div><p class="model-caption">На уровне №106 синяя планка укорачивается после попаданий.</p>`;
}
function show(){
 const raw=location.hash.slice(1);
 const key=onLevels?raw:canonical(raw);
 if(raw!==key){
  try{history.replaceState(null,'',location.href.split('#')[0]+'#'+key)}catch{}
 }
 if(!key){modal.close();return}
 if(onLevels){
 const l=levels[Number(key)-1];if(!l)return;
 $('content').innerHTML=`<h2 id="modal-heading">Уровень ${l.n}${l.title.startsWith('№')?'':' · '+l.title}</h2><div class="look">${frame(l)}<div class="copy"><div>${tier(l.t)}</div><p>Поле ${l.size} × ${l.size} · Блоков ${l.cells}${l.time?' · '+l.time+' с':''}</p><div class="meta">${l.features.map(k=>`<a class="tag link" href="obstacles.html#${k}">${specs[k][0]}</a>`).join('')||'Без препятствий'}</div>${deviceDetails(l)}${verdict(l,true)}${currentStats(l)}</div></div><div id="queues"></div>`;
 mountQueues(l);
 draw($('content').querySelector('canvas'));
 }else{
 if(!keys.includes(key))return;
 const shown=withKey(key).filter(l=>!$('tier').value||$('tier').value===l.t);

 const links=Object.keys(tiers).map(t=>{
  const a=shown.filter(l=>l.t===t);
  return a.length?`<h3>${tier(t)} · ${a.length}</h3><div class="number-links">${a.map(l=>numberLink(l)).join('')}</div>`:'';
 }).join('');
 $('content').innerHTML=`<h2 id="modal-heading">${specs[key][0]}</h2><div class="detail-preview">${DEMO.preview(key)}</div><p>${specs[key][1]}</p><div class="meta">${designLink(key)}</div>`
  +(key==='snake'?'<p class="model-caption">На <a href="levels.html#108">№108</a> две змеи. Зелёная и голубая отступают независимо. У каждой свой цвет, маршрут и гнездо.</p><p>На <a href="levels.html#122">№122</a> змея прикрывает скрытые блоки, на <a href="levels.html#138">№138</a> путь к сундуку закрывают змея и стена.</p>':'')
  +(key==='pipes'?'<p class="model-caption"><b>Смешанные очереди.</b> На <a href="levels.html#171">№171</a> одна роща и четыре обычные колонки. На <a href="levels.html#176">№176</a> три рощи и одна обычная колонка.</p><p><b>Все колонки с рощами.</b> На <a href="levels.html#194">№194</a> и <a href="levels.html#197">№197</a> видны только панды перед тремя рощами. Каждая роща выпускает панд по очереди и ведёт свой счёт.</p>':'')
  +(key==='egg_boxes'?'<p class="model-caption">В пробе слева красное яйцо раскалывается с четвёртого удара, жёлтое со второго. Справа голубому нужно три попадания. Пустая лунка закрывает проход до исчезновения коробки. На всех 11 уровнях кампании уже есть новые модели, трещины и звуки. Пока в каждой коробке шесть яиц по два удара.</p>':'')
  +(key==='gates'?gateExamples()+'<p>Короткие и длинные планки вместе встречаются на уровнях <a href="levels.html#75">75</a> и <a href="levels.html#92">92</a>. На <a href="levels.html#125">№125</a> ворота сочетаются со скрытыми блоками, на <a href="levels.html#133">№133</a> — с прочными.</p>':'')
  +(key==='dispensers'?'<p>На <a href="levels.html#77">уровне 77</a> два генератора разного размера. На <a href="levels.html#79">уровне 79</a> оба одного цвета.</p>':'')+links;

 }
 if(!modal.open)modal.showModal();modal.scrollTop=0;
}
$('cards').onclick=e=>{const b=e.target.closest('[data-open]');if(b)location.hash=b.dataset.open};
$('pager').onclick=()=>{limit+=24;render()};
for(const el of [$('find'),$('tier'),combo])el.oninput=()=>{limit=24;render()};
$('reset').onclick=()=>{$('find').value=$('tier').value=combo.value='';limit=24;render()};
modal.querySelector('.close').onclick=()=>modal.close();
modal.onclick=e=>{if(e.target===modal)modal.close()};
modal.onclose=()=>{if(location.hash){try{history.replaceState(null,'',location.href.split('#')[0])}catch{location.hash=''}}};
window.addEventListener('hashchange',show);
if(onLevels){
 $('listMode').onclick=()=>switchView(false);
 $('artMode').onclick=()=>switchView(true);
 switchView(new URL(location.href).searchParams.get('view')==='gallery');
}else render();
if(location.hash)show();
})();
