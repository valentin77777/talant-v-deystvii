'use strict';
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e};
const RU={'1 Samuel':'1 Царств','2 Samuel':'2 Царств','Galateni':'Галатам','Filipeni':'Филиппийцам','Evrei':'Евреям','1 Petru':'1 Петра','Iuda':'Иуды'};
const REF={'1 Sam.':'1 Цар.','2 Sam.':'2 Цар.','1 Sam':'1 Цар.','2 Sam':'2 Цар.','Gal.':'Гал.','Filip.':'Флп.','Evr.':'Евр.','1 Pet.':'1 Пет.','Iuda':'Иуд.','Ioan':'Ин.','1 Ioan':'1 Ин.','Luca':'Лк.','Matei':'Мф.','Marcu':'Мк.','Romani':'Рим.','1 Corinteni':'1 Кор.','2 Corinteni':'2 Кор.','Efeseni':'Еф.','Psalmii':'Пс.','Proverbele':'Притч.','Isaia':'Ис.','Exod':'Исх.','Apocalipsa':'Откр.','Iacov':'Иак.','1 Timotei':'1 Тим.','2 Timotei':'2 Тим.','Geneza':'Быт.','Leviticul':'Лев.','Daniel':'Дан.','Mica':'Мих.','Iov':'Иов','Habacuc':'Авв.','Tit':'Тит.','Deuteronomul':'Втор.','Faptele Apostolilor':'Деян.','Ioel':'Иоил.','Maleahi':'Мал.','Osea':'Ос.','Ieremia':'Иер.'};
const ref=r=>r.replace(/^(.*?)\s*(\d+(?::.*)?)$/,(m,b,n)=>(REF[b]||b)+' '+n);
const CATS=['0-1','2-3','4-5','6-7','8-9','10-11','18-35','35+',null];
const THIRD=['Iuda','Iuda','1 Petru','Filipeni','Galateni','Evrei','Evrei','Evrei',null];
const BOOKS=['1 Samuel','2 Samuel','Galateni','Filipeni','Evrei','1 Petru','Iuda'];
const chId=c=>c.b+'|'+c.n;
const st={cat:8,diff:new Set([1,2,3]),ch:new Set(DATA.ch.map(chId)),v:new Set(DATA.v.map((_,i)=>i)),open:false,vopen:true};
const books=()=>st.cat===8?BOOKS:['1 Samuel','2 Samuel',THIRD[st.cat]];
const inCat=()=>DATA.ch.filter(c=>books().includes(c.b));
const verseIdx=()=>DATA.v.map((v,i)=>i).filter(i=>st.cat===8||DATA.v[i].categorii.includes(CATS[st.cat]));
const plural=(n,a,b,c)=>n+' '+(n%10===1&&n%100!==11?a:n%10>=2&&n%10<=4&&(n%100<12||n%100>14)?b:c);
const tick=(box,on)=>{box.style.opacity=on?'1':'.25'};

const catBtns=$$('#b-cat [role=radio]'), [diffAll,...diffBtns]=$$('#b-diff button');
const chap=$('#b-chap'), verse=$('#b-verse');
const chCount=$('h3+span',chap), chToggle=$('button[aria-expanded]',chap), chList=$('[role=group]',chap);
const vCount=$('h3+span',verse), vButtons=$$('button',verse), vList=$('[role=group]',verse);
const [vClear,vToggle]=vButtons, vRows=$$('button',vList);
const pills=$$('button',chList);
const chBox=el('div');chBox.style.width='100%';chList.append(chBox);

catBtns.forEach((b,i)=>b.onclick=()=>{st.cat=i;st.ch=new Set(inCat().map(chId));st.v=new Set(verseIdx());paint()});
diffBtns.forEach((b,i)=>b.onclick=()=>{const d=i+1;st.diff.has(d)?st.diff.delete(d):st.diff.add(d);if(!st.diff.size)st.diff.add(d);paint()});
diffAll.onclick=()=>{st.diff=new Set([1,2,3]);paint()};
pills.forEach((b,i)=>b.onclick=()=>{const l=DATA.ch.filter(c=>c.b===BOOKS[i]).map(chId),all=l.every(k=>st.ch.has(k));l.forEach(k=>all?st.ch.delete(k):st.ch.add(k));paint()});
chToggle.onclick=()=>{st.open=!st.open;paint()};
vRows.forEach((b,i)=>{b.onclick=()=>{st.v.has(i)?st.v.delete(i):st.v.add(i);paint()};b.children[1].textContent=DATA.v[i].referinta;b.children[2].textContent=b.title=DATA.v[i].text});
vClear.onclick=()=>{const l=verseIdx(),any=l.some(i=>st.v.has(i));l.forEach(i=>any?st.v.delete(i):st.v.add(i));paint()};
vToggle.onclick=()=>{st.vopen=!st.vopen;paint()};

