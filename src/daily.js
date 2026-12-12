// ---- daily.js ----
// Day to day: runbooks for the common requests, with console steps and commands for each cloud, and the admin rhythm.
function runbooksMarkdown() {
  const C = CTRY(); const out = ['# 8/24 Elite Multi-Cloud Admin Lab: day-to-day runbooks', '', 'Set for ' + C.label + ' (' + C.azrN + ', ' + C.gcrN + ', ' + C.awrN + '). Replace the example names with your own.', ''];
  RUNBOOKS.forEach((r, i) => { out.push('## ' + (i + 1) + '. ' + r.t, '', '_' + r.when + '_', ''); trClouds().forEach(c => { out.push('### ' + CLOUDS[c].long, ''); r[c].portal.forEach((s, j) => out.push((j + 1) + '. ' + loc(s))); out.push('', '```', loc(r[c].cli), '```', ''); }); });
  out.push('## The admin rhythm', ''); RHYTHM.forEach(x => { out.push('**' + x[0] + '**', ''); x[1].forEach(t => out.push('- ' + t)); out.push(''); });
  return out.join('\n');
}
VIEWS.daily = () => {
  const r = RUNBOOKS.find(x => x.id === S.daily.rb) || RUNBOOKS[0]; const c = trk() || (CLOUDS[S.daily.cloud] && S.daily.cloud !== 'entra' ? S.daily.cloud : 'az'); const st = r[c]; const n = RUNBOOKS.filter(x => rbDoneFor(x, c)).length; const md = runbooksMarkdown();
  return `<div class="page">
    <div class="bhead"><div><h1>Day to day</h1><p class="sub">Ten requests that fill an infrastructure engineer's week, done the safe way${trk() ? ' in ' + esc(CLOUDS[trk()].name) : ' in each cloud'}: the console steps, then the commands. Practise one, then mark it.</p></div><span class="pill ${n === RUNBOOKS.length ? 'ok' : 'info'}">${n} of ${RUNBOOKS.length} practised</span></div>
    <div class="rbgrid">
      <nav class="panel rblist" aria-label="Runbooks">${RUNBOOKS.map((x, i) => `<button class="${x.id === r.id ? 'on' : ''} ${rbDoneFor(x, c) ? 'done' : ''}" data-a="rbGo" data-k="${x.id}"><span class="mn">${rbDoneFor(x, c) ? '✓' : i + 1}</span><span>${esc(x.t)}</span></button>`).join('')}</nav>
      <section class="panel"><small class="muted">${esc(r.when)}</small><h2 style="margin-top:2px">${esc(r.t)}</h2>
        <div class="seg" role="group" aria-label="Cloud">${trClouds().map(k => `<button class="${c === k ? 'on' : ''}" data-a="rbCloud" data-c="${k}"><span class="pdot ${k}"></span> ${CLOUDS[k].name}</button>`).join('')}</div>
        <h3>In the ${esc(CLOUDS[c].portal)}</h3><ol class="steps rbsteps">${st.portal.map(s => `<li>${esc(loc(s))}</li>`).join('')}</ol>
        ${codeBox('On the command line', loc(st.cli))}
        <div class="row" style="margin-top:12px"><button class="b ${rbDoneFor(r, c) ? '' : 'primary'}" data-a="rbDone">${rbDoneFor(r, c) ? '✓ Practised (click to undo)' : 'Mark as practised'}</button>${RUNBOOKS.indexOf(r) < RUNBOOKS.length - 1 ? `<button class="b" data-a="rbGo" data-k="${RUNBOOKS[RUNBOOKS.indexOf(r) + 1].id}">Next runbook</button>` : ''}</div>
      </section>
    </div>
    <section class="block panel"><h2>The admin rhythm</h2><p class="sub">Around the requests, the checks that keep an estate healthy.</p>
      <div class="rhythm">${RHYTHM.map(x => `<div><b>${esc(x[0])}</b><ul class="notes">${x[1].map(t => `<li>${esc(t)}</li>`).join('')}</ul></div>`).join('')}</div></section>
    <section class="block"><div class="bhead"><div><h2>Take the runbooks with you</h2><p class="sub">All ten, for all three clouds, as one Markdown file with your country's names.</p></div><div class="row">${canSave('multicloud-runbooks.md') ? `<button class="b" data-a="dl" data-f="multicloud-runbooks.md" data-c="${esc(md)}">Download multicloud-runbooks.md</button>` : ''}<button class="b" data-a="copy" data-c="${esc(md)}">${icon('copy')} Copy as Markdown</button></div></div></section>
  </div>`;
};
Object.assign(ACT, {
  rbGo: el => { S.daily.rb = el.dataset.k; render(); },
  rbCloud: el => { S.daily.cloud = el.dataset.c; render(); },
  rbDone: () => {
    const r = RUNBOOKS.find(x => x.id === S.daily.rb) || RUNBOOKS[0]; const t = trk(); const D = S.daily.done;
    if (!t) { // no track, or all three: one tick covers every cloud
      const c = CLOUDS[S.daily.cloud] && S.daily.cloud !== 'entra' ? S.daily.cloud : 'az';
      if (rbDoneFor(r, c)) { delete D[r.id]; CLOUD_ORDER.forEach(x => { delete D[r.id + ':' + x]; }); } else D[r.id] = true;
    } else if (rbDoneFor(r, t)) { // in a track, undo only this cloud
      if (D[r.id]) { delete D[r.id]; CLOUD_ORDER.filter(x => x !== t).forEach(x => { D[r.id + ':' + x] = true; }); }
      delete D[r.id + ':' + t];
    } else D[r.id + ':' + t] = true;
    render();
  }
});
