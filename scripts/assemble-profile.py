#!/usr/bin/env python3
"""Assemble a file-readable profile with source and count checks. No network."""
from pathlib import Path
import argparse
import json
import re
import html
import hashlib
from datetime import date

ROOT=Path(__file__).resolve().parents[1]
SCRIPT=ROOT/'scripts'


def check(valid,why):
    if not valid:
        raise ValueError(why)


def encode(obj):
    return json.dumps(obj,separators=(',',':'),ensure_ascii=False).replace('<',r'\u003c').replace('>',r'\u003e').replace('&',r'\u0026')


def number(v):
    return format(v,',')


def inject(body,key,text):
    left='<!-- BEGIN '+key+' -->'
    right='<!-- END '+key+' -->'
    check(body.count(left)==body.count(right)==1,'marker '+key)
    return body.split(left,1)[0]+left+'\n'+text.rstrip()+'\n'+right+body.split(right,1)[1]


def header(z):
    t=z['conversations']['totals']
    a=z['ecosystem']
    s=z['skills']
    c=z['cards']
    media=z['learning']['totals']
    name=html.escape(z['name'])
    day=date.fromisoformat(z['asOf']).strftime('%b %d, %Y')
    n=number
    return f"""
<section class="record" id="contribution" aria-labelledby="founder-title">
  <div class="cr-head">
    <div class="cr-intro">
      <div class="cr-eyebrow"><i aria-hidden="true"></i> Hapa · Founding record <span>{day}</span></div>
      <h2 id="founder-title">{name.split(' ')[0]} <em>{name.split(' ')[1]}</em></h2>
      <p>Calder is Hapa’s first and so far only human contributor. He works with AI agents to build apps, games and a shared memory system called <strong>Second Brain</strong>.</p>
      <div class="cr-nav"><a href="#builds">Explore the {n(a['publicProjects'])} projects <span aria-hidden="true">↘</span></a><a href="#overview">Professional profile <span aria-hidden="true">↓</span></a></div>
    </div>
    <a class="cr-portrait" href="#character-sheet-top" aria-label="Open Calder’s full character sheet">
      <div class="cr-orbit"><i></i><i></i><i></i></div>
      <div class="cr-portrait-img"><img src="./assets/avatar-cast/cj-operator.png" alt="Calder’s illustrated Hapa character" fetchpriority="high"></div>
      <span>01 / Character sheet ↘</span>
    </a>
  </div>
  <section class="cr-ledger" aria-label="Second Brain activity">
    <header class="cr-spread"><h3>Conversations with AI</h3><a class="cr-code" href="#counting">How we counted ↘</a></header>
    <div class="cr-totals">
      <button data-insight="turns"><strong>{n(t['exchanges'])}</strong>Personal turns<span>{n(t['threads'])} conversations</span></button>
      <button data-insight="turns" data-measure="sentWords"><strong>{n(t['sentWords'])}</strong>Words Calder sent<span>Includes supplied text</span></button>
      <button data-insight="turns" data-measure="replyWords"><strong>{n(t['replyWords'])}</strong>Words AI returned<span>Includes code and updates</span></button>
    </div>
    <div id="cr-chart" class="cr-chart" aria-label="Monthly activity"></div>
    <div class="cr-spread cr-chart-footer"><span id="cr-readout" aria-live="polite">Each turn pairs an input and its replies.</span><button class="cr-code" data-insight="turns">By year &amp; source ↗</button></div>
  </section>
  <div class="cr-track" aria-label="Explore the work behind Hapa">
    <button data-insight="learning"><span>Learning</span><strong>{n(media['transcriptWords'])}</strong><b>Transcript words</b><small>Across {n(media['transcriptItems'])} watched titles</small></button>
    <button data-insight="cards"><span>Memory</span><strong>{n(c['wikiCards'])}</strong><b>Hapa Cards in the wiki</b><small>Plus a separate Turn Card index</small></button>
    <button data-insight="skills"><span>Practice</span><strong>{n(s['personal'])}</strong><b>Skill patterns</b><small>{n(s['crossConversation'])} across multiple conversations</small></button>
    <button data-insight="nodes"><span>Creation</span><strong>{n(a['nodes'])}</strong><b>Mapped nodes</b><small>Distinct tools and services</small></button>
  </div>
  <div id="cr-inspector" aria-live="off">
    <div class="cr-subnav" role="group" aria-label="Choose a record">
      <button data-insight="turns">Turns</button><button data-insight="learning">Learning</button>
      <button data-insight="cards">Cards</button><button data-insight="skills">Skills</button>
      <button data-insight="nodes">Nodes</button><button data-insight="method">Sources</button>
    </div>
    <div id="cr-explain" tabindex="-1"></div>
  </div>
  <noscript><p>One personal turn pairs an input with the visible answer. The full archive includes {n(c['turnCards'])} Turn Cards. Read the <a href="./contributions.json">contribution record</a> and <a href="./github-portfolio.json">project index</a>.</p></noscript>
</section>
<section class="record cr-work" id="builds" aria-labelledby="work-title">
  <div class="cr-eyebrow"><i></i> Hapa · Development history</div>
  <h2 id="work-title">From a request to a working tool</h2>
  <p class="cr-lede">The questions below come from Calder’s conversations. Follow the dates to see what he asked for, then inspect the projects to see what exists.</p>
  <div id="cr-trail"></div>
  <header class="cr-spread cr-project-header"><h3>All {n(a['publicProjects'])} public projects</h3><a href="./github-portfolio.json" class="cr-code">Project data ↗</a></header>
  <p class="cr-lede">Each project has a dated source revision. The <a href="#architecture-timeline">{n(a['chapters'])} design stories</a> explain how decisions crossed projects. Some projects share a story. Others have several.</p>
  <div class="cr-filter">
    <label>Find a project<input type="search" id="cr-search" placeholder="Name, purpose or skill" autocomplete="off"></label>
    <label>Evidence<select id="cr-evidence"><option value="all">All sources</option><option value="requests">Named in a request</option><option value="replies">In replies only</option><option value="source">Project records only</option><option value="release">Release records</option><option value="chapters">In a design story</option></select></label>
    <label>Order<select id="cr-sort"><option value="date">Latest change</option><option value="origin">Earliest repository</option><option value="amount">Most requests</option><option value="name">Project name</option></select></label>
  </div>
  <div class="cr-spread cr-results"><span id="cr-found" role="status"></span><button id="cr-reset" class="cr-code" type="button">Clear filters</button></div>
  <div id="cr-projects"></div>
  <div id="cr-pager" class="cr-spread"></div>
  <div class="cr-next"><a href="#portfolio">Open the portfolio ↗</a><a href="#architecture-timeline">Read the design stories ↗</a><a href="#agent-interface">Use this with an agent ↗</a></div>
</section>"""


