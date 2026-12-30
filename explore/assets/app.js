'use strict';
const $=id=>document.getElementById(id);
function el(tag,...kids){const e=document.createElement(tag);e.append(...kids.filter(k=>k));return e}
function cls(e,c){e.className=c;return e}
function link(url,text){const a=el('a',text);a.href=url;if(/^https:/.test(url)){a.rel='noopener noreferrer';a.target='_blank';a.append(' (opens new tab)')}return a}
const ul=items=>el('ul',...items.map(i=>el('li',...[].concat(i))));
function art(name,c){const i=el('img');i.src=document.body.dataset.art?window.ART[name]:document.body.dataset.assets+'art/'+name+'.svg';i.alt='';return cls(i,c||'doodle')}
const store={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
function easy(on){document.documentElement.classList.toggle('easy',on);$('easy').setAttribute('aria-pressed',on);store.set('easyfont',on?'1':'')}
$('easy').addEventListener('click',()=>easy(!document.documentElement.classList.contains('easy')));easy(!!store.get('easyfont'));
$('skip').addEventListener('click',e=>{e.preventDefault();$('main').focus()});
let T=[],DATA;
const G={'3':['butterfly','g3','Grade 3'],'4':['geode','g4','Grade 4'],'5':['planet','g5','Grade 5']};
const filters={quarter:'',standard:'',chapter:'',q:''};
function card(t){return cls(el('li',cls(el('p',`Grade ${t.grade} · ${t.quarter} · Week ${t.week}`),'meta'),el('h3',link('#/topic/'+t.id,t.title)),cls(el('p',t.chapter?t.chapter[0]:'Lab routines and review'),'meta')),'card '+G[t.grade][1])}
function home(){
 const hero=cls(el('div',art('microscope'),el('div',cls(el('h1','Let’s explore science!'),'title'),el('p','Grades 3–5 · Observe, record, explain.')),art('flask')),'hero');
 const grades=cls(el('div',...Object.entries(G).map(([g,[pic,c,name]])=>{const a=cls(el('a',el('span',name),art(pic),cls(el('span',`Explore ${name} →`),'go')),'grade '+c);a.href='#/grade/'+g;return a})),'grades');
 const fair=cls(el('a',art('fair'),el('span',cls(el('strong','Science Fair'),'h2'),el('span','Project ideas, steps and sign-up'))),'fair');fair.href='/#/science-fair';
 return [hero,grades,fair]}
function options(label,key,values,all){const s=el('select',new Option(all,''),...values.map(v=>new Option(v,v)));s.value=filters[key];s.addEventListener('change',()=>{filters[key]=s.value;update()});return el('label',label,s)}
let grade='',update=()=>{};
function listing(g){
 grade=g;const mine=T.filter(t=>!g||t.grade===g);
 const uniq=a=>[...new Set(a)].sort();
 const sq=el('input');sq.type='search';sq.value=filters.q;sq.addEventListener('input',()=>{filters.q=sq.value;update()});
 const form=el('form',options('Quarter','quarter',['Q1','Q2','Q3','Q4'],'All quarters'),options('Standard','standard',uniq(mine.flatMap(t=>t.standards.map(s=>s[0]))),'All standards'),
  options('Chapter','chapter',uniq(mine.filter(t=>t.chapter).map(t=>t.chapter[0])),'All chapters'),el('label','Search topics and words',sq));
 form.setAttribute('role','search');form.addEventListener('submit',e=>e.preventDefault());
 const count=el('p');count.setAttribute('role','status');const list=cls(el('ul'),'cards');
 update=()=>{const w=filters.q.trim().toLowerCase();
  const hits=mine.filter(t=>(!filters.quarter||t.quarter===filters.quarter)&&(!filters.standard||t.standards.some(s=>s[0]===filters.standard))&&(!filters.chapter||(t.chapter&&t.chapter[0]===filters.chapter))&&(!w||t._s.includes(w)));
  const idle=!g&&!w&&!filters.quarter&&!filters.standard&&!filters.chapter;
  list.replaceChildren(...(idle?[]:hits.map(card)));count.textContent=idle?'Search or choose a filter to see topics.':hits.length?`${hits.length} topic${hits.length>1?'s':''}`:'No topics match. Try clearing a filter.'};
 update();return [el('h2',g?'Topics':'Find any topic'),form,count,list]}
const sec=(title,...kids)=>el('section',el('h2',title),...kids);
const none=m=>cls(el('p',m),'meta');
const item=r=>el('span',r.url?link(r.url,r.title):r.title,r.note?cls(el('span',` (${r.note})`),'meta'):null);
const words=v=>ul(v.map(([a,b])=>[el('strong',a),': '+(b||'definition not available yet')]));
function topic(t){
 const back=cls(link('#/grade/'+t.grade,`← Grade ${t.grade} topics`),'noprint');
 const print=cls(el('button','Print this topic'),'noprint');print.type='button';print.onclick=()=>window.print();
 const head=cls(el('div',el('div',back,cls(el('p',`Grade ${t.grade} · ${t.quarter} · Week ${t.week}`),'meta'),cls(el('h1',t.title),'title'),print),art(G[t.grade][0])),'tophead '+G[t.grade][1]);
 const goals=cls(el('div',sec('What am I learning?',el('p',t.q[0])),sec('Why am I learning it?',el('p',t.q[1])),sec('How do I know I’ve learned it?',el('p',t.q[2]))),'three');
 const out=[head,goals,sec('Vocabulary',t.vocab.length?words(t.vocab):none('No word list for this topic.'),t.more.length?el('details',el('summary',`More words (${t.more.length})`),words(t.more)):null),
  sec('Chapter',el('p',t.chapter?`ScienceSaurus, ${t.chapter[2]} book, pages ${t.chapter[1]}: ${t.chapter[0]}`:'No chapter for this topic.'))];
 if(DATA.teacher)out.push(...t.resources.map(g=>sec(g.name,g.access?cls(el('p',g.access),'tag'):null,
   ...g.slots.map(s=>el('div',el('h3',s.label,s.teacherOnly?cls(el('span','Teacher only'),'tag'):null),s.items.length?ul(s.items.map(item)):none('Not added yet'))))));
 else out.push(...t.resources.map(g=>sec(g.name,g.items.length?ul(g.items.map(item)):none('Nothing added yet.'))));
 if(t.standards.length)out.push(sec('Standards',ul(t.standards.map(s=>s.join(': ')))));
 if(t.try)out.push(sec('Try it now',el('p',t.try+' (ask an adult first)')));
 if(t.careers.length)out.push(sec('Careers to explore',...t.careers.map(c=>el('details',el('summary',c.name),el('p',c.job),el('p','Skills: '+c.skills),el('p','Education: '+c.edu),
  c.wage?el('p',`Maryland average yearly pay: $${Number(c.wage).toLocaleString('en-US')} (${c.period} estimate). ${c.note}`):null,el('p','Try: '+c.try),c.url?el('p',link(c.url,'Career activity'),c.review?cls(el('span',` (${c.review})`),'meta'):null):null))));
 if(t.teacher)out.push(sec('Teacher planning',...Object.entries(t.teacher).filter(e=>e[1]).map(([k,v])=>el('p',el('strong',k+': '),v))));
 const q=t.quarter.slice(1);
 out.push(el('p',link(`/#/g/${t.grade}/q/${q}`,`More from the Science Lab: Grade ${t.grade}, Quarter ${q}`)));
 return out}
function files(){return DATA.files&&DATA.files.length?[sec('Protected files',ul(DATA.files.map(f=>link('/teacher/files/'+f.name,f.title))))]:[]}
function route(first){
 const p=location.hash.slice(2).split('/');let out;
 if(p[0]==='topic'){const t=T.find(x=>x.id===p[1]);out=t?topic(t):[el('h1','Topic not found'),link('#/','Home')]}
 else if(p[0]==='grade'&&G[p[1]]){out=[cls(el('div',el('h1',G[p[1]][2]),art(G[p[1]][0])),'tophead '+G[p[1]][1]),...listing(p[1])];out[0].querySelector('h1').className='title'}
 else out=[...home(),...(DATA.teacher?files():[]),...listing('')];
 $('main').replaceChildren(...out);
 const h=$('main').querySelector('h1');document.title=(h?h.textContent+' · ':'')+'swinea.io science';
 if(first!==true){filters.standard=filters.chapter='';scrollTo(0,0);$('main').focus({preventScroll:true})}}
function start(d){DATA=d;T=d.topics;T.forEach(t=>t._s=[t.title,t.chapter&&t.chapter[0],...t.q,...t.standards.flat(),...t.vocab.flat(),...t.more.flat()].join(' ').toLowerCase());addEventListener('hashchange',route);route(true)}
if(window.DATA)start(window.DATA);else fetch(document.body.dataset.src,{credentials:'same-origin'}).then(r=>{if(r.status===401){location.href='/teacher/';throw 0}if(!r.ok)throw 0;return r.json()}).then(start).catch(()=>{$('main').replaceChildren(el('p','The topics could not load. Please refresh.'))});
