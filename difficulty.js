(()=>{
'use strict';
const by=id=>document.getElementById(id);
const {levels, goal, campaign, labels:names, palette, passMargin, fmt, bounds}=window.BALANCE;
const data={...window.DIFFICULTY,total:goal};
const tiers={E:'Обычный',M:'Средний',H:'Сложный',V:'Очень сложный',T:'На время'};
const modes=['Смешанный спам','Спам через запас','Адаптивный спам','Случайный спам'];
const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const signed=x=>x==null?'—':(x>0?'+':'')+fmt(x)+'%';
const delta=(x,y)=>x==null||!y?null:(x-y)*100/y;
const title=l=>'№'+l.n+(l.name.startsWith('№')?'':' · '+escape(l.name));
const planned=l=>fmt(l.lo)+'–'+fmt(l.hi);
const tempos=l=>l.tempos||3;
const pace={6:'быстром',18:'среднем',36:'медленном'};
function reason(l,a){
 const {key,slot,k}=a,s=l.slots[slot-1],m=modes[k],q='Вариант '+slot+'. ';
 const hit=k!=null?s.wins[k]+' из 5':'';
 switch(key){
  case 'plan':return q+'Умный бот прошёл '+(tempos(l)-s.loss)+' из '+tempos(l)+' попыток. '+(s.failed||'Проверить первый неудачный ход.');
  case 'low':case 'high':return q+'Сложность выбора панды в этой расстановке — '+scaleText(s.d)+'. '+(l.n<=3?'Это обучение. Проверь, понятен ли первый ход.':'Сравни с остальными расстановками.');
  case 'stable':return q+'На '+pace[l.repeat.find(z=>z[0]===slot)[1]]+' темпе игра через полный запас дала минимум 4 победы из 5 в каждой из двух серий.';
  case 'outlier':return q+'Сложность выбора панды — '+scaleText(s.d)+'. '+gapText('d',s.d,l.goal)+'. Между самой лёгкой и самой трудной расстановкой разница в '+points(Math.max(...l.slots.map(v=>v.d))-Math.min(...l.slots.map(v=>v.d)))+'.';
  case 'reserve':case 'adaptive':return q+m+' дал '+hit+' побед. На уровне в целом — '+l.wins[k]+' из '+(l.q*5)+'.';
  case 'limit':return q+'Лимит симуляции достигнут в '+s.lim+' из 20 партий со спамом. Исход этих партий неизвестен.';
  case 'spread':return q+m+' дал '+hit+' побед. Разброс между вариантами — '+l.spread[k]+' п. п.';
  case 'mixHigh':case 'mixLow':return 'Смешанный спам выиграл '+fmt(l.wins[0]*20/l.q)+'% при ориентире '+l.band.join('–')+'%. '+q+'Здесь побед '+hit+'.';
  case 'repeatColors':return 'Варианты 3 и 4 совпадают по порядку цветов, хотя данные панд различаются.';
 }
}
function advice(l,a){
 const j=a.slot,s=l.slots[j-1],v='Вариант '+j+'. ';
 const low=s.d!=null&&s.d<l.goal;
 switch(a.key){
 case 'plan':return v+'Проверить, какая панда возвращается в полный запас. Попробовать раньше открыть полезный цвет и повторить три темпа.';
 case 'stable':case 'reserve':return v+'Проверить, какой ход из запаса постоянно освобождает место. Сместить полезный цвет на ряд глубже и повторить три темпа.';
 case 'adaptive':return v+'Разнести доступные панды одного цвета по разным рядам. Проверить, сохранится ли проход планировщика.';
 case 'limit':return v+'Разобрать возвраты без попаданий и проверить, какой цвет застрял в запасе. Повторить серию после перестановки.';
 case 'repeatColors':return 'В варианте 4 изменить порядок двух разных цветов и сравнить с вариантом 3.';
 case 'spread':return v+'Сравнить первые ряды с вариантом '+(1+l.slots.findIndex(r=>r.wins[a.k]===Math.min(...l.slots.map(t=>t.wins[a.k]))))+'. Повторить серию на других стартах до перестановок.';
 case 'mixLow':return v+'Проверить, не блокирует ли первый ряд нужный цвет. Не упрощать уровень по одной серии.';
 case 'mixHigh':return v+'Проверить, сколько доступных цветов можно запустить подряд без выбора. Разнести их по рядам.';
 case 'outlier':case 'low':case 'high':
  if(l.n<=3)return 'Сначала проверить обучение вручную. Сохранить подсказку и первый ход, если правило понятно.';
  return v+(low?'Попробовать отодвинуть одну полезную панду из первого ряда.':'Попробовать поднять ближе к началу цвет, который нужен для освобождения запаса.')+(l.time?' Сохранить таймер.':'');
 }
}
function good(l){
 const r=[];
 if(l.ok)r.push('сложность выбора панды в пределах '+planned(l)+' из 100');
 r.push('умный бот прошёл '+(tempos(l)*l.q-l.loss)+' из '+tempos(l)*l.q+(l.tempos?' на шести темпах':''));
 if(l.band&&l.wins[0]*20/l.q>=l.band[0]&&l.wins[0]*20/l.q<=l.band[1])r.push('смешанный спам в норме');
 if(l.n===24)r.push('в дополнительной серии через полный запас было 56 побед и 64 переполнения за 120 партий');
 if(l.n===58)r.push('через запас 66 поражений из 120 без лимитов');
 return r.join(', ').replace(/^./,c=>c.toUpperCase())+'.';
}
function link(l,j){return 'levels.html?level='+l.n+'&variant='+j+'#'+l.n}
function table(l,focus){
 const rows=l.slots.map((s,i)=>'<tr class="'+(focus===i+1?'focus-row':'')+'"><th scope="row"><a href="'+link(l,i+1)+'" aria-label="Открыть вариант '+(i+1)+' уровня '+l.n+'">№'+(i+1)+'</a></th><td>'+fmt(s.d)+'</td><td>'+fmt(s.index)+'</td><td>'+(tempos(l)-s.loss)+'/'+tempos(l)+'</td>'+s.wins.map(v=>'<td>'+v+'/5</td>').join('')+'<td>'+s.lim+'</td></tr>').join('');
 const rest=l.flags.slice(1).map(a=>'<p>'+reason(l,a)+'</p>').join('');
 return '<div class="table-wrap"><table><thead><tr><th>Вариант</th><th>Выбор панды (D)</th><th>Прохождение (I)</th><th>Умный бот</th><th>Смешанный</th><th>Через запас</th><th>Адаптивный</th><th>Случайный</th><th>Лимит</th></tr></thead><tbody>'+rows+'</tbody></table></div><p>Обе оценки даны из 100. Для ботов показано, сколько раз они выиграли. Лимит — число незавершённых партий. Нажми на номер, чтобы открыть расстановку.</p>'+
 (l.reserve120!=null?'<p>В дополнительной проверке через запас из 120 попыток — победы '+l.reserve120+', переполнения '+l.overflows+(l.timeouts?', истекло время '+l.timeouts:'')+', лимиты '+l.limits+'. '+(l.tempos?'При проверке четырёх стратегий без планирования ни одна не давала стабильных побед. Неоконченные партии считаем отдельно.':'Эти попытки частично входят в основную серию.')+(l.unresolved?' В '+l.unresolved+' сочетаниях скорости и очереди результат пока неясен.':'')+''+(l.n===58?' Разброс 40 п. п. временно принят.':'')+'</p>':'')+rest+relative(l);
}
const unit=new Intl.PluralRules('ru');
const points=v=>fmt(v)+' '+({one:'балл',few:'балла',many:'баллов',other:'балла'}[unit.select(+Math.abs(v).toFixed(2))]);
const scaleText=v=>v==null?'Нет оценки':fmt(v)+' из 100';
const metricTitle=k=>k==='total'?'Общая сложность':k==='i'?'Сложность прохождения (I)':'Сложность выбора панды (D)';
const subject=k=>k==='total'?'Уровень':k==='i'?'Пройти уровень':'Выбрать панду';
function gapText(k,a,p){
 if(a==null)return 'Нет результата для сравнения';
 const z=Math.round((a-p)*100)/100;
 if(Math.abs(z)<.005)return 'Точное совпадение с целью';
 return subject(k)+' на '+points(Math.abs(z))+(z>0?' труднее':' проще')+', чем задумано';
}
function winsText(l){
 if(l.tries===l.randomWins&&l.tries===l.beginnerWins)return 'Каждый бот выиграл '+l.tries+' из '+l.tries+' партий. Поражений нет, поэтому оценка равна нулю.';
 if(l.randomWins===0&&l.beginnerWins===0)return 'Каждый бот проиграл '+l.tries+' из '+l.tries+' партий. Поэтому оценка равна 100 из 100.';
 return 'Бот, который нажимает наугад, выиграл '+l.randomWins+' из '+l.tries+'. Бот-новичок выиграл '+l.beginnerWins+' из '+l.tries+'. Его партии учитываем дважды.';
}
function dText(l){
 if(l.d==null)return l.status==='gray'?'Пока есть только цель.':'Умный бот прошёл '+(tempos(l)*l.q-l.loss)+' из '+(tempos(l)*l.q)+' партий. Общей оценки пока нет.';
 const verdict=l.ok?'В пределах нормы':l.d<l.lo?'Ниже допустимой границы':'Выше допустимой границы';
 return verdict+'. Для №'+l.n+' допустимо от '+fmt(l.lo)+' до '+fmt(l.hi)+' из 100.';
}
function relative(l){
 const r=(k,v,p)=>v==null?'':!p?'Цель равна нулю, процент не рассчитывается.':metricTitle(k)+' — '+signed(delta(v,p))+' относительно цели '+scaleText(p)+'.';
 return '<p><b>Изменение оценок в процентах</b></p><p>'+r('i',l.index,l.target)+' '+r('d',l.d,l.goal)+'</p><p>За 100% берём плановую оценку этого уровня. Минус означает снижение оценки, плюс — рост. Например, снижение с 0,97 до 0 составляет 100% от цели, но всего 0,97 балла на всей шкале. По этому проценту нельзя судить о шансах игрока.</p>';
}
function score(l,k){
 const pass=k==='i',target=pass?l.target:l.goal,value=pass?l.index:l.d;
 const note=pass?'Чем чаще проигрывают два простых бота, тем труднее уровень. Допустимая разница с целью — до '+passMargin+' баллов.':'Чем меньше полезных ходов и мест в запасе, тем труднее выбрать панду.';
 const row=(s,v)=>'<div><dt>'+s+'</dt><dd>'+scaleText(v)+'</dd></div>';
 return '<div class="score-box"><h4>'+metricTitle(k)+'</h4><span class="definition">'+note+'</span>'+
  '<dl>'+row('Цель уровня',target)+row(pass?'По партиям двух ботов':'По ходам умного бота',value)+'</dl>'+
  '<strong>'+gapText(k,value,target)+'</strong><span class="definition">'+(pass?(l.passOut?'За пределами допуска. ':'В пределах допуска. ')+winsText(l):dText(l)+(value===0?' Ноль — нижняя граница шкалы сложности выбора.':''))+'</span></div>';
}
function card(l){
 const idle=l.status==='gray';
 const a=l.flags?.[0];
 const head='<article tabindex="-1" data-level="'+l.n+'" class="card '+l.status+'"><div class="card-title"><h3>'+title(l)+'</h3><span class="badge">'+(idle?'Ещё не переработан':names[l.status])+'</span></div><div class="sub">'+tiers[l.t]+(l.time?' · '+l.time+' с':'')+' · '+l.q+(l.q===1?' расстановка':' расстановки')+' · '+l.cols+(l.cols>=5?' столбцов':' столбца')+(l.lesson?' · Обучение «'+escape(l.lesson)+'»':'')+(l.rest?' · Передышка':'')+'</div>';
 const facts='<div class="overall-score"><div><small>Общая сложность</small><strong>'+ (l.total==null?'Нет замера':scaleText(l.total))+'</strong></div><div><small>Цель уровня</small><strong>'+scaleText(l.aim)+'</strong></div></div>';
 if(idle)return head+'<p>Плановая сложность — '+scaleText(l.aim)+'. Замеров пока нет.</p></article>';
 const difficultSlot=l.slots.reduce((worst,v,j)=> (v.index-l.slots[worst].index)*(l.index>l.target?1:-1)>0?j:worst,0)+1;
 const startPass=l.passOut && !l.choiceOut && !l.loss && a?.key!=='stable';
 const openSlot=startPass?difficultSlot:a?.slot;
 const correction=startPass
   ?(l.q>1?'Начать с варианта '+difficultSlot+'. ':'')+(l.index>l.target?'Сравнить первые ходы новичка с удачной партией. Проверить, где заканчивается место в запасе.':'Проверить, можно ли выиграть повторением одного хода. Учесть подсказки и передышки.')
   :a?advice(l,a):'Оставить текущие очереди.';
 const extra=l.previousTarget!=null?'<p>Уровень с таймером проверяем как сложный по плану второй сотни. Цели прохождения и выбора панды — '+fmt(l.target)+' и '+fmt(l.goal)+'. В запасе осталось минимум '+fmt(l.secondsMin)+' с, в среднем '+fmt(l.secondsAvg)+' с при ориентире '+fmt(l.secondsGoal)+' с.</p>':l.original?'<p>Для уровня с таймером цель выбора панды изменили с '+scaleText(l.original)+' до '+scaleText(l.goal)+'. Используем новую цель.</p>':'';
 return head+facts+(l.total==null?'':'<p class="gap">'+gapText('total',l.total,l.aim)+'.</p>')+
  '<p>'+l.why+'</p><h4 class="action">'+(l.status==='green'?'Рекомендация':'Что сделать')+'</h4><p>'+correction+'</p>'+
  '<details data-focus="'+(openSlot||0)+'"><summary>Подробности · обе оценки и расстановки ('+l.q+')</summary><div class="scores">'+score(l,'i')+score(l,'d')+'</div>'+
  '<p>'+good(l)+'</p>'+extra+(a?'<p>'+reason(l,a)+'</p>'+(correction!==advice(l,a)?'<p>'+advice(l,a)+'</p>':''):'')+
  '</details><div class="summary"><a href="'+(openSlot?link(l,openSlot):'levels.html#'+l.n)+'">'+(openSlot?'Открыть вариант '+openSlot:'Открыть уровень')+' →</a><a href="#project-header">К шкале ↑</a></div></article>';
}
const controls=['query','state','tier','sort'].map(by);
const params=new URLSearchParams(location.search);
let selection=0,which=['i','d'].includes(params.get('metric'))?params.get('metric'):'total',extent=campaign.checked,point=Math.max(1,Math.min(campaign.checked,parseInt(params.get('level'),10)||1));
function reset(){controls.forEach((v,i)=>{v.value=i===3?'n':''})}
function filter(){
 const [search,status,tier,sort]=controls.map(el=>el.value);
 const q=search.trim().replace(/^№\s*/,'').toLowerCase();
 const found=levels.filter(l=>(!q||(/^\d+$/.test(q)?l.n===+q:l.name.toLowerCase().includes(q)))&&(!status||l.status===status||result(l)===status)&&(!tier||l.t===tier));
 const order=['red','yellow','green','gray'];
 const field={gap:['d','goal'],index:['index','target'],total:['total','aim']}[sort];
 if(sort==='bad')found.sort((a,b)=>order.indexOf(a.status)-order.indexOf(b.status)||a.n-b.n);
 if(field){
  const [value,target]=field;
  const gap=l=>l[value]==null?-1:Math.abs(l[value]-l[target]);
  found.sort((a,b)=>gap(b)-gap(a)||a.n-b.n);
 }
 by('num').textContent=found.length+' из 200';
 by('list').innerHTML=found.map(card).join('')||'<p>Таких уровней нет. Измени фильтры или сбрось их.</p>';
 by('legend').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(status===b.dataset.status)));
 mark();
}
const rangeGroup=by('range-group'),groupSize=20;
for(let n=1;n<=levels.length;n+=groupSize)rangeGroup.add(new Option('Уровни '+n+'–'+Math.min(n+groupSize-1,levels.length),n));
rangeGroup.add(new Option('Все уровни',0));
const phoneMap=()=>innerWidth<=710;
function displayGroup(start) {
 rangeGroup.value=start;
 const all=!start||!phoneMap();
 by('back-group').disabled=all||start<=1;
 by('next-group').disabled=all||start+groupSize>levels.length;
 for(const track of by('strip').children)track.hidden=!all&&Number(track.firstElementChild.dataset.n)!==start;
 const current=selection||1;
 const first=!all&&(current<start||current>=start+groupSize)?start:current;
 for(const b of by('strip').querySelectorAll('button')){
  b.setAttribute('aria-current',String(+b.dataset.n===selection));b.tabIndex=+b.dataset.n===first?0:-1;
 }
}
const groupFor=n=>1+Math.floor((n-1)/groupSize)*groupSize;
rangeGroup.onchange=()=>displayGroup(+rangeGroup.value);
by('back-group').onclick=()=>displayGroup(+rangeGroup.value-groupSize);
by('next-group').onclick=()=>displayGroup(+rangeGroup.value+groupSize);
function mark(){
 document.querySelectorAll('.card.selected').forEach(e=>e.classList.remove('selected'));
 document.querySelector('.card[data-level="'+selection+'"]')?.classList.add('selected');
 displayGroup(+rangeGroup.value);
}
function jump(n){
 if(!levels[n-1])return;
 hide();selection=n;if(+rangeGroup.value)rangeGroup.value=groupFor(n);
 if(!document.querySelector('.card[data-level="'+n+'"]')){reset();filter()}else mark();
 const active=document.querySelector('.card.selected');
 if(!active)return;
 if(location.hash!=='#'+n){try{history.replaceState(null,'','#'+n)}catch{location.hash=n}}
 active.focus({preventScroll:true});active.scrollIntoView({block:'center'});
 if(n>extent){extent=200;draw()}read(n);
}
by('list').addEventListener('toggle',e=>{
 const d=e.target;
 if(d.tagName!=='DETAILS'||!d.open||d.querySelector('table'))return;
 d.insertAdjacentHTML('beforeend',table(levels[+d.closest('.card').dataset.level-1],Number(d.dataset.focus)));
 const headings=d.querySelectorAll('thead th');
 for(const cell of d.querySelectorAll('tbody td'))cell.dataset.label=headings[cell.cellIndex].textContent;
},true);
by('state').add(new Option('Все статусы',''));
for(const [id,s] of Object.entries(names)){
 by('state').add(new Option(s,id));
 by('legend').insertAdjacentHTML('beforeend','<button class="'+id+'" data-status="'+id+'">'+s+' <b>'+levels.filter(l=>l.status===id).length+'</b></button>');
}
by('legend').onclick=e=>{const b=e.target.closest('button');if(!b)return;const v=b.dataset.status;reset();if(b.getAttribute('aria-pressed')!=='true')by('state').value=v;filter();by('reviews').scrollIntoView({block:'start'})};
for(const el of controls)el.addEventListener('input',filter);
by('reset').onclick=()=>{reset();filter()};
by('explain').onclick=()=>{by('method').open=true};
by('reviewed').textContent='Проверено '+campaign.checked+' из '+levels.length;
by('overall-campaign').innerHTML='<div><b>Общая сложность кампании</b><strong>'+scaleText(campaign.total)+'</strong></div>'+
 '<div><b>Цель по плану</b><strong>'+scaleText(campaign.aim)+'</strong></div>'+
 '<p><b>'+(campaign.aim==null?'Нет общего замера':campaign.total===campaign.aim?'Совпадает с планом':(campaign.total>campaign.aim?'Труднее':'Проще')+' плана на '+points(Math.abs(campaign.total-campaign.aim)))+'</b>Сравниваем одни и те же уровни с двумя замерами ('+campaign.size+' из '+campaign.checked+' проверенных).</p>';
