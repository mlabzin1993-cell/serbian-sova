const $=document.getElementById('app'),KEY='sova-v1';
let db={sets:{},done:{}};
try{db=JSON.parse(localStorage.getItem(KEY))||db}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(db))}catch(e){alert('Не удалось сохранить: память браузера заполнена или недоступна.')}};
function el(tag,text,cls,click){const e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;if(click)e.onclick=click;$.append(e);return e}
const key=t=>String(t.id||t.type+':'+(t.question||t.front));
const str=v=>typeof v==='string'&&v.trim()!=='';
const mix=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const cyr=Object.fromEntries([...'абвгдђежзијклљмнњопрстћуфхцчџш'].map((c,i)=>[c,'a b v g d đ e ž z i j k l lj m n nj o p r s t ć u f h c č dž š'.split(' ')[i]]));
const norm=s=>[...s.toLowerCase()].map(c=>cyr[c]||c).join('').replace(/[.,!?;:«»"„“]/g,'').replace(/\s+/g,' ').trim();

function check(s){
  if(!s||!str(s.id)||!str(s.title)||!Array.isArray(s.tasks)||!s.tasks.length)throw'нужны поля id, title и непустой список tasks';
  s.tasks.forEach((t,i)=>{
    const n='задание '+(i+1)+': ';
    if(!t)throw n+'пустое';
    const a=[].concat(t.answer);
    if(t.type==='card'){if(!str(t.front)||!str(t.back))throw n+'нужны front и back';return}
    if(!['choice','input','order'].includes(t.type))throw n+'неизвестный type';
    if(!str(t.question)||!a.every(str))throw n+'нужны question и answer';
    if(t.type==='choice'&&!(Array.isArray(t.options)&&t.options.every(str)&&t.options.includes(t.answer)))throw n+'answer должен быть одним из options';
  });
}
async function load(files){
  const report=[];
  for(const f of files){
    try{const data=JSON.parse(await f.text());check(data);db.sets[data.id]=data;report.push('✓ '+f.name)}
    catch(e){report.push('✗ '+f.name+': '+(e.message?'ошибка в JSON ('+e.message+')':e))}
  }
  save();home();alert(report.join('\n'));
}
function home(){
  $.textContent='';
  const label=el('label','Загрузить задания (.json)','file main');
  const inp=document.createElement('input');inp.type='file';inp.accept='.json,application/json';inp.multiple=true;inp.hidden=true;
  inp.onchange=()=>load(inp.files);label.append(inp);
  const sets=Object.values(db.sets);
  if(!sets.length)el('p','Заданий пока нет. Загрузите файл, например primer.json из архива.');
  sets.forEach(s=>{
    const done=db.done[s.id]||{},n=s.tasks.filter(t=>done[key(t)]).length,left=s.tasks.filter(t=>!done[key(t)]);
    el('section');el('h2',s.title);el('small',(s.level?s.level+', ':'')+'выучено '+n+' из '+s.tasks.length);el('div');
    if(left.length&&n)el('button','Продолжить ('+left.length+')','main',()=>run(s,mix(left)));
    el('button',n?'Пройти всё заново':'Начать',n?'':'main',()=>run(s,mix(s.tasks)));
    el('button','Удалить','',()=>{if(confirm('Удалить набор «'+s.title+'» и прогресс по нему?')){delete db.sets[s.id];delete db.done[s.id];save();home()}});
  });
}
function run(set,queue,i=0,score=0){
  $.textContent='';
  el('button','К наборам','',home);
  if(i>=queue.length){el('p','Готово! Верно: '+score+' из '+queue.length,'q');return}
  const t=queue[i];
  el('small',' '+(i+1)+' из '+queue.length);
  el('p',t.type==='card'?t.front:t.question,'q');
  const box=el('div');
  const add=(tag,text,cls,click)=>{const e=el(tag,text,cls,click);box.append(e);return e};
  let answered=false;
  function finish(good){
    if(answered)return;answered=true;
    (db.done[set.id]??={})[key(t)]=good;save();
    box.querySelectorAll('button,input').forEach(e=>e.disabled=true);
    el('p',good?'Тачно! Верно.':'Нетачно. Правильно: '+[].concat(t.answer??t.back)[0],good?'ok':'no');
    if(t.explain)el('p',t.explain);
    el('button','Дальше','main',()=>run(set,queue,i+1,score+good)).focus();
  }
  if(t.type==='choice')mix(t.options).forEach(o=>add('button',o,'wide',()=>finish(o===t.answer)));
  if(t.type==='card')add('button','Показать ответ','main',e=>{e.target.remove();add('p',t.back,'q');add('button','Знаю','',()=>finish(true));add('button','Ещё учу','',()=>finish(false))});
  if(t.type==='input'||t.type==='order'){
    const f=add('input');f.type='text';f.autocomplete='off';f.autocapitalize='off';f.spellcheck=false;f.setAttribute('aria-label','Ваш ответ');
    const go=()=>{if(f.value.trim())finish([].concat(t.answer).some(a=>norm(a)===norm(f.value)))};
    f.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();go()}};
    if(t.type==='order'){
      f.readOnly=true;
      mix([].concat(t.answer)[0].split(' ')).forEach(w=>add('button',w,'',e=>{f.value=(f.value+' '+w).trim();e.target.disabled=true}));
      add('div');add('button','Стереть','',()=>run(set,queue,i,score));
    }else [...'čćšžđ'].forEach(c=>add('button',c,'',()=>{f.setRangeText(c,f.selectionStart,f.selectionEnd,'end');f.focus()}));
    add('button','Проверить','main',go);
  }
}
home();
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js');
