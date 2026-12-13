// ---- daily.js ----
// Day to day: runbooks for the common requests, with the console steps and commands for the cloud of the track, and the admin rhythm.
const rbFile = c => ({ az: 'azure-runbooks.md', gcp: 'google-cloud-runbooks.md', aws: 'aws-runbooks.md' })[c];
function runbooksMarkdown(c) {
  const C = CTRY(); const out = ['# 8/24 Elite Cloud Admin Lab: ' + CLOUDS[c].name + ' day-to-day runbooks', '', 'Set for the ' + C.label + ' (' + pick({ az: C.azrN, gcp: C.gcrN, aws: C.awrN }, c) + '). Replace the example names with your own.', ''];
  RUNBOOKS.forEach((r, i) => { out.push('## ' + (i + 1) + '. ' + r.t, '', '_' + r.when + '_', '', '### In the ' + CLOUDS[c].portal, ''); r[c].portal.forEach((s, j) => out.push((j + 1) + '. ' + loc(s))); out.push('', '### On the command line', '', '```', loc(r[c].cli), '```', ''); });
  out.push('## The admin rhythm', ''); pick(RHYTHM, c).forEach(x => { out.push('**' + x[0] + '**', ''); x[1].forEach(t => out.push('- ' + loc(t))); out.push(''); });
  return out.join('\n');
}
VIEWS.daily = () => {
  const c = T0(); const r = RUNBOOKS.find(x => x.id === S.daily.rb) || RUNBOOKS[0]; const st = r[c]; const n = RUNBOOKS.filter(x => rbDoneFor(x, c)).length; const md = runbooksMarkdown(c); const f = rbFile(c);
  return `<div class="page">
    <div class="bhead"><div><h1>Day to day: ${esc(CLOUDS[c].name)}</h1><p class="sub">${RUNBOOKS.length} requests that fill an infrastructure engineer's week, done the safe way in ${esc(CLOUDS[c].name)}: the console steps, then the commands. Practise one, then mark it.</p></div><span class="pill ${n === RUNBOOKS.length ? 'ok' : 'info'}">${n} of ${RUNBOOKS.length} practised</span></div>
    <div class="rbgrid">
      <nav class="panel rblist" aria-label="Runbooks">${RUNBOOKS.map((x, i) => `<button class="${x.id === r.id ? 'on' : ''} ${rbDoneFor(x, c) ? 'done' : ''}" data-a="rbGo" data-k="${x.id}"><span class="mn">${rbDoneFor(x, c) ? '✓' : i + 1}</span><span>${esc(x.t)}</span></button>`).join('')}</nav>
      <section class="panel"><small class="muted">${esc(r.when)}</small><h2 style="margin-top:2px">${esc(r.t)}</h2>
        <h3>In the ${esc(CLOUDS[c].portal)}</h3><ol class="steps rbsteps">${st.portal.map(s => `<li>${esc(loc(s))}</li>`).join('')}</ol>
        ${codeBox('On the command line', loc(st.cli))}
        <div class="row" style="margin-top:12px"><button class="b ${rbDoneFor(r, c) ? '' : 'primary'}" data-a="rbDone">${rbDoneFor(r, c) ? '✓ Practised (click to undo)' : 'Mark as practised'}</button>${RUNBOOKS.indexOf(r) < RUNBOOKS.length - 1 ? `<button class="b" data-a="rbGo" data-k="${RUNBOOKS[RUNBOOKS.indexOf(r) + 1].id}">Next runbook</button>` : ''}</div>
      </section>
    </div>
    <section class="block panel"><h2>The admin rhythm</h2><p class="sub">Around the requests, the checks that keep an estate healthy.</p>
      <div class="rhythm">${PC(RHYTHM).map(x => `<div><b>${esc(x[0])}</b><ul class="notes">${x[1].map(t => `<li>${esc(loc(t))}</li>`).join('')}</ul></div>`).join('')}</div></section>
    <section class="block"><div class="bhead"><div><h2>Take the runbooks with you</h2><p class="sub">All ${RUNBOOKS.length} for ${esc(CLOUDS[c].name)}, as one Markdown file with your country's names.</p></div><div class="row">${canSave(f) ? `<button class="b" data-a="dl" data-f="${f}" data-c="${esc(md)}">Download ${f}</button>` : ''}<button class="b" data-a="copy" data-c="${esc(md)}">${icon('copy')} Copy as Markdown</button></div></div></section>
  </div>`;
};
Object.assign(ACT, {
  rbGo: el => { S.daily.rb = el.dataset.k; render(); },
  rbDone: () => { const r = RUNBOOKS.find(x => x.id === S.daily.rb) || RUNBOOKS[0]; const k = r.id + ':' + T0(); if (S.daily.done[k]) delete S.daily.done[k]; else S.daily.done[k] = true; render(); }
});