function tip(html,x,y){
 const t=by('tip');t.innerHTML=html;t.hidden=false;
 t.style.left=Math.max(6,Math.min(innerWidth-t.offsetWidth-7,x-t.offsetWidth/2))+'px';
 t.style.top=Math.max(6,Math.min(innerHeight-t.offsetHeight-6,y-t.offsetHeight>16?y-t.offsetHeight-12:y+20))+'px';
}
function hide(){by('tip').hidden=true}
function strip(){
 const per=phoneMap()?groupSize:innerWidth<810?50:innerWidth<1050?100:200;
 let html='';
 for(const l of levels){
  const n=l.n,k=(n-1)%per;
  if(!k)html+='<div class="track">';
  const tick=!k||k===per-1||(k+1)%(per<50?5:per<200?10:20)===0;
  html+='<button class="'+l.status+'" data-n="'+n+'" aria-label="'+title(l)+' · '+names[l.status]+'">'+(tick?'<span class="tick">'+n+'</span>':'')+'</button>';
  if(k===per-1)html+='</div>';
 }
 by('strip').innerHTML=html;mark();
}
function showLevel(e){
 if(phoneMap())return;
 const b=e.target.closest('button');if(!b)return;
 const l=levels[b.dataset.n-1],r=b.getBoundingClientRect();
 tip('<b>'+title(l)+' · '+names[l.status]+'</b><span>Общая сложность — '+(l.total==null?'нет оценки':scaleText(l.total))+'</span><span>Цель — '+scaleText(l.aim)+'</span><span>'+l.why+'</span>',r.left+r.width/2,r.top);
}
for(const type of ['pointerover','focusin'])by('strip').addEventListener(type,showLevel);
for(const type of ['pointerleave','focusout'])by('strip').addEventListener(type,hide);
by('strip').onclick=e=>jump(Number(e.target.closest('button')?.dataset.n));
by('strip').onkeydown=e=>{
 const n=+e.target.dataset.n,p=phoneMap()?5:by('strip').firstChild.children.length;
 const next={ArrowLeft:n-1,ArrowRight:n+1,ArrowUp:n-p,ArrowDown:n+p,Home:1,End:200}[e.key];
 if(next!=null){
  e.preventDefault();
  const number=Math.max(1,Math.min(levels.length,next));
  if(phoneMap()&&+rangeGroup.value)displayGroup(groupFor(number));
  by('strip').querySelector('[data-n="'+number+'"]').focus()
 }
};
const analyzed=levels.filter(l=>l.status!=='gray');
const outcomes={inside:'В пределах цели',low:'Легче плана',high:'Сложнее плана',missing:'Нет оценки'};
function result(l){
 if(l.status==='gray')return 'pending';
 return l.d==null?'missing':l.ok?'inside':l.d<l.lo?'low':'high';
}
for(const [key,label]of Object.entries(outcomes)){
 const count=analyzed.filter(l=>result(l)===key).length;
 by('state').add(new Option('Выбор панды · '+label,key));
 by('counts').insertAdjacentHTML('beforeend','<button data-result="'+key+'">'+label+' <b>'+count+'</b></button>');
}
by('counts').onclick=e=>{
 const b=e.target.closest('button');
 if(!b)return;
 reset();by('state').value=b.dataset.result;filter();by('reviews').scrollIntoView({block:'start'});
};
let left=0,width=0,yPos=()=>0,view=['plan','actual'].includes(params.get('view'))?params.get('view'):'gap',step=0;
const x=n=>left+step*(n-.5);
const measured=n=>levels[n-1]?.[which==='i'?'index':which];
const diff=n=>measured(n)==null?null:Math.round((measured(n)-data[which][n-1])*100)/100;
function rangeAt(n){
 const [low,high]=bounds(which,n);
 const target=data[which][n-1];
 const distance=value=>Math.round((value-target)*100)/100;
 const limits=view==='gap'?[distance(low),distance(high)]:[low,high];
 return {low,high,limits};
}
function metricInRange(){return which==='total'?' Общий балл в пределах диапазона.':which==='i'?' В пределах допуска.':' В пределах нормы.'}
function rangeText(n,value){
 const {low,high,limits}=rangeAt(n);
 const signedPoint=v=>(v>0?'+':'')+fmt(v);
 const interval='Допустимо от '+fmt(low)+' до '+fmt(high)+' из 100.';
 const delta=view==='gap'?' Допуск на графике от '+signedPoint(limits[0])+' до '+signedPoint(limits[1])+'.':'';
 const verdict=value==null?'':value>high?' Выше границы на '+points(value-high)+'.':
   value<low?' Ниже границы на '+points(low-value)+'.':metricInRange();
 return interval+delta+verdict;
}
function comparison(n){
 const actual=measured(n),v=data[which][n-1],l=levels[n-1],pass=which==='i';
 const why=which==='total' && l?names[l.status]+'. '+l.why:actual==null?(n>200?'В плане есть цель. Результатов игры пока нет.':n>campaign.checked?'Уровень ещё не переработан. Результатов проверки пока нет.':dText(l)):pass?winsText(l):'';
 const name=metricTitle(which);
 const plan='Цель уровня — '+scaleText(v)+'.';
 const outcome=(which==='total'?'Общий результат':pass?'По партиям двух ботов':'По ходам умного бота')+' — '+scaleText(actual)+'.';
 const verdict=actual==null?'':gapText(which,actual,v)+'.';
 const range=rangeText(n,actual);
 const info=actual==null?plan:plan+' '+outcome;
 const display='<span class="read-title">'+name+'</span> <span class="read-values">'+info+'</span> <span class="read-conclusion">'+verdict+'</span> <span class="read-range">'+range+'</span> <span class="read-note">'+why+'</span>';
 return {display,text:[name,info,verdict,range,why].filter(Boolean).join(' '),tip:'<span>'+name+'</span><span>'+info+'</span>'+(verdict?'<strong>'+verdict+'</strong>':'')+'<span class="tip-range">'+range+'</span><span>'+why+'</span>'};
}
function read(n,hover=false){
 point=n;
 const info=comparison(n),text=info.text;
 by('reading').innerHTML=info.display;
 if(document.activeElement!==by('pick'))by('pick').value=n;
 by('open-card').hidden=n>200;
 by('figure').setAttribute('aria-valuenow',n);by('figure').setAttribute('aria-valuetext','№'+n+' · '+text);
 const target=by('spot');
 target.setAttribute('x',x(n)-Math.max(3,step)/2);
 const {limits}=rangeAt(n);
 if(view!=='gap'){
  const high=yPos(limits[1]),low=yPos(limits[0]);
  by('limit-high').setAttribute('d','M'+left+' '+high+'h'+width);
  by('limit-low').setAttribute('d','M'+left+' '+low+'h'+width);
  by('selected-band').setAttribute('y',high);
  by('selected-band').setAttribute('height',low-high);
 }
 by('limit-key').textContent=view==='gap'?'Красные линии — допустимое отклонение':'Красные линии — границы для №'+n;

 if(hover){
  const r=by('figure').getBoundingClientRect();
  const v=view==='gap'?diff(n):view==='plan'?data[which][n-1]:measured(n);
  tip('<b>'+(n<=200?title(levels[n-1]):'№'+n)+'</b>'+info.tip,r.left+x(n),r.top+yPos(v??0));
 }
}
function draw(){
 const fig=by('figure'),w=fig.clientWidth||980,h=fig.clientHeight||236,base=h-25;
 left=38;width=w-left-14;step=width/extent;
 const gap=view==='gap',plan=view==='plan',index=which==='i';
 const vals=Array.from({length:extent},(_,i)=>plan?data[which][i]:gap?diff(i+1):measured(i+1));
 const scale=gap?(which==='i'?[-20,0,20,40,60,80]:which==='total'?[-10,0,10,20,30,40]:[-10,-5,0,5,10]):[0,25,50,75,100];
 const real=vals.filter(v=>v!=null);
 if(gap){
  const by=scale[1]-scale[0];
  while(Math.min(...real)<scale[0])scale.unshift(scale[0]-by);
  while(Math.max(...real)>scale.at(-1))scale.push(scale.at(-1)+by);
 }
 yPos=v=>base-(base-11)*(v-scale[0])/(scale.at(-1)-scale[0]);
 const nodes=[];
 // В сравнении ось общая, поэтому у каждого уровня свой участок границы.
 // В абсолютных значениях показываем две горизонтали выбранного уровня.
 let edges='';
 if(gap){
  const paths=['',''];
  vals.forEach((v,j)=>{
   if(v==null)return;
   const {limits}=rangeAt(j+1);
   const [bottom,top]=limits.map(yPos);
   const start=left+step*j,end=start+step;
   nodes.push('<rect class="allowed" x="'+start+'" y="'+top+'" width="'+step+'" height="'+(bottom-top)+'" fill="#e1e9fa"/>');
   [bottom,top].forEach((y,k)=>{
    paths[k]+=(j===0||vals[j-1]==null?'M'+start.toFixed(2)+' ':'V')+y.toFixed(2)+'H'+end.toFixed(2);
   });
  });
  edges=paths.map((path,i)=>'<path class="range-edge" id="limit-'+(i?'high':'low')+'" d="'+path+'"/>').join('');
 }else{
  nodes.push('<rect id="selected-band" x="'+left+'" width="'+width+'" fill="#e1e9fa"/>');
  edges='<path class="range-edge guide-line" id="limit-low"/><path class="range-edge guide-line" id="limit-high"/>';
 }
 for(const i of scale){
  nodes.push('<text x="30" y="'+(yPos(i)+4)+'" text-anchor="end">'+(gap&&i>0?'+':'')+i+'</text><path d="M'+left+' '+yPos(i)+'h'+width+'" stroke="'+(i===0?'#687590':'#e0e5ef')+'" stroke-dasharray="'+(i===0?'none':'3 4')+'"/>');
 }
 const interval=extent===3000?(width<500?1000:500):extent===200?(width<500?50:20):(width<500?30:10);
 const ticks=[1];for(let i=interval;i<=extent;i+=interval)ticks.push(i);
 for(const n of ticks)nodes.push('<text x="'+x(n)+'" y="'+(h-5)+'" text-anchor="middle">'+n+'</text>');
 if(plan){
  const line=vals.map((v,j)=>x(j+1).toFixed(2)+' '+yPos(v).toFixed(2)).join(' L');
  nodes.push('<path id="growth" d="M'+line+'" fill="none" stroke="#148364" stroke-linejoin="round" stroke-width="'+(extent===3000?.86:1.9)+'"/>');
 }else{
  const bw=Math.max(1,step*.76);
  vals.forEach((v,j)=>{
   if(v==null){
    if(j<campaign.checked)nodes.push('<text class="no-measure" x="'+x(j+1)+'" y="'+(yPos(0)-4)+'" text-anchor="middle">?</text>');
    return;
   }
   const shade=which==='total'?palette[levels[j].status]:gap?(v===0?'#495776':v<0?'#138b80':'#7650d7'):'#4262c7';
   nodes.push('<rect class="bar" x="'+(x(j+1)-bw/2)+'" y="'+(Math.min(yPos(v),yPos(0))-(v===0?1:0))+'" width="'+bw+'" height="'+Math.max(1,Math.abs(yPos(v)-yPos(0)))+'" rx="'+Math.min(1.7,bw/3)+'" fill="'+shade+'"/>');
  });
  if(extent>campaign.checked){
   const start=left+campaign.checked*step;
   nodes.push('<rect x="'+start+'" y="10" width="'+(w-14-start)+'" height="'+(base-10)+'" fill="#eef1f7"/><text x="'+(start+step*(extent-campaign.checked)/2)+'" y="'+(base/2)+'" text-anchor="middle">Нет замеров</text>');
  }
 }
 nodes.push(edges);
 nodes.push('<rect id="spot" width="'+Math.max(3,step)+'" y="9" height="'+(base-8)+'" fill="#1e224d" opacity=".11"/>');
 by('chart').innerHTML=nodes.join('');
 fig.setAttribute('aria-valuemax',extent);
 const name=metricTitle(which);
 const label=which==='total'?'уровня':index?'прохождения':'выбора панды';
 const scaleNote=which==='total'?'Поровну учитываем, насколько трудно выиграть и насколько трудно выбрать панду. Например, 80 за прохождение и 60 за выбор дают 70 из 100. Цель считаем так же.':index?'Два простых бота пробуют выиграть. Оценка 0 из 100 означает, что оба выиграли все партии. При 100 из 100 оба всегда проигрывали. Чем чаще они проигрывают, тем труднее пройти уровень.':'Умный бот оценивает, легко ли понять, какую панду запустить. Если есть несколько полезных цветов и свободные места, выбирать проще. Если место одно, а нужный цвет далеко в очереди, выбирать труднее.';
 by('metric-note').innerHTML='<b>'+name+'.</b> '+scaleNote;
 const band='<span class="band-key" id="limit-key"></span>';
 by('chart-name').innerHTML=gap?'<b>Разница с целью по сложности '+label+' в баллах</b><span class="up">↑ Труднее, чем задумано</span><span class="down">↓ Проще, чем задумано</span>':plan?'<b class="target-line">Зелёная линия — плановая сложность '+label+' ('+(index?'целевой индекс I':'целевой балл D')+') из 100</b>':'<b class="actual-line">Синие столбики — сложность '+label+' по результатам ботов ('+(index?'индекс I':'балл D')+') из 100</b>';
 if(which==='total')by('chart-name').innerHTML=gap?'<b>Разница с общей целью, в баллах</b><span>↑ Труднее плана</span><span>↓ Проще плана</span>':plan?'<b class="target-line">План общей сложности каждого уровня из 100</b>':'<b>Общая сложность по результатам ботов из 100</b>';
 by('chart-name').insertAdjacentHTML('beforeend',band);
 const note=gap?'Внизу — номера уровней. Из результата ботов вычитаем цель этого уровня. Ноль означает точное совпадение. Чем длиннее столбик, тем больше разница в баллах.':plan?'Каждая точка — цель отдельного уровня в плане кампании. После трудного уровня часто идёт передышка, поэтому линия опускается.':'Каждый столбик — результат проверки одного уровня. Ноль здесь означает минимальную сложность. Чтобы увидеть разницу с целью, нажми «Сравнить с целью».';
 const rule=which==='total'?(plan?' Выбери уровень, чтобы увидеть его цель.':' Цвет совпадает с карточкой. Даже при близком среднем один из замеров может выходить за границы. Знак «?» означает, что одной оценки пока нет.'):index?' Разница до '+passMargin+' баллов включительно допустима.':(gap?'':' Для проверенных уровней под графиком указаны допустимые границы.')+(plan?' Для №101, №119 и №139 взяты цели сложных уровней из обновлённого плана.':' Знак «?» у №88 означает, что умный бот прошёл не все партии.');
 const rangeGuide=gap?' Между красными линиями — допустимая разница для каждого уровня.':' Наведи на уровень или выбери его номер. Красные линии покажут его нижнюю и верхнюю границы.';
 by('explain-curve').textContent=note+rangeGuide+rule+(extent>campaign.checked?' Проверены уровни №1–'+campaign.checked+'.':'');
 const hints={gap:'Сравниваем сложность '+label+' у ботов с целью этого уровня. Вверх — труднее, вниз — проще. Ноль — точно по цели.',plan:'Зелёная линия показывает, какой задумали сложность '+label+' для каждого уровня. Это цель до проверки ботами.',actual:which==='total'?'Среднее двух оценок этого уровня по партиям ботов.':index?'Показываем сложность прохождения по проигрышам двух ботов. Партии новичка учитываем дважды.':'Показываем, насколько трудно было выбрать панду по ходу успешных партий умного бота.'};
 for(const btn of by('view').children){btn.dataset.help=hints[btn.dataset.value];btn.setAttribute('aria-description',btn.dataset.help)}
 by('counts').hidden=which!=='d';
 for(const id of ['metric','extent','view'])for(const b of by(id).children)b.setAttribute('aria-pressed',String(b.dataset.value===String(id==='metric'?which:id==='view'?view:extent)));
 read(Math.min(point,extent));
}
for(const id of ['metric','extent','view'])by(id).onclick=e=>{
 const v=e.target.dataset.value;
 if(!v)return;
 if(id==='metric')which=v;
 if(id==='extent'){extent=+v;if(extent===3000)view='plan'}
 if(id==='view'){view=v;if(v!=='plan'&&extent===3000)extent=campaign.checked}
 hide();draw();
};
const fig=by('figure');
function locate(e){return Math.max(1,Math.min(extent,1+Math.floor((e.clientX-fig.getBoundingClientRect().left-left)/step)))}
fig.onpointermove=e=>read(locate(e),true);
fig.onpointerleave=hide;
fig.onclick=e=>{const n=locate(e);read(n,n>200);if(n<=200)jump(n)};
fig.onkeydown=e=>{
 const n={ArrowLeft:point-1,ArrowRight:point+1,Home:1,End:extent,PageDown:point+10,PageUp:point-10}[e.key];
 if(n!=null){e.preventDefault();read(Math.max(1,Math.min(extent,n)),true)}
 if(e.key==='Enter'){e.preventDefault();jump(point)}
};
fig.onblur=hide;
by('open-card').onclick=()=>jump(point);
function choose(){
 const n=Math.max(1,Math.min(3000,Math.round(+by('pick').value||1)));
 by('pick').value=n;point=n;
 if(n>extent){extent=n<=200?200:3000;if(extent===3000)view='plan';draw()}
 read(n);
}
by('pick').onchange=choose;
by('pick').onkeydown=e=>{if(e.key==='Enter')choose()};
for(const b of document.querySelectorAll('[data-help]')){
 b.setAttribute('aria-description',b.dataset.help);
 function explain(){
  if(phoneMap())return;
  const r=b.getBoundingClientRect();
  tip('<b>'+b.textContent+'</b>'+b.dataset.help,r.left+r.width/2,r.top);
 }
 b.addEventListener('pointerenter',explain);b.addEventListener('focus',explain);
 b.addEventListener('pointerleave',hide);b.addEventListener('blur',hide);
}
document.addEventListener('keydown',e=>{if(e.key==='Escape')hide()});
window.addEventListener('scroll',hide,{passive:true});
let raf=0;
window.addEventListener('resize',()=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>{hide();strip();draw()})});
function handleHash(){
 const n=Number(location.hash.slice(1));
 if(n>=1&&n<=200&&Number.isInteger(n))jump(n);
 if(location.hash==='#method')by('method').open=true;
}
window.addEventListener('hashchange',handleHash);
if(Object.hasOwn(names,params.get('status')))by('state').value=params.get('status');
strip();draw();filter();handleHash();
if(location.hash==='#reviews')by('reviews').scrollIntoView({block:'start'});
})();
