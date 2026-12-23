import { row, id, pay, link } from '/row.js';
const $ = s => document.querySelector(s), form = $('#filters');
const saved = new Set((() => { try { return JSON.parse(localStorage.saved || '[]'); } catch { return []; } })());
const keep = () => { try { localStorage.saved = JSON.stringify([...saved]); } catch {} };
const paint = () => document.querySelectorAll('.save').forEach(b => b.setAttribute('aria-pressed', saved.has(b.dataset.id)));
document.addEventListener('click', e => {
  const b = e.target.closest('.save'); if (!b) return;
  saved.has(b.dataset.id) ? saved.delete(b.dataset.id) : saved.add(b.dataset.id); keep(); paint(); if (form?.saved.checked) draw(true);
});
paint();
let jobs = [], shown = 50, draw = () => {};
if (form) {
  const list = $('#list'), more = $('#more'), count = $('#count'), chips = [...document.querySelectorAll('#cats button')];
  let cat = '', firms = new Set();
  const PAY = { low: h => h <= 150000, mid: h => h > 150000 && h < 200000, high: h => h >= 200000 }, inUS = j => j.areas.includes('us');
  const inArea = (j, a) => a === 'remote' ? j.work === 'Remote' : a === 'remote-us' ? j.work === 'Remote' && inUS(j) : j.areas.includes(a);
  const FIELDS = ['q', 'level', 'area', 'pay', 'sort'];
  const url = new URLSearchParams(location.search);
  FIELDS.forEach(f => { if (url.has(f)) form[f].value = url.get(f); }); FIELDS.slice(1).forEach(f => { if (form[f].selectedIndex < 0) form[f].selectedIndex = 0; });
  cat = chips.some(c => c.dataset.cat === url.get('cat')) ? url.get('cat') : '';
  if (url.has('remote') && !url.has('area')) form.area.value = 'remote'; // links from before Remote moved into Location
  const names = new Set([...form.company.options].map(o => o.value).filter(Boolean)); url.getAll('company').forEach(c => { if (names.has(c)) firms.add(c); });
  const picked = $('#picked'), showFirms = () => {
    form.company.value = ''; form.company.options[0].textContent = firms.size ? 'Add another company' : 'Any company'; picked.hidden = !firms.size;
    picked.replaceChildren(...[...firms].map(c => { const b = document.createElement('button'); b.type = 'button'; b.textContent = c; b.setAttribute('aria-label', `Remove ${c}`); b.addEventListener('click', () => { firms.delete(c); showFirms(); draw(true); (picked.querySelector('button') || form.company).focus(); }); return b; }));
  };
  showFirms();
  draw = reset => {
    if (reset) shown = 50;
    const words = form.q.value.toLowerCase().split(/\s+/).filter(Boolean), inPay = PAY[form.pay.value];
    const base = jobs.filter(j => words.every(w => j.s.includes(w)) && (!form.level.value || j.level === form.level.value || (form.level.value === 'none' && !j.level))
      && (!form.area.value || inArea(j, form.area.value)) && (!firms.size || firms.has(j.company)) && (!inPay || (j.pay?.cur === '$' && inPay(j.pay.hi))) && (!form.saved.checked || saved.has(id(j))));
    const hits = base.filter(j => !cat || j.cat === cat);
    if (form.sort.value === 'pay') hits.sort((a, b) => (b.pay?.cur === '$' ? b.pay.hi : 0) - (a.pay?.cur === '$' ? a.pay.hi : 0));
    chips.forEach(c => { c.setAttribute('aria-pressed', c.dataset.cat === cat); c.querySelector('i').textContent = c.dataset.cat ? base.filter(j => j.cat === c.dataset.cat).length : base.length; });
    list.innerHTML = hits.slice(0, shown).map(j => row(j, saved.has(id(j)))).join('') || `<li class="none"><b>No roles match all of that.</b> ${form.saved.checked && !saved.size ? 'You haven’t saved any roles yet.' : 'Try removing a filter.'} <button type="button" id="clear">Clear filters</button></li>`;
    count.textContent = `${hits.length.toLocaleString('en-US')} ${hits.length === 1 ? 'role' : 'roles'}`;
    more.hidden = hits.length <= shown;
    const p = new URLSearchParams(); FIELDS.forEach(f => { if (form[f].value && form[f].value !== 'new') p.set(f, form[f].value); }); if (cat) p.set('cat', cat); firms.forEach(c => p.append('company', c));
    history.replaceState(null, '', (p.size ? '?' + p : location.pathname) + location.hash);
  };
  const pick = c => { cat = c; draw(true); };
  chips.forEach(c => c.addEventListener('click', () => pick(cat === c.dataset.cat ? '' : c.dataset.cat)));
  form.addEventListener('input', e => { if (e.target === form.company) { if (form.company.value) firms.add(form.company.value); showFirms(); } draw(true); }); form.addEventListener('submit', e => { e.preventDefault(); draw(true); });
  more.addEventListener('click', () => { const n = shown; shown += 50; draw(); list.children[n]?.querySelector('a').focus(); });
  list.addEventListener('click', e => { if (e.target.id === 'clear') { form.reset(); form.q.value = ''; firms.clear(); showFirms(); pick(''); form.q.focus(); } });
  fetch('/jobs.json').then(r => r.ok ? r.json() : Promise.reject()).then(d => {
    jobs = d; jobs.forEach(j => j.s = [j.title, j.company, j.places.join(' '), j.level, j.work, j.about, (j.tags || []).join(' '), j.sk || ''].join(' ').toLowerCase()); draw(true);
    const good = jobs.filter(j => j.pay?.cur === '$' && j.title.length < 46 && !['business', 'product'].includes(j.cat)), b = $('#badge');
    $('#next')?.addEventListener('click', () => {
      const j = good[Math.floor(Math.random() * good.length)]; b.href = j.url;
      b.querySelector('b').textContent = j.title; b.querySelector('span').textContent = j.company; b.querySelector('strong').textContent = pay(j.pay);
      b.classList.remove('swing'); void b.offsetWidth; b.classList.add('swing');
    }); if ($('#next')) $('#next').disabled = false;
  }).catch(() => { count.textContent = 'Search couldn’t load. Refresh to try again.'; });
}
document.querySelectorAll('[data-need]').forEach(a => a.addEventListener('click', () => { $('#need').value = a.dataset.need; }));
document.querySelectorAll('form.send').forEach(f => f.addEventListener('submit', async e => {
  e.preventDefault(); const out = f.querySelector('output'), b = f.querySelector('button');
  if (!f.dataset.to) { out.textContent = 'This form isn’t connected yet, so nothing was sent.'; return; }
  b.disabled = true; out.textContent = 'Sending…';
  try {
    const r = await fetch(`https://formsubmit.co/ajax/${f.dataset.to}`, { method: 'POST', headers: { accept: 'application/json' }, body: new FormData(f) });
    const d = await r.json(); if (!r.ok || String(d.success) !== 'true') throw 0;
    f.reset(); out.textContent = 'Sent. We’ll reply by email.';
  } catch { out.textContent = 'That didn’t send. Your answers are still here, so please try again.'; }
  b.disabled = false;
}));
