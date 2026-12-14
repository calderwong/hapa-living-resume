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
      <div class="cr-eyebrow"><i aria-hidden="true"></i> Hapa · Contributor record <span>{day}</span></div>
      <h2 id="founder-title">{name.split(' ')[0]} <em>{name.split(' ')[1]}</em></h2>
      <p>As Hapa’s first human contributor, Calder works with AI agents to build tools for writing, games and shared memory. <strong>Second Brain</strong> records the requests and replies behind that work.</p>
      <div class="cr-nav"><a href="#practice">Skills in practice <span aria-hidden="true">↘</span></a><a href="#builds">{n(a['publicProjects'])} public projects <span aria-hidden="true">↓</span></a></div>
    </div>
    <a class="cr-portrait" href="#character-sheet-top" aria-label="Open Calder’s full character sheet">
      <div class="cr-orbit"><i></i><i></i><i></i></div>
      <div class="cr-portrait-img"><img src="./assets/avatar-cast/cj-operator.png" alt="Calder’s illustrated Hapa character" fetchpriority="high"></div>
      <span>Character sheet ↘</span>
    </a>
  </div>
  <section class="cr-ledger" aria-label="Second Brain activity">
    <header class="cr-spread"><h3>Conversations with AI</h3><a class="cr-code" href="#counting">How to read the counts ↘</a></header>
    <div class="cr-totals">
      <button data-insight="turns"><strong>{n(t['exchanges'])}</strong>Personal turns<span>{n(t['threads'])} conversations</span></button>
      <button data-insight="turns" data-measure="sentWords"><strong>{n(t['sentWords'])}</strong>Words Calder sent<span>Includes supplied text</span></button>
      <button data-insight="turns" data-measure="replyWords"><strong>{n(t['replyWords'])}</strong>Words AI returned<span>Includes code and updates</span></button>
    </div>
    <div id="cr-chart" class="cr-chart" aria-label="Monthly activity"></div>
    <div class="cr-spread cr-chart-footer"><span id="cr-readout" aria-live="polite">Each turn pairs an input and its replies.</span><button class="cr-code" data-insight="turns">By year &amp; source ↗</button></div>
  </section>
  <div class="cr-track" aria-label="Explore the work behind Hapa">
    <button data-insight="learning"><span>Learning</span><strong>{n(media['transcriptWords'])}</strong><b>Transcript words</b><small>{n(media['transcriptItems'])} watched titles</small></button>
    <button data-insight="cards"><span>Memory</span><strong>{n(c['wikiCards'])}</strong><b>Hapa Cards in the wiki</b><small>Explore the Card collections</small></button>
    <button data-insight="skills"><span>Practice</span><strong>{n(s['personal'])}</strong><b>Skill patterns</b><small>{n(s['crossConversation'])} recur across conversations</small></button>
    <button data-insight="nodes"><span>Creation</span><strong>{n(a['nodes'])}</strong><b>Mapped nodes</b><small>Distinct tools and services</small></button>
  </div>
  <div id="cr-inspector" aria-live="off" hidden>
    <div class="cr-subnav" role="group" aria-label="Choose a record">
      <button data-insight="turns">Turns</button><button data-insight="learning">Learning</button>
      <button data-insight="cards">Cards</button><button data-insight="skills">Skills</button>
      <button data-insight="nodes">Nodes</button><button data-insight="method">Sources</button><button id="cr-close" aria-label="Close details">Close ×</button>
    </div>
    <div id="cr-explain" tabindex="-1"></div>
  </div>
  <noscript><p>One personal turn pairs an input with the visible answer. The full archive includes {n(c['turnCards'])} Turn Cards. Read the <a href="./contributions.json">contribution record</a> and <a href="./github-portfolio.json">project index</a>.</p></noscript>
</section>
<section class="record cr-work" id="practice" aria-labelledby="practice-title">
  <span id="differentiators"></span>
  <div class="cr-eyebrow"><i></i> Decisions from Second Brain</div>
  <h2 id="practice-title">Skills in practice</h2>
  <div id="cr-trail"></div>
  <noscript><a href="./profile.json">Read the decisions, projects and related books</a></noscript>
