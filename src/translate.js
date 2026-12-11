// ---- translate.js ----
// The three dialects: a side-by-side phrasebook and flashcards drawn from it.
const TR_COL = { az: 1, gcp: 2, aws: 3 };
function trNew() {
  const r = Math.floor(Math.random() * ROSETTA.length); const pair = [['az', 'gcp'], ['az', 'aws'], ['gcp', 'az'], ['gcp', 'aws'], ['aws', 'az'], ['aws', 'gcp']][Math.floor(Math.random() * 6)];
  const pool = ROSETTA.map((x, i) => i).filter(i => i !== r).sort(() => Math.random() - 0.5).slice(0, 3);
  const opts = pool.concat([r]).sort(() => Math.random() - 0.5);
  return { r, a: pair[0], b: pair[1], opts, pick: null };
}
VIEWS.translate = () => {
  const q = (S.tr.q || '').toLowerCase(); const rows = ROSETTA.filter(r => !q || r.join(' ').toLowerCase().indexOf(q) >= 0);
  if (!S.tr.fc || !ROSETTA[S.tr.fc.r]) S.tr.fc = trNew(); const fc = S.tr.fc; const row = ROSETTA[fc.r];
  const hl = c => S.tr.cloud === c ? 'hl' : '';
  return `<div class="page">
    <div class="bhead"><div><h1>Translate: one idea, three names</h1><p class="sub">If you know one cloud, you know more of the other two than you think. The same jobs, three dialects. Search the phrasebook, then test yourself.</p></div><span class="pill ${S.done.translate ? 'ok' : 'info'}">${S.tr.fcRight || 0} right of ${S.tr.fcSeen || 0}${S.done.translate ? ', done' : ': 10 right to finish'}</span></div>
    <section class="block panel"><div class="bhead"><h2>Flashcard</h2><button class="b sm" data-a="trNext">New card</button></div>
      <p class="lede" style="font-size:17px">In ${CLOUDS[fc.a].name} it is <b>${esc(row[TR_COL[fc.a]])}</b>. What is it called in ${CLOUDS[fc.b].name}?</p>
      <div class="quiz">${fc.opts.map(i => `<button class="qo ${fc.pick != null ? (i === fc.r ? 'right' : i === fc.pick ? 'wrong' : '') : ''}" data-a="trPick" data-i="${i}" ${fc.pick != null ? 'disabled' : ''}>${esc(ROSETTA[i][TR_COL[fc.b]])}</button>`).join('')}</div>
      ${fc.pick != null ? `<p class="why"><b>${fc.pick === fc.r ? 'Right.' : 'Not quite.'}</b> ${esc(row[0])}: ${CLOUD_ORDER.map(c => CLOUDS[c].name + ', ' + row[TR_COL[c]]).join('; ')}. In plain words: ${esc(row[4].toLowerCase())}.</p><button class="b sm primary" data-a="trNext">Next card</button>` : ''}
    </section>
    <section class="block"><div class="bhead"><h2>The phrasebook</h2><div class="filters"><input id="trQ" data-b="tr.q" value="${esc(S.tr.q || '')}" placeholder="Search, for example: delete, key, bucket" aria-label="Search the phrasebook" style="width:240px"><div class="seg">${[['all', 'All'], ['az', 'Azure'], ['gcp', 'Google Cloud'], ['aws', 'AWS']].map(([k, l]) => `<button class="${S.tr.cloud === k ? 'on' : ''}" data-a="trCloud" data-c="${k}">${l}</button>`).join('')}</div></div></div>
      <div class="scroll"><table class="rosetta"><thead><tr><th>The idea</th><th class="${hl('az')}">${cloudChip('az')}</th><th class="${hl('gcp')}">${cloudChip('gcp')}</th><th class="${hl('aws')}">${cloudChip('aws')}</th><th>In plain words</th></tr></thead>
      <tbody>${rows.map(r => `<tr><td><b>${esc(r[0])}</b></td><td class="${hl('az')}">${esc(r[1])}</td><td class="${hl('gcp')}">${esc(r[2])}</td><td class="${hl('aws')}">${esc(r[3])}</td><td class="muted">${esc(r[4])}</td></tr>`).join('') || '<tr><td colspan="5" class="muted">Nothing matches. Try a shorter word.</td></tr>'}</tbody></table></div>
      <p class="small muted">The ideas line up; the details do not always. For example, Azure has no separate "folder" level and Google Cloud has no "resource group": labels and projects do that job.</p></section>
  </div>`;
};
Object.assign(ACT, {
  trNext: () => { S.tr.fc = trNew(); render(); },
  trPick: el => { const fc = S.tr.fc; if (fc.pick != null) return; fc.pick = +el.dataset.i; S.tr.fcSeen = (S.tr.fcSeen || 0) + 1; if (fc.pick === fc.r) S.tr.fcRight = (S.tr.fcRight || 0) + 1; if ((S.tr.fcRight || 0) >= 10 && !S.done.translate) { S.done.translate = true; toast('Ten right: Translate done.'); } render(); },
  trCloud: el => { S.tr.cloud = el.dataset.c; render(); }
});
let trT = null;
ON_INPUT.push(el => { if (el.id === 'trQ') { S.tr.q = el.value; clearTimeout(trT); trT = setTimeout(render, 250); return true; } return false; });