function paint(){
  catBtns.forEach((b,i)=>{const on=i===st.cat;b.setAttribute('aria-checked',on);b.classList.toggle('text-estompat',!on);b.tabIndex=0});
  const bs=books(), names=bs.map(b=>RU[b]).join(', ');
  const p=$('#b-cat p');p.textContent='';
  p.append(el('strong','text-cerneala',st.cat===8?'Все категории':'Категория '+CATS[st.cat].replace('-','–')),' · '+names);
  diffBtns.forEach((b,i)=>{b.setAttribute('aria-pressed',st.diff.has(i+1));tick(b.querySelector('.ml-auto'),st.diff.has(i+1))});
  diffAll.setAttribute('aria-pressed',st.diff.size===3);
  const all=inCat(), sel=all.filter(c=>st.ch.has(chId(c)));
  chCount.textContent=sel.length+' из '+all.length;
  pills.forEach((b,i)=>{const l=DATA.ch.filter(c=>c.b===BOOKS[i]),n=l.filter(c=>st.ch.has(chId(c))).length;
    b.style.display=bs.includes(BOOKS[i])?'':'none';b.setAttribute('aria-pressed',n>0);
    const svg=b.querySelector('svg');b.textContent='';if(svg)b.append(svg);b.append(RU[BOOKS[i]],el('span','text-xs text-estompat',n+'/'+l.length))});
  chToggle.firstChild.textContent=st.open?'свернуть главы':'показать все главы';
  chBox.textContent='';
  if(st.open)bs.forEach(bk=>{const g=el('div','ru-chapters');g.append(el('b','',RU[bk]));
    DATA.ch.filter(c=>c.b===bk).forEach(c=>{const b=el('button','optiune optiune-moale',c.n);b.type='button';b.setAttribute('aria-pressed',st.ch.has(chId(c)));
      b.onclick=()=>{const k=chId(c);st.ch.has(k)?st.ch.delete(k):st.ch.add(k);paint()};g.append(b)});chBox.append(g)});
  const vi=verseIdx(), vs=vi.filter(i=>st.v.has(i));
  vCount.textContent=vs.length+' из '+vi.length;
  vClear.textContent=vs.length?'снять отметки':'отметить все';
  vToggle.firstChild.textContent=st.vopen?'свернуть стихи':'показать стихи';
  vList.style.display=st.vopen?'':'none';
  vRows.forEach((b,i)=>{b.style.display=vi.includes(i)?'':'none';b.setAttribute('aria-pressed',st.v.has(i));tick(b.children[0],st.v.has(i))});
  const title=plural(sel.length,'глава','главы','глав')+': '+bs.filter(b=>sel.some(c=>c.b===b)).map(b=>RU[b]).join(', ');
  const s=$('#side .foaia-ta p[aria-live]');s.textContent=title;
  const lvl=st.diff.size===3?'Как на конкурсе':[...st.diff].sort().map(d=>['Лёгкий','Средний','Трудный'][d-1]).join(', ');
  const max=vs.length?100:85;
  s.nextElementSibling.textContent=(vs.length?'31 задание':'28 заданий')+' · '+lvl;
  $('#side .titlu-mare.text-3xl').textContent=max;
  const bar=$$('#bar p');bar[0].textContent=title;bar[1].textContent=plural(vs.length,'стих','стиха','стихов')+' · '+max+' баллов';
}