</section>
<section class="record cr-work" id="builds" aria-labelledby="work-title">
  <div class="cr-eyebrow"><i></i> Project history</div>
  <h2 id="work-title">{n(a['publicProjects'])} public projects</h2>
  <p class="cr-lede">Open a project for the requests that name it, the skills they involve, and the source or release you can inspect.</p>
  <div class="cr-filter">
    <label>Find a project<input type="search" id="cr-search" placeholder="Name, purpose or skill" autocomplete="off"></label>
    <label>Evidence<select id="cr-evidence"><option value="all">All sources</option><option value="requests">Named in a request</option><option value="replies">In replies only</option><option value="source">Project records only</option><option value="release">Release records</option><option value="chapters">In a design story</option></select></label>
    <label>Order<select id="cr-sort"><option value="date">Latest change</option><option value="origin">Earliest repository</option><option value="amount">Most requests</option><option value="name">Project name</option></select></label>
  </div>
  <div class="cr-spread cr-results"><span id="cr-found" role="status"></span>
    <div class="cr-switch" role="group" aria-label="Project view">
      <button id="cr-list-mode" aria-pressed="true">History</button><button id="cr-grid-mode" aria-pressed="false">Gallery</button>
    </div>
    <button id="cr-reset" class="cr-code" type="button">Clear filters</button>
  </div>
  <div id="cr-projects"></div>
  <div id="cr-gallery-slot"></div>
  <div id="cr-pager" class="cr-spread"></div>
  <div class="cr-next"><a href="#architecture-timeline">{n(a['chapters'])} design stories ↗</a><a href="#build-journal">Build journal ↗</a><a href="./github-portfolio.json">Project data ↗</a></div>
</section>"""


def sheet_counts(z,codex):
    return dict(generatedAt=z['asOf'],turns=z['conversations']['totals']['exchanges'],
                skills=z['skills']['personal'],skillFamilies=len({x['family'] for x in codex if x['personal']}),
                hapaNodes=z['ecosystem']['nodes'],publicProjects=z['ecosystem']['publicProjects'],
                wikiCards=z['cards']['wikiCards'],capabilityBridges=z['skills']['bridges'])


def sync_identity(page,records,codex):
    z=records['contributions.json']
    p=records['profile.json']
    def sync(m):
        content=json.loads(m[2])
        if 'calder-profile-data' in m[1]:
            u=content['profile']
            u['lastUpdated']=z['asOf']
            u['collections']={'portfolio':'Featured project cards. Read every public project in github-portfolio.json.','skills':'Earlier scored topics. Read current personal and archive counts in hapa-skill-codex.json.','practice':'Dated examples and editorial reading links in profile.json.'}
            u['identity']['headline']=p['identity']['headline']
            u['positioning']['summary']=p['positioning']['summary']
            u['snapshot']=dict(asOf=z['asOf'],aiTurns=z['conversations']['totals']['exchanges'],
                sentWords=z['conversations']['totals']['sentWords'],replyWords=z['conversations']['totals']['replyWords'],
                minedSkills=z['skills']['personal'],nodes=z['ecosystem']['nodes'],wikiCards=z['cards']['wikiCards'],
                turnCards=z['cards']['turnCards'],capabilityBridges=z['skills']['bridges'],publicReposMapped=z['ecosystem']['publicProjects'])
        else:
            content['dateModified']=z['asOf']
            content['description']=p['positioning']['summary']
            content['mainEntity']['description']=content['description']
        return m[1]+encode(content)+m[3]
    page=re.sub(r'(<script (?:type="application/ld\+json"|type="application/json" id="calder-profile-data")>)(.+?)(</script>)',sync,page,flags=re.S)
    return re.sub(r'(<time id="edition-date">).*?(</time>)',lambda m:m[1]+z['asOf']+m[2],page)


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
    # Narrative examples are keyed to the dated primary direction, never inferred from position.
    cases=records['profile.json']['practice']['examples']
    requests={(d['repoId'],d['date']) for d in z['decisionTrail']}
    check(len(requests)==len(cases)==len(z['decisionTrail']) and
          requests=={(x['repoId'],x['date']) for x in cases},'review newly dated decisions')
    items={v['id']:v for v in json.loads((ROOT/'public-media-catalog.json').read_bytes())['items']}
    check(len({c['date'] for c in cases})==len(cases),'ambiguous example URL')
    check(len({row['repoId'] for row in rows})==len(rows),'duplicate project')
    check(records['character-sheet.json']['skillFamilies']==sorted({r['family'] for r in codex if r['personal']}),'refresh skill subjects')
    for x in cases:
        check(all(x.get(k) for k in ('skill','example','question','shelf','title')),'missing example field')
        match=next(r for r in apps if r['repoId']==x['repoId'])
        b=x['book']
        check(any(m['label']==x['pattern'] and m['turns']>0 for m in match['leading']) and
              any(m['label']==x['pattern'] and m['personal']>0 for m in codex),'example lost its project evidence')
        check(b['id'] in items and items[b['id']]['category']=='books' and
              all(b[k]==items[b['id']][k] for k in ('title','creator')) and b['title'].startswith(b['short']),
              'reading link changed')
    check(records['character-sheet.json']['sourceWindow']==sheet_counts(z,codex),'character sheet drift')
    page=sync_identity(page,records,codex)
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
    page=inject(page,'FOUNDER STYLE','<style id="cr-style">\n'+(SCRIPT/'founder.css').read_text()+'\n'+(SCRIPT/'evidence.css').read_text()+'</style>')
    page=inject(page,'FOUNDER DATA',link+'\n'+loader)
    page=inject(page,'FOUNDER SCRIPT','<script>\n'+(SCRIPT/'founder.js').read_text()+'\n'+(SCRIPT/'evidence.js').read_text()+'</script>')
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
