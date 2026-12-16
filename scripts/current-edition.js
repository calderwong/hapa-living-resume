/* This archive is a reader of the canonical public edition, never a publisher. */
(() => {
  'use strict';
  const link = document.getElementById('current-resume-source');
  const status = document.getElementById('current-resume-status');
  const counts = document.getElementById('current-resume-counts');
  const panel = document.getElementById('current-resume-panel');
  if (!link || !status || !counts || !panel) return;
  const canonical = new URL(link.href);
  const day = s => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s);
  let inFlight = false;
  async function read() {
    if (inFlight) return;
    inFlight = true;
    counts.replaceChildren();
    status.textContent = 'Checking the current Constellations edition…';
    const signal = new AbortController();
    const timeout = setTimeout(() => signal.abort(), 7500);
    try {
      const response = await fetch(canonical, {
        cache: 'no-cache', credentials: 'omit', redirect: 'error', signal: signal.signal
      });
      if (!response.ok || !response.headers.get('content-type')?.includes('text/html')) throw Error('Public source unavailable');
      const html = await response.text();
      if (html.length > 128000) throw Error('Public source out of scope');
      const doc = new DOMParser().parseFromString(html, 'text/html');
      const state = JSON.parse(doc.querySelector('#hapa-public-state').textContent);
      if (state.schema !== 'hapa.constellations.public-state/1' ||
          !day(state.activity?.through) || !day(state.map?.asOf) || !day(state.daily?.asOf)) throw Error('Unrecognized public edition');
      const summary = doc.querySelector('section[aria-labelledby="public-state-heading"]');
      const notes = doc.querySelector('section[data-hapa-lab-context] dl');
      const lists = [...summary.querySelectorAll('dl')];
      if (lists.length !== 3 || !notes || lists.some(list => !list.querySelector('dt') || !list.querySelector('dd'))) throw Error('Missing counting definitions');
      const output = document.createDocumentFragment();
      function copy(tag, from, into) {
        const node = document.createElement(tag);
        node.textContent = from.textContent;
        into.append(node);
      }
      function copyList(list) {
        const dl = document.createElement('dl');
        for (const row of list.children) {
          if (!['DT','DD'].includes(row.tagName)) throw Error('Unrecognized metric row');
          copy(row.tagName.toLowerCase(), row, dl);
        }
        output.append(dl);
      }
      for (const child of summary.children) {
        if (child.tagName === 'H3') copy('h3', child, output);
        if (child.tagName === 'P') copy('p', child, output);
        if (child.tagName === 'DL') copyList(child);
      }
      copy('h3', {textContent: 'What these figures count'}, output);
      copyList(notes);
      counts.replaceChildren(output);
      const date = new Date().toISOString().slice(0,10);
      const older = Date.parse(date) - Date.parse(state.daily.asOf) > 2 * 86400000;
      status.textContent = 'From the same published page agents read. Human activity through ' + state.activity.through +
        ' UTC; reviewed map dated ' + state.map.asOf + '; ' + (older ? 'last published daily aggregate (not fresh) ' : 'daily aggregate published ') + state.daily.asOf + ' UTC.';
    } catch {
      status.textContent = 'Current figures could not be verified. Use the public data link to retry; the dated archive below is not a fallback for current figures.';
    } finally {
      clearTimeout(timeout);
      inFlight = false;
    }
  }
  panel.addEventListener('toggle', () => { if (panel.open) read(); });
  window.addEventListener('pageshow', event => { if (event.persisted && panel.open) read(); });
})();
