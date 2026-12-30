(() => {
const specs={
 hidden:['Скрытая панда','Панда с вопросом покажет цвет, когда дойдёт до первого ряда. Заранее оставь место в запасе.'],
 plates:['Прочный блок','Попадай пандой того же цвета. Число показывает, сколько попаданий осталось до разрушения.'],
 vaults:['Ключ и замок','Расчисти прямой путь от края поля к ключу. Он сам снимет замок с панды.'],
 timer:['Уровень на время','Разбери мозаику до конца отсчёта. На последних 15 секундах цифры краснеют и начинают пульсировать. На таймере нельзя включить ×2 вручную даже с постоянным доступом или во время бесплатной пробы. Последние пять панд ускоряются бесплатно, таймер сохраняет обычный темп.'],
 gates:['Ворота','Подбери панду в цвет планки. Каждое попадание укорачивает её на одну клетку и открывает путь к блокам. У планок может быть разная длина. Каждая открывается отдельно.'],
 dispensers:['Генератор','Когда путь открыт, генератор возвращает блоки своего цвета на освободившиеся места. У каждого генератора свой запас до восьми блоков. Число на корпусе показывает остаток.'],
 hidden_blocks:['Скрытый блок','Убери блоки между лентой и знаком вопроса. Как только путь откроется, станет виден цвет.'],
 snake:['Змея','Попади в змею пандой того же цвета. После каждого попадания змея укорачивается на одну клетку со стороны головы. В конце она прячется в гнезде.'],
 walls:['Стена','Стены не разрушаются. На уровне №120 две деревянные стены закрывают замок с боков. Выбери панду, которая попадёт в блоки сверху или снизу.'],
 egg_boxes:['Коробка с яйцами','На каждом из 11 уровней кампании с яйцами один лоток на шесть яиц. Первый удар подходящего цвета оставляет трещину, второй разбивает яйцо. Для победы очисти мозаику и разбей все яйца. В тестовом ролике два лотка и яйца на 2–4 попадания.'],
 pipes:['Панды в бамбуке','Когда перед рощей не останется панд, листья раздвинутся и выйдет следующая. Число над рощей показывает, сколько панд ещё внутри. После выхода последней панды роща исчезнет.'],
 glacier:['Ледник','Разбивай блоки вокруг ледника. Каждый снимает единицу прочности. Когда счётчик дойдёт до нуля, центр откроется.']
};
for (const n of [2,3,4,5]) specs[n]=['Связка из '+n+' панд','Выведи всю группу в первый ряд и освободи места на ленте под всех панд. Нажми на любую из них, чтобы запустить всю связку.'];
const group=k=>k==='timer'?'Время':['hidden','pipes','2','3','4','5'].includes(k)?'Очередь':'Поле';
const preview=k=>{
 const egg=k==='egg_boxes',grove=k==='pipes',media=egg?'egg-lab':k;
 const version=egg?'?v=3':grove?'?v=bamboo1':k==='snake'?'?v=retreat2':'';
 const label=egg||grove?'Со звуком':'Показать';
 const sounds=egg?`<div class="egg-cues"><a href="music.html#egg-lab">Музыка и звуки →</a>
  <button type="button" class="tag link" data-cue="crack" aria-label="Послушать трещину">▶ Трещина</button>
  <button type="button" class="tag link" data-cue="break" aria-label="Послушать раскол">▶ Раскол</button>
  <audio preload="none"></audio></div>`:grove?`<div class="egg-cues"><a href="music.html#bamboo">Музыка и звуки →</a>
  <button type="button" class="tag link" data-cue="rustle" aria-label="Послушать шелест листьев">▶ Шелест листьев</button>
  <audio preload="none"></audio></div>`:'';
 return `<div class="demo"><video playsinline ${egg||grove?'':'muted'} preload="none" aria-label="${specs[k][0]}" poster="media/${media}.webp${version}" src="media/${media}.mp4${version}"></video></div><div class="demo-bar"><span>${egg?'Тест Godot':group(k)}</span><button type="button" class="play-demo" aria-label="${label} · ${specs[k][0]}">▶ ${label}</button></div>${sounds}`;
};
window.DEMO={specs,group,preview};
let active;
function marker(v,text){
 const btn=v.parentElement.nextElementSibling.querySelector('.play-demo');
 btn.textContent=text;btn.setAttribute('aria-label',text.slice(2)+' · '+v.getAttribute('aria-label'));
}
document.addEventListener('click',async e=>{
 const cue=e.target.closest('[data-cue]');
 if(cue){
  const a=cue.parentElement.querySelector('audio');
  if(active)active.pause();
  active=a;
  a.src=cue.dataset.cue==='rustle'?'media/audio/bamboo_rustle.wav':'media/audio/egg_'+cue.dataset.cue+'.wav';
  a.volume=cue.dataset.cue==='rustle' ? .52 : cue.dataset.cue==='crack' ? .82 : .73;
  a.onended=()=>{if(active===a)active=null};
  try{await a.play()}catch(err){if(err.name!=='AbortError')cue.textContent='Повторить'}
  return;
 }
 const b=e.target.closest('.play-demo'),v=b?b.parentElement.previousElementSibling.querySelector('video'):e.target.closest('.demo video');
 if(!v)return;
 if(!v.paused){v.pause();return}
 if(active&&active!==v)active.pause();
 active=v;
 v.onplay=()=>marker(v,'Ⅱ Пауза');
 v.onpause=()=>marker(v,'▶ Продолжить');
 v.onended=()=>{marker(v,'↻ Повторить');active=null};
 try{if(v.ended)v.currentTime=0;await v.play()}catch(err){if(err.name!=='AbortError')marker(v,'↻ Повторить')}
});
document.addEventListener('close',e=>{if(active&&e.target.contains(active)){active.pause();active=null}},true);
})();
