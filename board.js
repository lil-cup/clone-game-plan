'use strict';
const $=id=>document.getElementById(id);
const groups=[
 ['wish','Пожелания','#e58b36','#fff0e1','#974d0d'],
 ['talk','Обсудить','#e05c92','#ffe4f2','#a23165'],
 ['plan','Запланировано','#498ce8','#e5efff','#215899'],
 ['work','В работе','#7551d9','#eee7ff','#5832b0'],
 ['done','Готово','#21af88','#dcf6ec','#107353']
];
const isStage=c=>/^\d/.test(c.id)||c.kind==='task';
const stages=window.STAGES, base=new Map(stages.map(x=>[x.id,x]));
// Правки снятых задач сохраняем локально, чтобы оставались доступны остальные записи.
const retired=new Set(['egg-trays','review-29','idea-ios-banner','talk-first-play-stall','talk-progress-ios']);
const key='clone-game-board-v1';
let data={},editing,dragID;
const validStatus=s=>groups.some(g=>g[0]===s);
function parse(raw){
 const rec=JSON.parse(raw);
 if(!rec || Array.isArray(rec)||typeof rec!=='object') throw Error();
 for(const [id,v] of Object.entries(rec)){
  if(!(base.has(id)||retired.has(id)||/^my-[\w-]+$/.test(id))||!v||!validStatus(v.status)||!['title','body','note'].every(k=>typeof v[k]==='string'))throw Error();
 }
 return rec;
}
let readError='';
try{
 const raw=localStorage.getItem(key);
 if(raw!==null){
  try{data=parse(raw)}
  catch{readError='Не удалось распознать сохранённые записи. Исходные данные сохранены. Изменения пока видны только на этой вкладке.'}
 }
}catch{readError='Браузер ограничил доступ к личным записям. Изменения пока видны только на этой вкладке.'}
$('notice').textContent=readError;
function save(){
 if(readError){render();return}
 try{localStorage.setItem(key,JSON.stringify(data));$('notice').textContent=''}
 catch{$('notice').textContent='Не удалось сохранить изменения в браузере. Проверь, разрешено ли ему хранить данные.'}
 render()
}
function card(id){
 const v=data[id],b=base.get(id);
 if(!v)return b;
 if(!b)return {...v,id};
 const out={...b,note:v.note};
 // Сохраняем личный текст. Неизменённые поля и новый статус этапа берём из плана.
 for(const k of ['title','body'])if(typeof v.original?.[k]==='string' && v[k]!==v.original[k])out[k]=v[k];
 if(v.original?.status===b.status)out.status=v.status;
 return out
}
function update(id,v){
 data[id]={title:v.title.trim(),body:v.body,note:v.note||'',status:v.status,original:{...base.get(id)}};
 save()
}
function openCard(id,status='wish'){
 editing=id;
 const c=id?card(id):{title:'',body:'',note:'',status};
 $('editor').textContent=base.has(id)?(id.match(/^\d/)?'Этап '+id:c.kind==='task'?'Задача проекта':'Идея проекта'):id?'Моя карточка':'Новая карточка';
 $('name').value=c.title;$('body').value=c.body;$('note').value=c.note||'';$('status').value=c.status;
 $('remove').hidden=!data[id];$('remove').textContent=base.has(id)?'Сбросить правки':'Удалить';
 $('modal').showModal();$('modal').scrollTop=0
}
function el(tag,cls='',txt=''){const e=document.createElement(tag);e.className=cls;e.textContent=txt;return e}
function showBalance(){
 const {campaign,labels,levels,fmt}=window.BALANCE;
 const colors={green:'#68e0b0',yellow:'#ffd56e',red:'#ff8293',gray:'#abb4cd'};
 $('count').textContent=fmt(campaign.total)+' из 100 · цель '+fmt(campaign.aim);
 $('sample').textContent='Сравнение по '+campaign.size+' из '+levels.length+' уровней с обеими оценками';
 for(const [key,count] of Object.entries(campaign.counts)){
  const a=el('a',key,labels[key]+' · '+count);
  a.href='difficulty.html?status='+key+'#reviews';
  a.style.setProperty('--badge',colors[key]);
  $('balance-links').append(a);
  if(!count)continue;
  const segment=el('a',key);
  segment.href=a.href;segment.title=a.textContent;
  segment.setAttribute('aria-label',segment.title);
  segment.style.flex=count+' 1 0%';segment.style.background=colors[key];
  $('track').append(segment);
 }
}
showBalance();
// Состояние мобильной колонки не меняет ни данные, ни порядок колонок на компьютере.
const tabOrder=['work','plan','wish','talk','done'];
let selected='';
const compact=()=>$('statuses').offsetWidth>0;
function selectGroup(status, reveal=false) {
 selected=status;
 for(const button of $('statuses').children)button.setAttribute('aria-pressed',String(button.dataset.group===selected));
 for(const section of $('grid').children)section.classList.toggle('current',section.dataset.status===selected);
 if(reveal&&compact()&&$('grid').getBoundingClientRect().top<$('statuses').offsetHeight)
   $('grid').scrollIntoView({block:'start'});
}
for(const status of tabOrder){
 const [,title,,tint]=groups.find(group=>group[0]===status);
 const button=el('button','',title);
 button.type='button';button.dataset.group=status;
 button.setAttribute('aria-controls','column-'+status);
 button.style.setProperty('--t',tint);
 button.append(el('b','',0));
 button.onclick=()=>selectGroup(status,true);
 $('statuses').append(button);
}
let swipe;
$('grid').addEventListener('touchstart',event=>{
 swipe=event.touches.length===1&&compact()?event.touches[0]:null;
},{passive:true});
$('grid').addEventListener('touchcancel',()=>{swipe=null});
$('grid').addEventListener('touchend',event=>{
 const from=swipe;swipe=null;
 if(!from||event.touches.length)return;
 const to=event.changedTouches[0], dx=to.clientX-from.clientX, dy=to.clientY-from.clientY;
 if(Math.abs(dx)<64||Math.abs(dx)<Math.abs(dy)*2)return;
 const status=tabOrder[tabOrder.indexOf(selected)+(dx<0?1:-1)];
 if(status)selectGroup(status,true);
},{passive:true});
function render(){
 const all=[...Object.keys(data).filter(x=>!base.has(x)&&!retired.has(x)).reverse(),...base.keys()].map(card);
 const q=$('search').value.toLowerCase().trim(),f=$('filter').value;
 const shown=all.filter(c=>(!f||(f==='plan'?isStage(c):!base.has(c.id)))&&[c.id,c.title,c.body,c.note||''].join(' ').toLowerCase().includes(q));
 const batches=all.filter(c=>c.levels);
 const done=batches.reduce((n,c)=>n+(c.status==='done'?c.levels:0),0);
 $('stage-count').textContent='По этапам обновлено '+done+' из '+batches.reduce((n,c)=>n+c.levels,0);
 const running=all.filter(c=>c.status==='work');
 const next=all.filter(c=>c.status==='plan'&&isStage(c)).slice(0,2);
 const summary=c=>(/^\d/.test(c.id)?c.id+' · ':'')+c.title;
 $('active').textContent=running.length?'В работе · '+running.map(summary).join(' / '):next.length?'В планах · '+next.map(summary).join(' / '):'Активных этапов нет';
 const grid=$('grid');let offsets=Array.from(grid.querySelectorAll('.list'),x=>x.scrollTop);grid.replaceChildren();
 groups.forEach(([s,title,col,tint,ink],i)=>{
  const items=shown.filter(c=>c.status===s);
  if(s==='done')items.reverse();
  const section=el('section','column');section.id='column-'+s;section.dataset.status=s;section.style.cssText='--c:'+col+';--t:'+tint+';--ink:'+ink;
  const h=el('div','head'),add=el('button','plus','+');add.title='Добавить · '+title;add.setAttribute('aria-label',add.title);add.onclick=()=>openCard(null,s);
  h.append(el('span','dot'),title,el('small','',items.length),add);section.append(h);
  const list=el('div','list');
  if(!items.length)list.append(el('div','empty',q||f?'Нет совпадений':'Нет карточек'));
  for(const c of items){
   const b=el('button','card');b.draggable=true;b.dataset.id=c.id;
   b.append(el('span','',/^\d/.test(c.id)?'Этап '+c.id:c.kind==='task'?'Задача':base.has(c.id)?'Идея':'Моя карточка'),el('strong','',c.title));
   if(c.body)b.append(el('p','',c.body));
   if(c.note)b.append(el('p','','✎ '+c.note));
   b.onclick=()=>openCard(c.id);
   b.ondragstart=e=>{dragID=c.id;e.dataTransfer.setData('text/plain',c.id)};
   b.ondragend=()=>{dragID=null;section.classList.remove('over')};
   list.append(b)
  }
  section.ondragover=e=>{if(dragID){e.preventDefault();section.classList.add('over')}};
  section.ondragleave=e=>{if(!section.contains(e.relatedTarget))section.classList.remove('over')};
  section.ondrop=e=>{e.preventDefault();if(dragID){const id=dragID;dragID=null;update(id,{...card(id),status:s})}};
  section.append(list);grid.append(section);list.scrollTop=offsets[i]||0;
  $('statuses').querySelector('[data-group="'+s+'"] b').textContent=items.length;
 });
 const present=s=>shown.some(c=>c.status===s);
 if(!selected||((q||f)&&!present(selected)))selected=tabOrder.find(present)||selected||'plan';
 selectGroup(selected);
}
for(const [v,t] of groups)$('status').add(new Option(t,v));
$('close').onclick=()=>$('modal').close();
$('create').onclick=()=>openCard(null,compact()?selected:'wish');
$('form').onsubmit=e=>{
 e.preventDefault();if(!$('name').value.trim())return $('name').focus();
 selected=$('status').value;
 update(editing||'my-'+Date.now(),{title:$('name').value,body:$('body').value,note:$('note').value,status:$('status').value});
 $('modal').close();$('search').value='';$('filter').value='';selected=$('status').value;render()
};
$('remove').onclick=()=>{if(confirm($('remove').textContent+'?')){delete data[editing];save();$('modal').close()}};
$('filter').onchange=$('search').oninput=render;
render()

let checking=false;
function refreshStages(){
 if(document.hidden||checking||$('modal').open||dragID)return;
 checking=true;
 const script=document.createElement('script');
 script.src='stages.js?refresh='+Date.now();
 const finish=()=>{checking=false;script.remove()};
 script.onerror=finish;
 script.onload=()=>{
  finish();
  const fresh=window.STAGES;
  if($('modal').open||dragID||!Array.isArray(fresh)||fresh.some(c=>!c.id||!validStatus(c.status)))return;
  if(JSON.stringify(fresh)===JSON.stringify([...base.values()]))return;
  if([...base.keys()].some(id=>!retired.has(id)&&!fresh.some(c=>c.id===id)))return;
  base.clear();
  for(const c of fresh)base.set(c.id,c);
  render()
 };
 document.head.appendChild(script)
}
window.addEventListener('focus',refreshStages);
document.addEventListener('visibilitychange',refreshStages);