const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
function build(){
  const items=DATA.ch.filter(c=>books().includes(c.b)&&st.ch.has(chId(c))).flatMap(c=>c.i).filter(i=>st.diff.has(i.dificultate));
  const of=t=>shuffle(items.filter(i=>i.tip===t));
  const pairs=[],L=new Set(),R=new Set();
  const pool=of('asociere'), fams=shuffle([...new Set(pool.map(p=>p.familie))]);
  for(const f of [...fams,null])for(const p of pool){if(pairs.length===5)break;if((f===null||p.familie===f)&&!L.has(p.stanga)&&!R.has(p.dreapta)){pairs.push(p);L.add(p.stanga);R.add(p.dreapta)}}
  return {af:of('af').slice(0,10),g1:of('grila1').slice(0,10),pairs,gn:of('grilaN').slice(0,3),ord:shuffle(verseIdx().filter(i=>st.v.has(i))).slice(0,3).map(i=>DATA.v[i])};
}
let uid=0;
function start(print){
  const t=build(), box=$('#test');box.textContent='';box.hidden=false;
  if(!t.af.length&&!t.g1.length){box.append(el('p','card ru-q','Выберите хотя бы одну главу.'));box.scrollIntoView();return}
  const checks=[];
  const head=(n,x)=>box.append(el('h2','titlu-mare text-xl mt-6',n+'. '+x));
  const card=(text,r)=>{const c=el('div','card ru-q');if(text)c.append(el('p','font-bold',text));const res=el('p','ru-res');box.append(c);
    return {c,res,done(pts,max,key,why){res.className='ru-res '+(pts===max?'ru-ok':'ru-bad');res.textContent=(pts===max?'Верно':'Ответ: '+key)+' · '+pts+'/'+max+(r?' · '+ref(r):'')+(why?' — '+why:'');c.append(res)}}};
  const choice=(c,opts,type)=>{const name='q'+(++uid);return opts.map(o=>{const l=el('label'),i=el('input');i.type=type;i.name=name;l.append(i,el('span','',o));c.append(l);return i})};
  head('I','Верно или неверно');
  t.af.forEach((q,n)=>{const k=card((n+1)+'. '+q.text,q.referinta),r=choice(k.c,['Верно','Неверно'],'radio'),good=q.raspuns?0:1;
    checks.push([2,()=>{const p=r[good].checked?2:0;k.done(p,2,good?'Неверно':'Верно',q.explicatie);return p}])});
  head('II','Тест с одним ответом');
  t.g1.forEach((q,n)=>{const k=card((n+1)+'. '+q.text,q.referinta),o=shuffle(q.variante.map((_,i)=>i)),r=choice(k.c,o.map(i=>q.variante[i]),'radio');
    checks.push([4,()=>{const p=r[o.indexOf(q.corect)].checked?4:0;k.done(p,4,q.variante[q.corect]);return p}])});
  head('III','Составьте пары');
  const right=shuffle(t.pairs.map(p=>p.dreapta)), k3=card('');
  t.pairs.forEach((q,n)=>{const row=el('div','ru-pair'),sel=el('select','camp');sel.append(new Option('— выберите —',''));right.forEach((x,i)=>sel.append(new Option(String.fromCharCode(65+i)+') '+x,x)));
    row.append(el('span','font-bold',(n+1)+'. '+q.stanga),sel);k3.c.append(row);const res=el('p','ru-res');k3.c.append(res);
    checks.push([2,()=>{const p=sel.value===q.dreapta?2:0;res.className='ru-res '+(p?'ru-ok':'ru-bad');res.textContent=(p?'Верно':'Ответ: '+q.dreapta)+' · '+p+'/2 · '+ref(q.referinta);return p}])});
  if(print){const u=el('p','','Варианты: '+right.map((x,i)=>String.fromCharCode(65+i)+') '+x).join('; '));k3.c.append(u)}
  head('IV','Тест с несколькими ответами');
  box.append(el('p','text-sm text-estompat mt-2','Верными могут быть один, два или три варианта, а может не быть ни одного. Если верных нет, ничего не отмечайте.'));
  t.gn.forEach((q,n)=>{const k=card((n+1)+'. '+q.text,q.referinta),o=shuffle(q.variante.map((_,i)=>i)),r=choice(k.c,o.map(i=>q.variante[i]),'checkbox');
    checks.push([5,()=>{const p=o.every((i,j)=>r[j].checked===q.corecte.includes(i))?5:0;k.done(p,5,q.corecte.map(i=>q.variante[i]).join('; ')||'ни один вариант не верен');return p}])});
  if(t.ord.length)head('V','Расставьте части стиха по порядку');
  t.ord.forEach((q,n)=>{const k=card((n+1)+'. '+ref(q.referinta),''),words=q.parti,line=el('div','ru-words ru-line'),pool=el('div','ru-words');
    shuffle(words).forEach(w=>{const b=el('button','optiune optiune-moale',w);b.type='button';b.onclick=()=>(b.parentNode===pool?line:pool).append(b);pool.append(b)});
    k.c.append(line,pool);checks.push([5,()=>{const p=[...line.children].map(b=>b.textContent).join(' ')===words.join(' ')?5:0;k.done(p,5,q.text);return p}])});
  const acts=el('div','ru-actions flex flex-wrap gap-3 mt-6'),go=el('button','buton-principal px-5 py-3','Проверить'),pr=el('button','buton-secundar px-5 py-3','Напечатать бланк'),key=el('button','buton-secundar px-5 py-3','Напечатать с ответами'),total=el('p','titlu-mare text-2xl mt-4');
  let checked=false;
  const check=()=>{if(checked)return;checked=true;let got=0,max=0;checks.forEach(([m,f])=>{max+=m;got+=f()});total.textContent='Результат: '+got+' из '+max;go.disabled=true;pr.disabled=true};
  go.onclick=()=>{check();total.scrollIntoView({block:'center'})};pr.onclick=()=>print2();key.onclick=()=>{check();window.print()};
  const print2=()=>window.print();
  acts.append(go,pr,key);box.append(acts,total);
  box.scrollIntoView();if(print)window.print();
}
[...$$('#side button'),...$$('#bar button')].forEach(b=>{const p=/Напечатать/.test(b.textContent+b.getAttribute('aria-label'));b.onclick=()=>start(p)});
const root=document.documentElement;
if(matchMedia('(prefers-color-scheme: dark)').matches)root.dataset.tema='noapte';
$('.buton-tema').onclick=()=>{root.dataset.tema==='noapte'?delete root.dataset.tema:root.dataset.tema='noapte'};
paint();
