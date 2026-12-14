/* A single set of rows drives the summary, the skill index and links back to projects. */
;(() => {
  'use strict'
  const el = id => document.getElementById(id)
  const records = window.hapaProfile
  const codex=records['hapa-skill-codex.json'].skills
  const projects=records['hapa-app-turn-skill-layer.json'].entries.filter(p=>p.repoId)
  const cases=records['profile.json'].practice.examples
  const trail=records['contributions.json'].decisionTrail
  const n=v=>v.toLocaleString('en-US')
  const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c])
  const family=x=>x.replace(/[-_]/g,' ').replace(/^\w/,m=>m.toUpperCase())
  const search=el('skill-codex-filter'), subset=el('skill-set'), group=el('skill-family')
  const grid=el('skill-codex-grid'), pager=el('skill-pages'), caption=el('skill-codex-summary')
  const named=[...new Set(codex.map(c=>c.family))].sort()
  for(const f of named)group.add(new Option(family(f),f))
  // Book and decision links share the stable catalog ID and the request's date + project.
  const coverage=records['contributions.json'].learning.channels
  const byTopic=new Map()
  for(const x of cases){
    if(!byTopic.has(x.shelf))byTopic.set(x.shelf,[])
    byTopic.get(x.shelf).push(x)
  }
  function pair(x){
    const i=trail.findIndex(t=>t.date===x.date&&t.repoId===x.repoId)
    return '<li><button data-book="'+esc(x.book.id)+'" title="'+esc(x.book.title)+'">'+esc(x.book.short)+'</button>'+
      '<button data-to-step="'+i+'">'+esc(x.skill)+' ↗</button></li>'
  }
  el('reading-paths').innerHTML='<h3>Books and decisions</h3>'+
    '<p>Goodreads records '+n(coverage.goodreads.uniqueItems)+' distinct titles. These pairings connect books and requests by subject. Choose a title for its catalog entry or a skill for the decision.</p>'+
    '<div>'+[...byTopic].map(([title,rows])=>'<section><h4>'+esc(title)+'</h4><ul>'+rows.map(pair).join('')+'</ul></section>').join('')+'</div>'
  const pageSize=8
  let page=0
  const related=label=>projects.filter(p=>p.leading.some(l=>l.label===label) || p.minedSkills.includes(label))
  function renderSkills(reset=true){
    if(reset)page=0
    const q=search.value.trim().toLowerCase()
    const rows=codex.filter(x=>
      (subset.value==='all'||(subset.value==='repeated'?x.personalThreads>1:x.personal>0))&&
      (!group.value||x.family===group.value)&&(!q||[x.label,x.family,x.action].join(' ').toLowerCase().includes(q))
    ).sort((a,b)=>b.personalThreads-a.personalThreads||b.personal-a.personal||a.label.localeCompare(b.label))
    const top=page*pageSize, pages=Math.ceil(rows.length/pageSize)
    const max=Math.max(1,...codex.map(x=>x.personalThreads))
    caption.dataset.matches=rows.length
    caption.textContent=rows.length?(top+1)+'–'+Math.min(top+pageSize,rows.length)+' of '+n(rows.length)+' patterns':'No matches. Clear the filters or include the full archive.'
    grid.innerHTML=rows.slice(top,top+pageSize).map(x=>{
      const indices=cases.filter(c=>c.pattern===x.label).map(c=>trail.findIndex(t=>t.date===c.date&&t.repoId===c.repoId))
      const refs=related(x.label)
      const terms=x.personal?'<p>First recorded '+esc(x.firstPersonal||'date unavailable')+' · most recent '+esc(x.lastPersonal||'date unavailable')+(x.firstPersonal&&x.lastPersonal?' · '+n(Math.round((Date.parse(x.lastPersonal)-Date.parse(x.firstPersonal))/86400000)+1)+' calendar days inclusive':'')+'</p>':'<p>This pattern appears only in the wider archive.</p>'
      const examples=indices.map(i=>'<button data-to-step="'+i+'">'+esc(trail[i].title)+' ↗</button>')
      const links=refs.map(p=>'<button data-project="'+p.repoId+'">'+esc(p.app)+' ↗</button>')
      const archive='<p>Whole archive · '+n(x.turns)+' turns · '+n(x.cards)+' cards · '+n(x.examples)+' examples · '+n(x.repeatedAsks)+' repeated requests · '+esc(x.firstSeen)+' to '+esc(x.lastUpdated)+'</p>'
      return '<details class="skill-line"><summary><span><small>'+esc(family(x.family))+'</small>'+esc(x.label)+'</span><span class="skill-meter"><i style="width:'+(100*x.personalThreads/max).toFixed(2)+'%"></i></span><b>'+n(x.personalThreads)+'<small>conversations</small></b><b>'+n(x.personal)+'<small>turns</small></b></summary><div>'+terms+
        (examples.length?'<div class="cr-links">'+examples.join('')+'</div>':'')+
        (links.length?'<div class="cr-links">'+links.join('')+'</div>':'')+
        '<details><summary>Archive counts</summary>'+archive+'</details></div></details>'
    }).join('')
    pager.innerHTML=pages>1?'<button '+(page?'':'disabled')+' data-skill-page="-1">← Previous</button><span>Page '+(page+1)+' of '+pages+'</span><button '+(page+1<pages?'':'disabled')+' data-skill-page="1">Next →</button>':''
  }
  group.onchange=subset.onchange=search.oninput=()=>renderSkills()
  el('skill-clear').onclick=()=>{search.value='';group.value='';subset.value='personal';renderSkills();search.focus()}
  pager.onclick=ev=>{
    const dir=ev.target.closest('[data-skill-page]')?.dataset.skillPage
    if(!dir)return
    page+=Number(dir);renderSkills(false)
    grid.querySelector('summary')?.focus({preventScroll:true})
    grid.scrollIntoView({block:'start'})
  }
  window.findPattern=label=>{
    search.value=label
    group.value=''
    subset.value=codex.some(x=>x.label===label&&x.personal)?'personal':'all'
    renderSkills()
    if(grid.children.length===1)grid.firstElementChild.open=true
    search.focus({preventScroll:true})
  }
  renderSkills()
  window.revealSection=target=>{
    if(!target)return
    for(let elem=target;elem;elem=elem.parentElement)if(elem.tagName==='DETAILS')elem.open=true
  }
  function revealHash(){
    const hash=location.hash.slice(1)
    if(/^(record-|practice-|project-|portfolio$|contribution\/|counting)/.test(hash))return
    const dest=el(hash.startsWith('lens=')?'overview':hash)
    if(!dest)return
    window.revealSection(dest)
    dest.scrollIntoView({block:'start'})
  }
  window.addEventListener('hashchange',revealHash)
  window.addEventListener('beforeprint',()=>{
    for(const row of document.querySelectorAll('#career:not([open])')){row.dataset.printOpened='1';row.open=true}
  })
  window.addEventListener('afterprint',()=>{
    for(const row of document.querySelectorAll('[data-print-opened]')){row.open=false;delete row.dataset.printOpened}
  })
  document.addEventListener('click',event=>{
    const a=event.target.closest('a[href^="#"]')
    if(!a || event.defaultPrevented || event.ctrlKey || event.metaKey)return
    window.revealSection(el(a.getAttribute('href').slice(1)))
    if(location.hash===a.getAttribute('href') && window===window.parent){window.profileRoute();revealHash()}
  })
  revealHash()
})()
