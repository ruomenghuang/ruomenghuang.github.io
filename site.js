const data=JSON.parse(document.querySelector('#data').textContent)
const pubs=data.papers
function addEl(parent,tag,cls,txt){
 const e=document.createElement(tag)
 if(cls)e.className=cls
 if(txt)e.textContent=txt
 parent.append(e)
 return e
}
for(const m of data.members){
 const row=addEl(document.querySelector('.roster'),'article','member')
 row.id='person-'+m.id
 row.tabIndex=-1
 function portrait(el){
   const img=addEl(el,'img','portrait')
   img.src=m.image;img.alt='';img.width=img.height=160;img.loading='lazy'
 }
 portrait(row)
 const info=addEl(row,'div')
 addEl(info,'h3','',m.name)
 addEl(info,'div','member-role',m.role||'PhD Student')
 for(const t of m.topics){
   const by=document.querySelector('#'+t+' .byline')
   if(!by)continue
   const person=addEl(by,'a');person.href='#'+row.id
   portrait(person);addEl(person,'span','',m.name)
 }
}
for(const group of document.querySelectorAll('.entry .figures')){
 const topic=group.closest('.entry').id
 const figures=data.figures.filter(f=>f.topic===topic)
 const paired=['sic','cooling','photonics'].includes(topic)&&figures.length===2
 const pair=paired?addEl(group,'figure','paired'):null
 for(const f of figures){
  const figure=pair||addEl(group,'figure')
  const full=addEl(figure,'a','visual')
  full.href=f.image;full.target='_blank';full.rel='noopener'
  const img=addEl(full,'img');img.src=f.image;img.alt=f.caption;img.loading='lazy'
  if(!paired)addEl(figure,'figcaption','',f.caption)
 }
 if(paired){
  const caption=addEl(pair,'figcaption')
  figures.forEach((f,i)=>{
   addEl(caption,'strong','',i?'Bottom':'Top')
   caption.append(' · '+f.caption.replace(/[.]$/,'')+'. ')
  })
 }
}
const today=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/London'}).format(new Date())
const openings=data.jobs.filter(j=>!j.deadline||j.deadline>=today)
const vacancies=document.querySelector('#vacancies')
if(openings.length)addEl(vacancies,'h2','','Funded PhD opportunities')
for(const j of openings){
 const listing=addEl(vacancies,'article')
 const a=addEl(listing,'a','',j.title)
 a.href=j.link;a.target='_blank';a.rel='noopener'
 addEl(listing,'span','',j.funding+(j.deadline?' · Apply by '+new Date(j.deadline+'T12:00Z').toLocaleDateString('en-GB',{dateStyle:'long',timeZone:'Europe/London'}):''))
}
const homeTitle=document.title
const pages=[...document.querySelectorAll('.page')], nav=document.getElementById('nav'), menu=document.getElementById('menu');
function render(){
  const key=location.hash.slice(1);
  const aliases={nitride:'sic',generation:'cooling',mgician:'cooling','fund-mgician':'cooling','fund-express':'chalcogenides','fund-ep-y':'chalcogenides','fund-royal-society':'silica',projects:'research'};
  let dest=document.getElementById(Object.hasOwn(aliases,key)?aliases[key]:key);
  const page=dest?.closest('.page') || document.getElementById('home');
  if(!page.contains(dest))dest=page;
  pages.forEach(p=>p.hidden=p!==page);
  nav.querySelectorAll('a').forEach(a=>{
    const active=a.hash==='#'+(dest.closest('#group')?'group':page.id);
    a.classList.toggle('active',active);
    if(active)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
  });
  nav.classList.remove('open');menu.setAttribute('aria-expanded','false');
  const heading=nav.querySelector('.active')?.textContent||{news:'News',cv:'Profile & CV'}[page.id];
  document.title=page.id==='home'?homeTitle:heading+' | Dr Ruomeng Huang';
  if(dest!==page){
    dest.focus({preventScroll:true});dest.scrollIntoView({block:dest.classList.contains('member')?'center':'start'});
  } else window.scrollTo(0,0);
}
menu.addEventListener('click',()=>{const open=nav.classList.toggle('open');menu.setAttribute('aria-expanded',String(open))});window.addEventListener('hashchange',render);
const filter=document.getElementById('pub-filter'),search=document.getElementById('pub-search'),list=document.getElementById('pub-list'),count=document.getElementById('pub-count');
function showPubs(){const query=search.value.trim().toLowerCase();const found=pubs.filter(p=>(filter.value==='all'||p.topics.includes(filter.value)||(filter.value==='other'&&!p.topics.length))&&[p.t,p.a,p.j,p.y,p.doi].join(' ').toLowerCase().includes(query));count.textContent=found.length+' publication'+(found.length===1?'':'s');list.replaceChildren();found.forEach(p=>{const article=document.createElement('article');article.className='pub';const year=document.createElement('time');year.textContent=p.y;const body=document.createElement('div'),title=document.createElement('h3'),authors=document.createElement('p'),journal=document.createElement('p'),link=document.createElement('a');title.textContent=p.t;authors.textContent=p.a;journal.textContent=p.j;link.href=paperURL(p);link.target='_blank';link.rel='noopener';link.textContent=p.doi?'DOI: '+p.doi:'Publication record';body.append(title,authors,journal,link);article.append(year,body);list.append(article)});if(!found.length){const p=document.createElement('p');p.textContent='No matching publications. Try another search or select all themes.';list.append(p)}}
filter.addEventListener('change',showPubs);search.addEventListener('input',showPubs);showPubs();document.getElementById('print-cv').addEventListener('click',()=>window.print());
document.querySelector('.skip').onclick=e=>{e.preventDefault();document.querySelector('main').focus()};