def assemble(data_only=False):
    page=(ROOT/'index.html').read_text()
    names=['contributions','github-portfolio','hapa-app-turn-skill-layer','hapa-architecture-timeline',
           'hapa-skill-codex','knowledge-dashboard','hapa-node-map','hapa-ecosystem-inventory',
           'hapa-ecosystem-architect-projection','hapa-node-timeline','hapa-productivity-metrics',
           'agent-discovery','profile','claims','recent-work','character-sheet','build-journal']
    records={n+'.json':json.loads((ROOT/(n+'.json')).read_bytes()) for n in names}
    z=records['contributions.json']
    t=z['conversations']['totals']
    cards=z['cards']
    sk=z['skills']
    rows=records['github-portfolio.json']['projects']
    codex=records['hapa-skill-codex.json']['skills']
    apps=records['hapa-app-turn-skill-layer.json']['entries']
    a=z['ecosystem']
    check(z['schema']=='hapa.founder-contributions/v1','unexpected version')
    ids={r['repoId'] for r in rows}
    check(len(rows)==a['publicProjects']==len(ids) and ids=={x['repoId'] for x in apps if x['repoId']},'repo joins')
    check(all(d['repoId'] in ids for d in z['decisionTrail']),'source missing')
    check(sum(1 for i in rows if i['classification']=='Node')==a['mappedPublicNodes'],'node roles')
    check(len(codex)==sk['archive'] and sum(i['personal']>0 for i in codex)==sk['personal'],'skills')
    check(sum(i['personalThreads']>1 for i in codex)==sk['crossConversation'],'repeated patterns')
    check(len(records['hapa-architecture-timeline.json']['entries'])==a['chapters'],'chapter coverage')
    check(t['exchanges']==cards['personalTurnCards']==t['dated']+t['undated'],'personal cards')
    check(t['sentWords']+t['replyWords']==t['exchangedWords'],'word split')
    for k in ['exchanges','sentWords','replyWords']:
        for cells in (z['calendar'],z['conversations']['channels'].values(),z['conversations']['years'].values()):
            check(sum(x.get(k,0) for x in cells)==t[k],'drift '+k)
        check(sum(z['withinHapa'][group]['totals'][k] for group in
                  ('requests','replyOnly','titleOnly','other'))==t[k],'scope drift')
    snapshot=records['hapa-productivity-metrics.json']['metrics']
    check(a['nodes']==snapshot['verifiedMapNodes']==snapshot['hapaNodes'],'node scope')
    check(a['indexRecords']==snapshot['nodeIndexRecords'],'node index')
    check(a['withChapters']==sum(bool(r['chapters']) for r in rows),'chapter match')
    check(len({r['source'].casefold().rstrip('/') for r in rows})==len(ids),'duplicate repository')
    check(len([r for r in apps if r['repoId']])==len(rows),'duplicate conversation mapping')
    check(z['asOf']==records['profile.json']['updated']==records['agent-discovery.json']['updated'],'edition dates')
    check(all(r['sources'] and all(s.get('scope') and s.get('url','').startswith('https://') for s in r['sources'])
              for r in records['claims.json']['claims']),'statement without attribution')
    check(all(r['proof'].endswith('/commit/'+r['sourceCommit']) and
              re.fullmatch('[0-9a-f]{40}',r['sourceCommit']) and r['source'].startswith('https://github.com/')
              for r in rows),'revision link drift')
    check({r['name'] for r in z['decisionTrail'] if 'name' in r}==set(),'unexpected identity field')
    check(t['exchanges']+z['archive']['otherPairs']==cards['turnCards'],'archive scope')
    check(sk['crossConversation']<=sk['repeatPersonal']<=sk['personal']<=sk['archive'],'skill scopes')
    check(sk['repeatPersonal']==sum(r['personal']>1 for r in codex),'skill repetition')
    check(cards['indexed']==sum(cards[k] for k in ('wikiCards','skillCards','protocolCards','retainedPaths')),'Card libraries')
    check(sum(c['events'] for c in z['learning']['channels'].values())==z['learning']['totals']['events'],'learning events')
    if data_only:
        return encode(records)
    link='<script id="founder-record" type="application/json">'+encode(records)+'</script>'
    loader="""<script>
window.hapaProfile=JSON.parse(document.getElementById('founder-record').textContent)
window.profileSource=function profileSource(name) {
  const key=String(name).replace(/^\\.\\//,'')
  if(Object.hasOwn(window.hapaProfile,key))return Promise.resolve({ok:true,json:async()=>window.hapaProfile[key]})
  if(window.profileHostSource)return window.profileHostSource(key)
  return fetch(name)
}
</script>"""
    page=inject(page,'FOUNDER CONTENT',header(z))
    page=inject(page,'FOUNDER STYLE','<style id="cr-style">\n'+(SCRIPT/'founder.css').read_text()+'</style>')
    page=inject(page,'FOUNDER DATA',link+'\n'+loader)
    page=inject(page,'FOUNDER SCRIPT','<script>\n'+(SCRIPT/'founder.js').read_text()+'</script>')
    page=re.sub(r'(<script type="application/json" id="discovery-data">).*?(</script>)',
                lambda m:m[1]+encode(records['agent-discovery.json'])+m[2],page,flags=re.S)
    page=re.sub(r'(<script type="text/plain" id="llms-txt">).*?(</script>)',
                lambda m:m[1]+(ROOT/'llms.txt').read_text().strip()+m[2],page,flags=re.S)
    numbers={**a, **t, **cards, **sk, **z['learning']['totals']}
    page=re.sub(r'(<(strong|span) data-current="(\w+)">)[\d,]*(</\2>)',
                lambda m:m[1]+number(numbers[m[3]])+m[4],page)
    return page


if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('--check',action='store_true')
    p.add_argument('--verify-data',action='store_true')
    args=p.parse_args()
    path=ROOT/'index.html'
    output=assemble(args.verify_data)
    if args.verify_data:
        print('Verified contribution data',hashlib.sha256(output.encode()).hexdigest())
        raise SystemExit(0)
    if args.check:
        check(path.read_text()==output,'run python3 scripts/assemble-profile.py')
    else:
        path.write_text(output)
    print('Verified contribution data and page',hashlib.sha256(output.encode()).hexdigest())
