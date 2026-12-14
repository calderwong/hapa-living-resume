/* The profile and the atlas use the same source records and controls. */
;(() => {
  'use strict'
  const element = id => document.getElementById(id)
  const data = key => window.hapaProfile[key + '.json']
  const z = data('contributions'), convo = z.conversations, t = convo.totals
  const a = z.ecosystem, skills = z.skills, cards = z.cards, learning = z.learning
  const {projects,supportingSources} = data('github-portfolio')
  const directory = new Map(projects.map(p=>[p.projectKey,p]))
  const work = new Map(data('hapa-app-turn-skill-layer').entries.map(x => [x.projectKey,x]))
  const chapters = data('hapa-architecture-timeline').entries
  const codex = data('hapa-skill-codex').skills
  const e = value => String(value ?? '').replace(/[&<>"']/g,c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c])
  const n = value => Number.isFinite(value) ? value.toLocaleString('en-US') : '—'
  const date = (s,options={year:'numeric',month:'short',day:'numeric'}) => s ? new Date(s.slice(0,10)+'T12:00:00Z').toLocaleDateString('en-US',{...options,timeZone:'UTC'}) : 'Date unavailable'
  const names = {chatgpt:'ChatGPT',codex:'Codex',grok:'Grok',bionic:'Bionic',hermes:'Hermes',notebooklm:'NotebookLM',pi:'Pi',windsurf:'Windsurf',prime_video:'Prime Video',youtube:'YouTube',audible:'Audible',goodreads:'Goodreads',undated:'Undated'}
  const name = key => e(names[key] || key)
  const link = (url,label) => /^(https:\/\/|#|\.\/)/.test(url) ? '<a href="'+e(url)+'"'+(url.startsWith('#')?'':' target="_blank" rel="noopener noreferrer"')+'>'+e(label)+(url.startsWith('#')?'':' ↗')+'</a>' : e(label)
  const showNodes = window.hapaAtlasAvailable ? '<button data-atlas="nodes">Browse every node on the map ↗</button>' : ''
  const links = (...items) => '<div class="cr-links">'+items.join('')+'</div>'
  const heading = (label,text) => '<div class="cr-section-header"><div><h3>'+label+'</h3><p>'+text+'</p></div></div>'
  const note = text => '<p class="cr-note">'+text+'</p>'
  const row = cells => '<tr>'+cells.map((content,i) => i?'<td>'+content+'</td>':'<th scope="row">'+content+'</th>').join('')+'</tr>'
  const table = (label,columns,rows,foot) => '<div class="cr-table" tabindex="0" role="region" aria-label="'+e(label)+'"><table><thead><tr>'+columns.map(x=>'<th scope="col">'+e(x)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row).join('')+'</tbody>'+(foot?'<tfoot>'+row(foot)+'</tfoot>':'')+'</table></div>'
  const pair = (x,y) => '<div class="cr-scope"><div>'+x+'</div><div>'+y+'</div></div>'
  const large = (value,text) => '<strong class="cr-big">'+n(value)+'</strong><p>'+text+'</p>'
  const glossary = fields => '<dl class="cr-method">'+fields.map(([title,text])=>'<div><dt>'+title+'</dt><dd>'+text+'</dd></div>').join('')+'</dl>'
  const platforms = Object.keys(convo.channels).sort((x,y)=>convo.channels[y].exchanges-convo.channels[x].exchanges)
  const periods = Object.keys(convo.years)
  const chart = element('cr-chart')
  const stats = (label,obj) => [label,n(obj.exchanges),'<b>'+n(obj.sentWords)+'</b>','<em>'+n(obj.replyWords)+'</em>']
  const series = {exchanges:['turns','var(--ice)'],sentWords:['words sent','var(--almond)'],replyWords:['words returned','var(--lilac)']}
  let measure = 'exchanges', pinned = '', currentPanel = 'turns'
  function calendar() {
    const [unit,color] = series[measure]
    chart.style.setProperty('--axis',color)
    chart.setAttribute('aria-label','Monthly '+unit+'. Choose a bar for exact counts.')
    const months = []
    const start = new Date(convo.first)
    for(let i = start.getUTCFullYear()*12+start.getUTCMonth(); i <= Number(convo.latest.slice(0,4))*12+Number(convo.latest.slice(5,7))-1; i++) {
      months.push(Math.floor(i/12)+'-'+String(i%12+1).padStart(2,'0'))
    }
    const maximum = Math.max(1,...months.map(k => convo.months[k]?.[measure] || 0))
    const label = k => date(k+'-01',{month:'short',year:'numeric'})+' · '+(convo.months[k]?.exchanges ? n(convo.months[k][measure])+' '+unit : 'No dated turns in this collection')
    function readout(key) {
      element('cr-readout').textContent = key ? label(key) : n(t.dated)+' dated turns · '+n(t.undated)+' without a message date'
    }
    chart.innerHTML = months.map((k,i) => {
      const x=convo.months[k], gap=!x?.exchanges
      const level=100*(x?.[measure]||0)/maximum
      return '<button aria-label="'+e(label(k))+'" data-month="'+k+'" tabindex="'+(k===(pinned||months.at(-1))?0:-1)+'" aria-pressed="'+(k===pinned)+'" '+(gap?'data-gap ':'')+'style="--level:'+level+'%"><i></i>'+(!i || k.endsWith('-01')?'<span>'+k.slice(0,4)+'</span>':'')+'</button>'
    }).join('')
    const bars = Array.from(chart.children)
    for (const [i,b] of bars.entries()) {
      const k=months[i]
      b.onfocus=b.onpointerenter=()=>readout(k)
      b.onblur=b.onpointerleave=()=>readout(pinned)
      b.onkeydown = ev => {
        const idx = {ArrowLeft:i-1,ArrowRight:i+1,Home:0,End:bars.length-1}[ev.key]
        if (bars[idx]) { ev.preventDefault(); b.tabIndex=-1; bars[idx].tabIndex=0; bars[idx].focus() }
      }
      b.onclick=()=>{
        pinned = pinned===k?'':k
        bars.forEach(el=>{el.tabIndex=el===b?0:-1;el.setAttribute('aria-pressed',el.dataset.month===pinned)})
        readout(pinned)
        if (currentPanel!=='turns') panel('turns',false)
        element('cr-year').value=pinned.slice(0,4)
        updateYears()
      }
    }
    readout(pinned)
    document.querySelectorAll('.cr-totals button').forEach(b=>b.setAttribute('aria-pressed',(b.dataset.measure||'exchanges')===measure))
  }
  function option(key) { return '<option value="'+e(key)+'">'+name(key)+'</option>' }
  function turns() {
    const scope = z.withinHapa, direct=scope.requests.totals
    return heading('What counts as one turn?', 'Calder sends one input. An AI can reply several times as it works. Second Brain groups those messages together. Across <strong>'+n(t.threads)+' conversations</strong>, those turns contain <strong>'+n(t.exchangedWords)+' words</strong> going both ways.')
      +'<div class="cr-controls"><label>Year<select id="cr-year"><option value="">All years</option>'+periods.map(option).join('')+'</select></label><label>Source<select id="cr-platform"><option value="">All sources</option>'+platforms.map(option).join('')+'</select></label><button id="cr-all">Reset view</button></div>'
      +'<div id="cr-by-year" aria-live="polite"></div>'
      +'<div class="cr-margin">'+heading('How much of this work involved Hapa?', 'In <strong>'+n(direct.exchanges)+' requests</strong>, Calder named Hapa or a tool on its map. Those requests account for <strong>'+n(direct.sentWords)+' words sent</strong> and <strong>'+n(direct.replyWords)+' returned</strong>. Other work can contribute to Hapa without using its name.')+'</div>'
      +table('All years grouped by first appearance',['Where Hapa appears','Turns','Words sent','Words returned'],[['requests','In Calder’s input'],['replyOnly','Only in a reply'],['titleOnly','Only in the title'],['other','No matching name']].map(([key,k])=>stats(k,scope[key].totals)),stats('All turns',t))
      +note('Each exchange appears once in this table. '+n(scope.wordHapa.exchanges)+' requests contain the word Hapa itself. Name matching cannot tell us whether an idea shipped.')
      +pair('<h4>What was sent and received?</h4><p>Word counts include pasted drafts, instructions, code and visible progress updates. A reply shows what Calder received. The record cannot tell us how much he read.</p><p>'+n(t.withoutReply)+' additional inputs ('+n(t.additionalSentWords)+' words) have no recorded answer. They sit outside the paired totals.</p>',large(z.archive.exchanges,'exchanges in the full archive, including '+n(z.archive.otherPairs)+' outside the personal count. Those include exchanges between agents and records with unclear authorship.'))
      +links(link('#builds','Follow the decisions ↓'),link('./contributions.json','Read the counts'),'<button data-insight="method">See sources and definitions ↗</button>')
  }
  function updateYears() {
    const yr=element('cr-year').value, platform=element('cr-platform').value
    const groupBy=yr?'platform':'month'
    const chosen=z.calendar.filter(x=>(!yr||(x.month==='undated'?'undated':x.month.slice(0,4))===yr)&&(!platform||x.platform===platform))
    const grouped=new Map()
    function add(bucket,x){for(const k of Object.keys(series))bucket[k]=(bucket[k]||0)+x[k]}
    const total={}
    for(const x of chosen) {
      const k=groupBy==='platform'?x.platform:(x.month==='undated'?x.month:x.month.slice(0,4))
      if(!grouped.has(k))grouped.set(k,{})
      add(grouped.get(k),x);add(total,x)
    }
    const groups=(yr?platforms:periods).filter(k=>grouped.has(k)).map(k=>stats(name(k),grouped.get(k)))
    element('cr-by-year').innerHTML=(groups.length?table('Recorded exchanges',[yr?'Source':'Year','Turns','Words sent','Words returned'],groups,stats('Selection',total)):'<p class="cr-margin">No recorded turns match this selection.</p>')
      +note('First dated turn '+date(convo.first)+' · Most recent '+date(convo.latest)+' UTC. Undated records keep their words and source. A date on an import cannot tell us when a message was sent.')
      +(!yr&&!platform?table('By recording source',['Source','Conversations','Turns','Words sent','Words returned'],platforms.map(k=>{const fields=stats(name(k),convo.channels[k]);fields.splice(1,0,n(convo.channels[k].threads));return fields})):'')
  }
  function media() {
    const l=learning.totals
    return heading('What went into the work?', 'Second Brain records what Calder watched, read or listened to where a history is available. It holds transcripts for <strong>'+n(l.transcriptItems)+' watched titles</strong>. Their text contains <strong>'+n(l.transcriptWords)+' words</strong>.')
      +table('Imported learning activity',['Source','Recorded events','Distinct titles','Words estimated','Through'],Object.entries(learning.channels).map(([k,c])=>[name(k),n(c.events),n(c.uniqueItems),n(c.modeledWords),date(c.importThrough)]),['All sources',n(l.events),n(l.uniqueItems),n(l.modeledWords),''])
      +pair(large(l.events,'recorded events across '+n(l.uniqueItems)+' distinct titles. Repeat watches, reads or listens account for '+n(l.repeatEvents)+' events.'),large(l.modeledWords,'estimated words across '+n(l.estimatedItems)+' distinct titles. This overlaps the transcripts. '+n(l.uniqueItems-l.estimatedItems)+' titles have no length estimate.'))
      +note('A watch entry can cover only part of a video. Counts describe the material in the library. They cannot measure attention or retention. Dates mark each source’s latest available import.')
      +links(link('#knowledge','Reading and media ↓'),link('#media-catalog','Browse the original title catalog ↓'),link('./knowledge-dashboard.json','Learning data'))
  }
  function memory() {
    return heading('How does Hapa keep a record?', 'A Hapa Card is a piece of information an app can read, display or pass to another app. Second Brain saves a conversation turn and its source together. The wiki keeps its own library of Cards that describe people, projects, methods and ideas.')
      +pair(large(cards.wikiCards,'current Hapa Cards in the wiki. The index also includes '+n(cards.skillCards)+' skill Cards, '+n(cards.protocolCards)+' protocol records and '+n(cards.retainedPaths)+' retained earlier paths. Together that makes '+n(cards.indexed)+' indexed records.'),large(cards.turnCards,'Turn Cards in Second Brain, one per recorded exchange. '+n(cards.personalTurnCards)+' of these belong to the personal count.'))
      +'<p class="cr-intro-text">'+n(cards.wisdomSelection)+' selected examples collect lessons for later use. A single exchange can inform a skill or a wiki Card, so adding all the libraries would double count work.</p>'
      +links('<button data-insight="skills">How turns become skills ↗</button>',link('#proof','Follow the evidence ↓'),link(z.sources.secondBrain,'Second Brain source'))
  }
  function practice() {
    return heading('What does a skill mean here?', 'The miner groups requests by what Calder wanted to do and what he worked on. It can recognize several skills in the same turn. A pattern repeated in different conversations helps show which kinds of work kept coming back.')
      +pair(large(skills.personal,'patterns linked to '+n(skills.personalExamples)+' examples in Calder’s exchanges. '+n(skills.repeatPersonal)+' appear in multiple turns and '+n(skills.crossConversation)+' recur across conversations.'),large(skills.archive,'patterns across the full archive. '+n(skills.repeatedAcrossArchive)+' recur in multiple turns. The '+n(skills.masterSkills)+' broader skill guides are maintained separately.'))
      +links(link('#practice','Follow a decision ↓'),link('#complete-skill-codex','Explore the skill index ↓'),link('./hapa-skill-codex.json','Skill data'))
  }
  function nodes() {
    return heading('What did the work produce?', 'A node is an app or service that does a distinct job. The map groups the tools by what they do. A shared concept, a character or a second copy of an app can help explain the system without adding another node.')
      +pair(large(a.nodes,'verified nodes in this edition. Calder named '+n(a.nodeNames.asked)+' directly. '+n(a.nodeNames.replyOnly)+' more appear in replies. '+n(a.nodeNames.noText)+' has source evidence without a name match in the exchanges.'),large(a.knownProjects,'projects, including '+n(a.hapaProjects)+' in Hapa. A project can be a tool, a distinct edition, a shared workflow or a design still in progress.'))
      +glossary([['What can I explore?',n(a.publicProjects)+' projects link to public code, '+n(a.privateProjects)+' have repositories awaiting publication and '+n(a.localProjects)+' are documented through local builds, designs and collections.'],['Node directory',n(a.registeredNodes)+' of the '+n(a.nodes)+' nodes match a registration. There are '+n(a.registrations)+' registrations in all, including related components and earlier names.'],['Map annotations',n(a.roles)+' roles explain how concepts connect. '+n(a.otherRecords)+' further records preserve project history and references.'],['Design history',n(a.withChapters)+' projects connect to the original '+n(a.chapters)+' design stories. A single story can involve several projects.'],['Skill index',n(skills.nodeSkills)+' rows describe using or improving '+n(a.indexRecords)+' index entries, including proposals.']])
      +links(showNodes,link('#builds','Search all projects ↓'),link(z.sources.publicRegistry,'Hapa’s public repository registry'))
  }
  function methods() {
    const d=z.definitions
    return heading('How to read the numbers', 'This record covers Calder’s work before a second human contributor joins Hapa. Calder supplied that boundary. The figures cover the sources available to Second Brain on '+date(z.asOf)+'.')
      +glossary([['One turn',e(d.exchange)],['Word count',e(d.words)],['Conversation dates',e(d.dates)],['Skill patterns',e(d.skill)],['Hapa Cards',e(d.card)],['Nodes',e(d.node)],['Learning',e(d.learning)],['Project dates','The first dated mention is the earliest match we found in the recorded work. GitHub dates mark the creation of a repository, a revision or a release. An idea can be older than all three.'],['Source coverage','The public directory is dated '+date(z.sources.publicDirectoryAsOf)+'. Project sources were checked '+e(z.sources.repoCheckUtc)+'. The media history has separate dates for each source.']])
      +links(link('./contributions.json','Contribution data'),link('./docs/COUNTS.md','Counting guide'),link(z.sources.secondBrain,'Collection tools'),link(z.sources.publicRegistry,'Directory source'))
  }
  const views={turns,learning:media,cards:memory,skills:practice,nodes,method:methods}
  function move(target){ window.revealSection?.(target);target.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'}) }
  function panel(section,jump) {
    element('cr-inspector').hidden=false
    currentPanel=section
    const dest=element('cr-explain')
    document.querySelectorAll('#cr-inspector button[data-insight],.cr-track button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.insight===section))
    dest.innerHTML=views[section]()
    if(section==='turns') {
      element('cr-year').onchange=element('cr-platform').onchange=updateYears
      element('cr-all').onclick=()=>{element('cr-year').value=element('cr-platform').value='';pinned='';calendar();updateYears()}
      updateYears()
    }
    if(jump) { dest.focus({preventScroll:true});move(element('cr-inspector')) }
  }
  element('contribution').addEventListener('click',ev=>{
    const b=ev.target.closest('[data-insight],a[href="#counting"]')
    if(b) {
      ev.preventDefault()
      if(b.closest('.cr-totals')){ measure=b.dataset.measure||'exchanges';calendar() }
      panel(b.dataset.insight||'method',true)
    }
  })

  element('cr-close').onclick=()=>{
    element('cr-inspector').hidden=true
    const active=document.querySelector('.cr-track [aria-pressed=true]') || document.querySelector('.cr-spread [data-insight]')
    active?.focus({preventScroll:true})
    document.querySelectorAll('.cr-track button').forEach(b=>b.setAttribute('aria-pressed','false'))
    move(document.querySelector('.cr-track'))
  }
  const trail=z.decisionTrail
  const examples=data('profile').practice.examples
  const cases=trail.map(d=>examples.find(x=>d.date===x.date&&d.repoId===x.repoId))
  const gallery=element('portfolio')
  element('cr-gallery-slot').append(gallery)
  let grid=false, compact=false
  let step=0, page=0, pageSize=6
  const search=element('cr-search'), filter=element('cr-evidence'), order=element('cr-sort'), area=element('cr-area')
  const choices=[...document.querySelectorAll('#builds [data-access]')]
  const notes={
    all:'The index shows every match on one page. Source links appear as code becomes public.',
    public:'These projects link to a public repository and the revision checked for this edition.',
    private:'These projects have GitHub repositories. Their code hasn’t been published yet.',
    local:'These projects have local builds, design briefs or records inside another app. Some share a host project.'
  }
  let access='all'
  const setAccess=value=>{
    access=value
    choices.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.access===value)))
    element('cr-access-note').textContent=notes[value]
  }
  const badges={public:'Public source',private:'Source pending',local:'Local work'}
  const fold=value=>String(value??'').normalize('NFKD').toLowerCase().replace(/[\u0300-\u036f’']/g,'').replace(/[^a-z0-9]+/g,' ').trim()
  const recent=(p,x)=>[p.sourceDate,x.lastRequest,x.lastReplyOnly,...p.releases.map(r=>r.at)].filter(Boolean).sort().at(-1)||''
  const compared=(first,second,reverse=false)=>!first?(!second?0:1):!second?-1:reverse?second.localeCompare(first):first.localeCompare(second)
  const detailsLink=p=>'<button data-project="'+e(p.projectKey)+'">'+e(p.name)+' ↗</button>'
  const relatedTo=new Map()
  for(const p of projects){
    if(!p.relatedKey)continue
    if(!relatedTo.has(p.relatedKey))relatedTo.set(p.relatedKey,[])
    relatedTo.get(p.relatedKey).push(p)
  }
  element('cr-sources').innerHTML='<p>These records stay outside the project total. A fork keeps another team’s work available for study. An empty repository only reserves a name.</p>'+
    glossary(supportingSources.map(s=>[s.proof?link(s.proof,s.name):e(s.name),e(s.desc)]))
  const hitLabel = x => x.requests ? n(x.requests)+(x.requests===1?' request':' requests') : x.replyOnly?'Replies only':x.titleOnly?'Title only':'Project records'
  function trailView(id,focus=false) {
    step=(id+trail.length)%trail.length
    const d=trail[step],p=projects.find(x=>x.repoId===d.repoId)
    const c=cases[step]
    const linked=work.get(String(d.repoId)).leading.find(v=>v.label===c.pattern)
    const pattern=codex.find(v=>v.label===c.pattern)
    const b=c.book
    element('cr-trail').innerHTML =
      '<div class="skill-pick"><label for="practice-picker">Explore a skill</label><select id="practice-picker">'+
      cases.map((x,i)=>'<option value="'+i+'" '+(step===i?'selected':'')+'>'+e(x.skill)+'</option>').join('')+'</select>'+
      '<div class="cr-step"><button data-step="'+(step-1)+'" aria-label="Previous decision">←</button><span class="cr-caption">'+(step+1)+' / '+trail.length+'</span><button data-step="'+(step+1)+'" aria-label="Next decision">→</button></div></div>'+
      '<div class="cr-stage"><div class="cr-left" aria-live="polite" aria-atomic="true"><span class="cr-tag">'+e(p.name)+' · '+date(d.date)+'</span><h3>'+e(c.title)+'</h3><p>'+e(c.example)+'</p>'+
      links('<button data-project="'+p.repoId+'">Project history</button>',link(p.proof,'View revision'))+'</div>'+
      '<div class="cr-right"><span class="cr-tag">Related reading</span><h3>'+e(b.short)+'</h3><p>'+e(c.question)+'</p>'+
      links('<button data-book="'+e(b.id)+'">Find the book ↓</button>')+'</div></div>'+
      '<div class="cr-thread"><span>'+n(linked.turns)+' project requests match </span><button data-find-pattern="'+e(c.pattern)+'">'+e(pattern.topic)+'</button><span> · '+n(pattern.personalThreads)+' conversations include this pattern overall</span></div>'+
      '<details class="cr-original"><summary>Decision and reading sources</summary><p><strong>'+e(d.title)+'</strong> · '+e(d.detail)+'</p><p>Request summarized from Second Brain. Linked revision '+link(p.proof,p.sourceCommit.slice(0,8))+' from '+date(p.sourceDate)+'.</p><p>'+e(b.title)+' · '+e(b.creator)+'. The reading question connects the topics. The record doesn’t establish what inspired the decision.</p><a href="#practice-'+e(d.date)+'">Link to this example</a></details>'
    element('practice-picker').onchange=ev=>trailView(Number(ev.target.value),'menu')
    if(focus)element('cr-trail').querySelector(focus==='arrow'?'.cr-step [aria-label="Next decision"]':focus==='back'?'.cr-step [aria-label="Previous decision"]':'#practice-picker').focus({preventScroll:true})
  }
  function story(i) {
    const story=chapters.find(c=>c.order===i)
    if(!story)return ''
    return '<li>'+link('#design-story-'+i,story.name)+' · '+e(story.when)+'<p>'+e(story.why)+'</p></li>'
  }
  function detail(p) {
    const x=work.get(p.projectKey)
    const dates=p.repoId?trail.map((d,i)=>({...d,i})).filter(d=>d.repoId===p.repoId):[]
    const counts=[]
    if(x.requests)counts.push(n(x.requests)+(x.requests===1?' request mentions this project.':' requests mention this project.')+(x.firstRequest?' The earliest dated one is <time>'+date(x.firstRequest)+'</time>.':'')+(x.lastRequest&&x.lastRequest!==x.firstRequest?' The latest is <time>'+date(x.lastRequest)+'</time>.':''))
    if(x.replyOnly)counts.push(n(x.replyOnly)+(x.replyOnly===1?' exchange names it only in a reply.':' exchanges name it only in replies.')+(x.firstReplyOnly?' First dated reply match <time>'+date(x.firstReplyOnly)+'</time>.':''))
    if(x.titleOnly)counts.push(n(x.titleOnly)+(x.titleOnly===1?' match comes from a conversation title.':' matches come from conversation titles.'))
    const proof=[['In Second Brain',counts.join(' ')||'This project is documented in its own record. No name match was found in this edition of the conversation index.']]
    if(dates.length)proof.push(['Dated decisions',dates.map(d=>'<div class="cr-links-list"><button data-to-step="'+d.i+'">'+date(d.date)+' · '+e(d.title)+' ↗</button></div>').join('')])
    if(p.chapters.length) proof.push(['Design history','<ul>'+p.chapters.map(story).join('')+'</ul>'])
    if(p.access==='public'){
      proof.push(['Public source','Repository created <time>'+date(p.repositoryCreated)+'</time>. Checked revision '+link(p.proof,p.sourceCommit.slice(0,10))+' from <time>'+date(p.sourceDate)+'</time>.'])
    }else if(p.access==='private'){
      proof.push(['Project history','Repository created <time>'+date(p.repositoryCreated)+'</time>. The revision recorded here dates to <time>'+date(p.sourceDate)+'</time>. The code is not public yet.'])
    }else{
      proof.push(['Project record',e(p.basis)+'.'])
    }
    const connections=[directory.get(p.relatedKey),...(relatedTo.get(p.projectKey)||[])].filter(Boolean)
    if(connections.length)proof.push(['Related work','<div class="cr-links-list">'+connections.map(detailsLink).join('')+'</div>'])
    if(p.releases.length)proof.push(['Recorded releases',p.releases.map(r=>'<div><time>'+date(r.at)+'</time> · '+(r.prerelease?'Prerelease ':'Release ')+link(r.url,r.tag)+'</div>').join('')])
    if(x.leading.length)proof.push(['Skills in requests',n(x.patterns)+(x.patterns===1?' pattern.':' patterns.')+' Select a skill to see where else it appears.<div class="cr-links-list">'+x.leading.map(s=>'<button data-find-pattern="'+e(s.label)+'">'+e(s.label)+' ('+n(s.turns)+')</button>').join('')+'</div>'])
    const related=x.minedSkills.filter(label=>!x.leading.some(v=>v.label===label))
    if(related.length)proof.push(['Other indexed skills',related.map(label=>'<button data-find-pattern="'+e(label)+'">'+e(label)+'</button>').join(' ')])
    const key=e(p.projectKey)
    const openMap=window.hapaAtlasAvailable&&window.hapaAtlasProjects?.includes(p.projectKey)?'<button data-atlas="repo" data-repo="'+key+'">Find on the map ↗</button>':''
    const marker=p.area==='Other'?'Other work':e(p.area)
    const type=marker===p.classification?'':(' · '+e(p.classification))
    return '<details id="record-'+key+'"><summary><div><strong>'+e(p.name)+'</strong><small>'+e(p.desc)+'</small></div><div class="cr-provenance">'+hitLabel(x)+'<small>'+marker+type+'</small><small class="cr-status" data-source="'+p.access+'">'+badges[p.access]+'</small></div></summary><div class="cr-detail">'+glossary(proof)+links(openMap,p.source?link(p.source,'GitHub repository'):'',p.demo&&p.source!==p.demo?link(p.demo,'Project page'):'','<button data-gallery="'+key+'">Gallery entry ↗</button>')+'</div></details>'
  }
  const corpus=new Map(projects.map(p=>{
    const x=work.get(p.projectKey)
    return [p.projectKey,fold([p.scope,p.name,p.id,p.repoId,p.area,p.type,p.family,p.classification,p.desc,p.basis,p.source,
      ...x.aliases,...x.minedSkills,...p.chapters.map(i=>chapters.find(c=>c.order===i)?.name)].join(' '))]
  }))
  const galleryTerms=new Map()
  function matching() {
    const q=fold(search.value).split(' ').filter(Boolean)
    return projects.filter(p=>{
      if(access!=='all'&&p.access!==access)return false
      if(area.value!=='all'&&area.value!==p.area&&area.value!==p.scope)return false
      const x=work.get(p.projectKey)
      const status={all:true,node:p.classification==='Node',requests:x.requests>0,replies:!x.requests&&x.replyOnly>0,source:!x.requests&&!x.replyOnly&&!x.titleOnly,release:p.releases.length>0,chapters:p.chapters.length>0}
      const text=corpus.get(p.projectKey)+' '+(galleryTerms.get(p.projectKey)||'')
      return status[filter.value]&&q.every(word=>text.includes(word))
    }).sort((p,q)=>{
      const x=work.get(p.projectKey),y=work.get(q.projectKey)
      const cmp={date:compared(recent(p,x),recent(q,y),true),origin:compared(p.repositoryCreated,q.repositoryCreated),amount:y.requests-x.requests,name:0}
      return cmp[order.value]||p.name.localeCompare(q.name)
    })
  }
  function list(reset=true) {
    const rows=matching()
    if(reset)page=0
    const pages=Math.ceil(rows.length/pageSize)
    const start=compact?0:page*pageSize
    element('cr-found').dataset.matches=rows.length
    element('cr-found').textContent=rows.length?(compact?'':(start+1)+'–'+Math.min(start+pageSize,rows.length)+' of ')+rows.length+(rows.length===1?' project':' projects'):'No project matches this selection.'
    const visible=compact?rows:rows.slice(start,start+pageSize)
    const index=element('cr-index')
    index.hidden=!compact
    index.innerHTML=compact?rows.map(p=>'<a href="#record-'+e(p.projectKey)+'"><strong>'+e(p.name)+'</strong><small>'+e(p.area==='Other'?'Other work':p.area)+' · <span class="cr-status" data-source="'+p.access+'">'+badges[p.access]+'</span></small></a>').join(''):''
    element('cr-projects').hidden=grid||compact
    gallery.hidden=!grid
    element('cr-gallery-slot').hidden=!grid
    element('cr-grid-mode').setAttribute('aria-pressed',grid)
    element('cr-list-mode').setAttribute('aria-pressed',!grid&&!compact)
    element('cr-index-mode').setAttribute('aria-pressed',compact)
    element('cr-projects').innerHTML=grid||compact?'':visible.map(detail).join('')
    if(grid){
      for(const card of gallery.querySelectorAll('.project-card')){
        const rank=visible.findIndex(x=>x.projectKey===card.dataset.repoId)
        card.hidden=rank<0
        card.style.order=rank
      }
      for(const p of visible){
        const card=gallery.querySelector('[data-repo-id="'+p.projectKey+'"]')
        if(card)card.parentElement.append(card)
      }
    }
    element('cr-pager').innerHTML=!compact&&pages>1?'<button data-page="-1" '+(page?'':'disabled')+'>← Previous</button><span class="cr-caption">Page '+(page+1)+' of '+pages+'</span><button data-page="1" '+(page<pages-1?'':'disabled')+'>Next →</button>':''
  }
  element('cr-list-mode').onclick=()=>{compact=false;grid=false;list(false)}
  element('cr-grid-mode').onclick=()=>{compact=false;grid=true;list(false)}
  element('cr-index-mode').onclick=()=>{compact=true;grid=false;list(false)}
  function jumpProject(id,asGrid=false) {
    const p=directory.get(String(id))
    if(!p)return
    compact=false
    grid=asGrid
    if(!matching().includes(p))resetAll()
    page=Math.floor(matching().indexOf(p)/pageSize)
    list(false)
    if(asGrid){
      const card=gallery.querySelector('[data-repo-id="'+p.projectKey+'"]')
      if(card){card.tabIndex=-1;card.focus({preventScroll:true});move(card)}
      return
    }
    const item=element('record-'+p.projectKey)
    item.open=true
    item.querySelector('summary').focus({preventScroll:true})
    move(item)
  }
  function resetAll(){ search.value='';filter.value=area.value='all';order.value='amount';setAccess('all');list() }
  for(const b of choices)b.onclick=()=>{setAccess(b.dataset.access);list()}
  document.addEventListener('portfolio-search-reset',()=>{setAccess('all');area.value='all'})
  element('cr-reset').onclick=resetAll
  search.oninput=filter.onchange=order.onchange=area.onchange=()=>list()
  document.addEventListener('click',ev=>{
    const button=ev.target.closest('[data-step],[data-project],[data-to-step],[data-page],[data-gallery],[data-find-pattern],[data-atlas]')
    if(!button||!button.closest('main'))return
    const b=button.dataset
    if(b.step!=null)trailView(+b.step,button.closest('.cr-step')?(+b.step>step?'arrow':'back'):'date')
    if(b.toStep!=null){trailView(+b.toStep,'date');move(element('cr-trail'))}
    if(b.gallery)jumpProject(b.gallery,true)
    if(b.project)jumpProject(b.project)
    if(b.page){page+=Number(b.page);list(false);const box=grid?gallery:element('cr-projects');move(box);box.querySelector(grid?'.project-card:not([hidden]) a':'summary')?.focus({preventScroll:true})}
    if(b.findPattern) {
      window.findPattern(b.findPattern)
      move(element('complete-skill-codex'))
    }
    if(b.atlas && window.hapaAtlasAvailable && window.parent!==window)window.parent.postMessage({source:'living-resume',type:b.atlas,projectKey:b.repo||null},'*')
  })
  function route(anchor) {
    const key=typeof anchor==='string'?anchor:location.hash.slice(1)
    const stepId=trail.findIndex(x=>'practice-'+x.date===key)
    if(stepId!==-1){trailView(stepId);move(element('practice'))}
    else if(key==='directory'){compact=true;grid=false;order.value='name';list();move(element('builds'))}
    else if(key==='portfolio'){compact=false;grid=true;list(false);move(element('builds'))}
    else if(key.startsWith('project-')){
      const entry=element(key)?.closest('[data-repo-id]')
      if(entry)jumpProject(entry.dataset.repoId,true)
    }
    else if(key==='counting')panel('method',true)
    else if(key.startsWith('contribution/')&&Object.hasOwn(views,key.split('/')[1]))panel(key.split('/')[1],true)
    else if(/^record-[a-z0-9-]+$/.test(key)) jumpProject(key.slice(7))
  }
  for(const story of chapters) {
    const projectsHere=projects.filter(p=>p.chapters.includes(story.order))
    const cell=element('design-story-'+story.order)?.firstElementChild
    if (!cell) continue
    for(const p of projectsHere)cell.insertAdjacentHTML('beforeend','<button class="cr-source-link" data-project="'+p.projectKey+'">See '+e(p.name)+' ↗</button>')
  }
  calendar()
  trailView(0)
  list()
  window.profileRoute=route
  window.addEventListener('hashchange',route)
  window.addEventListener('gallery-ready',()=>{
    for(const c of gallery.querySelectorAll('[data-repo-id]'))galleryTerms.set(c.dataset.repoId,fold(c.dataset.search))
    list(false)
    if(/^#(project|record)-/.test(location.hash))route()
  })
  route()
})()