function paperURL(p){return p.url || 'https://doi.org/'+p.doi}
document.querySelectorAll('.references').forEach(ol=>{
  const entries=ol.id==='recent'?pubs.slice(0,6):pubs.filter(p=>p.topics.includes(ol.dataset.topic));
  for(const p of entries){
    const li=document.createElement('li');
    const link=document.createElement('a');
    link.textContent=p.t;
    link.href=paperURL(p);
    link.target='_blank';
    link.rel='noopener';
    const journal=document.createElement('span');
    journal.textContent=p.y+' · '+p.j;
    li.append(link,journal);
    ol.append(li);
  }
  if(ol.id==='recent'||entries.length<=3)return;
  const more=document.createElement('details');
  more.className='more-papers';
  const toggle=document.createElement('summary');
  const rest=document.createElement('ol');
  rest.className='references';
  rest.start=4;
  rest.append(...Array.from(ol.children).slice(3));
  const update=()=>{toggle.textContent=more.open?'Show fewer publications':'Show '+(entries.length-3)+' more publications'};
  more.addEventListener('toggle',update);
  update();
  more.append(toggle,rest);
  ol.after(more);
});
render();

function showUpdates(entries) {
  const add = (parent, tag, value) => {
    const node = document.createElement(tag)
    if (value) node.textContent = value
    parent.append(node)
    return node
  }
  document.getElementById('latest-update').textContent = entries[0]?.summary || ''
  for (const item of entries) {
    const article = add(document.querySelector('.news-list'), 'article')
    const meta = add(article, 'div')
    add(meta, 'time', item.month)
    add(meta, 'small', item.category)
    const copy = add(article, 'div')
    if(item.image){article.classList.add("illustrated"); const img=add(article,"img");img.src=item.image;img.alt=item.alt||item.title}
    add(copy, 'h2', item.title)
    add(copy, 'p', item.summary)
    if (item.body) add(copy, 'p', item.body)
    if (item.link && /^https?:[/][/]/.test(item.link)) {
      const a = add(copy, 'a', item.linkLabel || 'Read more')
      a.href = item.link
      a.target = '_blank'
      a.rel = 'noopener'
    }
  }
}
showUpdates(data.news)
