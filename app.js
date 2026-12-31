const $=document.getElementById('app'),KEY='sova-v1';
let db={sets:{},done:{}};
try{db=JSON.parse(localStorage.getItem(KEY))||db}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(db))}catch(e){alert('Не удалось сохранить: память браузера заполнена или недоступна.')}};
function h(tag,text,cls,click,parent=$){const e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;if(click)e.onclick=click;parent.append(e);return e}
const key=t=>String(t.id||t.type+':'+(t.question||t.front));
const str=v=>typeof v==='string'&&v.trim()!=='';
const mix=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const cyr=Object.fromEntries([...'абвгдђежзијклљмнњопрстћуфхцчџш'].map((c,i)=>[c,'a b v g d đ e ž z i j k l lj m n nj o p r s t ć u f h c č dž š'.split(' ')[i]]));
const norm=s=>[...s.toLowerCase()].map(c=>cyr[c]||c).join('').replace(/[.,!?;:«»"„“]/g,'').replace(/\s+/g,' ').trim();
const qtext=t=>t.type==='card'?t.front:t.question;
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
    try{
      const d=JSON.parse(await f.text());
      if(d&&d.sets&&d.done){Object.values(d.sets).forEach(check);Object.assign(db.sets,d.sets);for(const k in d.done)db.done[k]={...db.done[k],...d.done[k]};report.push('✓ копия восстановлена: '+f.name)}
      else{check(d);db.sets[d.id]=d;report.push('✓ '+f.name)}
    }catch(e){report.push('✗ '+f.name+': '+(e.message?'ошибка в JSON ('+e.message+')':e))}
  }
  save();home();alert(report.join('\n'));
}
function backup(){
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(db)],{type:'application/json'}));
  a.download='serbskaya-sova-kopiya.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
}
function prog(parent,pct){const p=h('div',null,'prog',null,parent);h('i',null,'',null,p).style.width=pct+'%'}
let tab='ALL';
const lvl=s=>String(s.level||'').toUpperCase().replace(/\s/g,'').replace('А','A').replace(/[БВ]/,'B');
function home(){
  $.textContent='';
  const top=h('div');
  const ico=(p,n,hg)=>{const im=h('img',null,'',null,p);im.src='ico-'+n+'-v1.png';im.alt='';im.style.cssText='height:'+hg+'px;width:auto';return im};
  const row='display:inline-flex;align-items:center;gap:10px';
  const label=h('label',null,'file main',null,top);label.style.cssText=row;ico(label,'upload',52);h('span','Загрузить задания (.json)','',null,label);
  const inp=document.createElement('input');inp.type='file';inp.accept='.json,application/json';inp.multiple=true;inp.hidden=true;
  inp.onchange=()=>load(inp.files);label.append(inp);
  const sv=h('button',null,'',backup,top);sv.style.cssText=row;ico(sv,'save',52);h('span','Сохранить копию','',null,sv);
  const all=Object.values(db.sets);
  if(!all.length)h('p','Заданий пока нет. Загрузите файл с заданиями или резервную копию.');
  const tabs=h('div',null,'tabs');
  tabs.style.cssText='display:flex;gap:8px;margin:8px 0';
  [['ALL','Все'],['A2','A2'],['B1','B1']].forEach(([v,name])=>{
    const c=v==='ALL'?all.length:all.filter(s=>lvl(s)===v).length;
    const b=h('button',null,tab===v?'main':'',()=>{tab=v;home()},tabs);
    {const im=h('img',null,'',null,b);im.src=v==='ALL'?'ico-all-v1.png':'lvl-'+v.toLowerCase()+'-v2.png';im.alt=name;im.style.cssText='height:84px;width:auto;margin-bottom:2px'}
    b.style.cssText='display:flex;flex-direction:column;align-items:center;justify-content:center;margin:0;min-width:84px';
    b.append(v==='ALL'?name+' ('+c+')':'('+c+')');b.setAttribute('aria-label',name+' ('+c+')');
  });
  const sets=tab==='ALL'?all:all.filter(s=>lvl(s)===tab);
  if(all.length&&!sets.length)h('p','В этом разделе пока нет наборов.');
  if(sets.length>1){
    const tot=sets.reduce((a,s)=>a+s.tasks.length,0),dn=sets.reduce((a,s)=>a+s.tasks.filter(t=>(db.done[s.id]||{})[key(t)]).length,0);
    h('small','Всего выполнено '+dn+' из '+tot);prog($,dn*100/tot);
  }
  sets.forEach(s=>{
    const done=db.done[s.id]||{},n=s.tasks.filter(t=>done[key(t)]).length,left=s.tasks.filter(t=>!done[key(t)]);
    const sec=h('section'),title=h('h2',s.title,'',null,sec);
    if(s.level)h('span',s.level,'badge',null,title);
    h('small','выполнено '+n+' из '+s.tasks.length,'',null,sec);prog(sec,n*100/s.tasks.length);
    if(left.length&&n)h('button','Продолжить ('+left.length+')','main',()=>run(s,mix(left)),sec);
    h('button',n?'Пройти всё заново':'Начать',n?'':'main',()=>run(s,mix(s.tasks)),sec);
    const dt=h('details',null,'',null,sec);h('summary','⋯','',null,dt);
    h('button','Удалить набор','',()=>{if(confirm('Удалить набор «'+s.title+'» и прогресс по нему?')){delete db.sets[s.id];delete db.done[s.id];save();home()}},dt);
  });
}
function run(set,queue,i=0,score=0,wrong=[]){
  $.textContent='';
  h('button','← К наборам','',home);
  if(i>=queue.length){
    h('h2','Пройдено: '+score+' из '+queue.length);prog($,score*100/queue.length);
    if(wrong.length){
      h('p','Ошибки:');
      wrong.forEach(w=>{const d=h('div',null,'err');h('b',qtext(w.t),'',null,d);h('div','Ваш ответ: '+w.given,'no',null,d);h('div','Правильно: '+[].concat(w.t.answer??w.t.back)[0],'ok',null,d);if(w.t.explain)h('small',w.t.explain,'',null,d)});
      h('button','Повторить ошибки ('+wrong.length+')','main',()=>run(set,mix(wrong.map(w=>w.t))));
    }else h('p','Без ошибок. Отлично!','ok');
    return;
  }
  const t=queue[i];
  prog($,i*100/queue.length);
  h('small',(i+1)+' из '+queue.length);
  if(str(t.image)){const im=h('img',null,'pic');im.alt='Рисунок к заданию';const v=t.image.trim();im.src=v.startsWith('<svg')?'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(v):v}
  h('p',qtext(t),'q');
  const box=h('div',null,'t');let bar=null,answered=false;
  function finish(good,given){
    if(answered)return;answered=true;
    (db.done[set.id]??={})[key(t)]=good;save();
    if(!good)wrong.push({t,given:given||'—'});
    box.querySelectorAll('button,input').forEach(e=>e.disabled=true);if(bar)bar.remove();
    h('p',good?'✓ Верно!':'✗ Неверно. Правильно: '+[].concat(t.answer??t.back)[0],good?'ok':'no');
    if(t.explain)h('p',t.explain);
    h('button','Дальше','main',()=>run(set,queue,i+1,score+good,wrong)).focus();
  }
  if(t.type==='choice')mix(t.options).forEach(o=>h('button',o,'wide',()=>finish(o===t.answer,o),box));
  if(t.type==='card')h('button','Показать ответ','main',e=>{e.target.remove();h('p',t.back,'q',null,box);h('button','Знаю','',()=>finish(true),box);h('button','Ещё учу','',()=>finish(false,'не знал(а)'),box)},box);
  if(t.type==='input'){
    const f=h('input',null,'',null,box);f.type='text';f.autocomplete='off';f.autocapitalize='off';f.spellcheck=false;f.setAttribute('aria-label','Ваш ответ');
    bar=h('div',null,'bar');
    const go=()=>{if(f.value.trim())finish([].concat(t.answer).some(a=>norm(a)===norm(f.value)),f.value.trim())};
    f.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();go()}};
    [...'čćšžđ'].forEach(c=>{const b=h('button',c,'',()=>{f.setRangeText(c,f.selectionStart,f.selectionEnd,'end')},bar);b.onpointerdown=e=>e.preventDefault()});
    const ok=h('button','Проверить','main',go,bar);ok.onpointerdown=e=>e.preventDefault();
    f.focus();
  }
  if(t.type==='order'){
    const picked=[],words=mix([].concat(t.answer)[0].split(' ').map((w,k)=>({w,k})));
    const line=h('div',null,'line',null,box),pool=h('div',null,'',null,box);
    const draw=()=>{line.textContent='';pool.textContent='';
      picked.forEach(x=>h('button',x.w,'main',()=>{picked.splice(picked.indexOf(x),1);draw()},line));
      words.filter(x=>!picked.includes(x)).forEach(x=>h('button',x.w,'',()=>{picked.push(x);draw()},pool))};
    draw();
    bar=h('div',null,'bar');
    h('button','Проверить','main',()=>{if(picked.length){const g=picked.map(x=>x.w).join(' ');finish([].concat(t.answer).some(a=>norm(a)===norm(g)),g)}},bar);
  }
}
home();
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js');
