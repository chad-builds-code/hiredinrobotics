// Paid jobs from data/employer-posts.json. See README for the fields. Expired jobs drop off on their own.
import { esc } from '../src/row.js'; import { CATS, level, areas } from './classify.mjs';
const slug = s => s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const NEED = ['title', 'company', 'cat', 'places', 'country', 'posted', 'until', 'apply', 'description'];
export function toHtml(text) { // blank line = new paragraph, "# " = heading, "- " = bullet
  return text.trim().split(/\n\s*\n/).map(b => { const l = b.split('\n').map(x => x.trim());
    if (l[0].startsWith('# ')) return `<h2>${esc(l[0].slice(2))}</h2>` + (l.length > 1 ? toHtml(l.slice(1).join('\n')) : '');
    return l.every(x => x.startsWith('- ')) ? `<ul>${l.map(x => `<li>${esc(x.slice(2))}</li>`).join('')}</ul>` : `<p>${l.map(esc).join('<br>')}</p>`; }).join('');
}
export function loadPosts(list, today) {
  return list.filter(p => p.until >= today && p.posted <= today).map(p => {
    const miss = NEED.filter(k => !p[k]?.length); if (miss.length) throw new Error(`Employer post "${p.title}" is missing: ${miss.join(', ')}`);
    if (!CATS.some(c => c.key === p.cat)) throw new Error(`Employer post "${p.title}": unknown cat ${p.cat}`);
    if (!/^https:\/\//.test(p.apply)) throw new Error(`Employer post "${p.title}": apply must be an https link`);
    const s = slug(`${p.company} ${p.title}`), html = toHtml(p.description), remote = p.work === 'Remote';
    return { feed: 'employer', id: s, featured: true, openings: 1, company: p.company, title: p.title, cat: p.cat, level: p.level ?? level(p.title), url: `/jobs/${s}/`, apply: p.apply, posted: p.posted, places: p.places, areas: areas(p.places), work: p.work || '', pay: p.pay ? { cur: '$', ...p.pay } : null, tags: [], html,
      schema: () => ({ '@type': 'JobPosting', title: p.title, description: html, datePosted: p.posted, validThrough: `${p.until}T23:59:59Z`, employmentType: 'FULL_TIME', hiringOrganization: { '@type': 'Organization', name: p.company, ...(p.site && { sameAs: p.site }) }, identifier: { '@type': 'PropertyValue', name: p.company, value: s },
        ...(remote ? { jobLocationType: 'TELECOMMUTE', applicantLocationRequirements: { '@type': 'Country', name: p.country } } : { jobLocation: p.places.map(x => { const [city, region] = x.split(/,\s*/); return { '@type': 'Place', address: { '@type': 'PostalAddress', addressLocality: city, ...(region && { addressRegion: region }), addressCountry: p.country } }; }) }),
        ...(p.pay && { baseSalary: { '@type': 'MonetaryAmount', currency: p.currency || 'USD', value: { '@type': 'QuantitativeValue', minValue: p.pay.lo, maxValue: p.pay.hi, unitText: 'YEAR' } } }) }) };
  });
}
