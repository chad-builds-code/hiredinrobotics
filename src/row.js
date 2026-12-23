// Job row and pay formatting, used by both the page builder and the browser.
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const link = u => /^https:\/\//.test(u) ? esc(u) : '#';
const k = n => Math.round(n / 1000);
export const pay = p => !p ? '' : `${p.cur}${k(p.lo)}k${p.hi > p.lo ? `–${k(p.hi)}k` : ''}`;
export const day = d => new Date(d + 'T12:00:00Z').toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
export const id = j => `${j.feed}/${j.id}`;
export function row(j, saved) {
  const where = j.places.length > 2 ? `${j.places.slice(0, 2).join('; ')} +${j.places.length - 2}` : j.places.join('; ');
  const tags = [j.featured && 'Featured', j.work && j.work !== 'Remote' && !new RegExp(j.work, 'i').test(where) && j.work, j.level, j.openings > 1 && `${j.openings} openings`, j.usPerson && 'U.S. person rules'].filter(Boolean);
  return `<li class="job${j.featured ? ' featured' : ''}"><a href="${j.featured ? esc(j.url) : link(j.url)}"${j.featured ? '' : ' target="_blank" rel="noopener"'}><b>${esc(j.title)}</b><span class="co">${esc(j.company)}${j.tags?.length ? `<small> · ${j.tags.map(esc).join(', ')}</small>` : ''}</span></a>
<div class="wh">${j.work === 'Remote' ? '<span class="rem">Remote</span>' : ''}${j.work === 'Remote' && /^(remote)?$/i.test(where) ? '' : esc(where || 'Location not listed')}${tags.length ? `<small>${tags.map(esc).join(' · ')}</small>` : ''}</div>
<div class="pay">${pay(j.pay) || '<i>Pay not listed</i>'}</div><time datetime="${esc(j.posted)}">${day(j.posted)}</time>
<button class="save" type="button" data-id="${esc(id(j))}" aria-pressed="${!!saved}" aria-label="Save ${esc(j.title)} at ${esc(j.company)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h12v18l-6-5-6 5z"/></svg></button></li>`;
}
