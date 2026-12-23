// Pulls open postings from each company's public hiring feed into data/jobs.json.
import { readFile, writeFile } from 'node:fs/promises';
import { classify, level, areas, cleanPlace, usPerson, payFromText } from './classify.mjs';
import { skillsIn, years, phd } from './skills.mjs';
const root = new URL('../', import.meta.url);
const companies = JSON.parse(await readFile(new URL('data/companies.json', root)));
const previous = await readFile(new URL('data/jobs.json', root), 'utf8').then(JSON.parse, () => ({ jobs: [] }));

async function get(url) {
  for (let i = 0; ; i++) {
    try {
      const r = await fetch(url, { signal: AbortSignal.timeout(30000), headers: { 'user-agent': 'job-board-importer/1.0' } });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      return await r.json();
    } catch (e) { if (i >= 2) throw e; await new Promise(r => setTimeout(r, 1500 * (i + 1))); }
  }
}
const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', ndash: '–', mdash: '—', rsquo: '’', lsquo: '‘', ldquo: '“', rdquo: '”', bull: '•', hellip: '…' };
const decode = s => s.replace(/&(#x?[\da-f]+|\w+);/gi, (m, e) => e[0] === '#' ? String.fromCodePoint(/x/i.test(e[1]) ? parseInt(e.slice(2), 16) : +e.slice(1)) : ENT[e] ?? m);
const plain = h => decode(String(h || '').replace(/<(br|\/p|\/li|\/h\d|\/div)[^>]*>/gi, '\n').replace(/<[^>]+>/g, '')).replace(/[ \t\u00a0]+/g, ' ').replace(/\n\s*\n+/g, '\n').trim();
const EMP = { FullTime: 'Full-time', PartTime: 'Part-time', Contract: 'Contract', Intern: 'Internship', Temporary: 'Temporary' };

const feeds = {
  async ashby(id) {
    const d = await get(`https://api.ashbyhq.com/posting-api/job-board/${id}?includeCompensation=true`);
    return d.jobs.filter(j => j.isListed !== false).map(j => ({
      id: j.id, title: j.title, text: j.descriptionPlain || '', url: j.jobUrl, posted: j.publishedAt,
      places: [j.location, ...(j.secondaryLocations || []).map(l => l.location)].filter(Boolean),
      remote: j.workplaceType ? j.workplaceType === 'Remote' : !!j.isRemote, hybrid: j.workplaceType === 'Hybrid',
      employment: EMP[j.employmentType] || '', payText: j.compensation?.scrapeableCompensationSalarySummary || '' }));
  },
  async greenhouse(id) {
    const d = await get(`https://boards-api.greenhouse.io/v1/boards/${id}/jobs?content=true&pay_transparency=true`);
    return d.jobs.map(j => {
      const p = j.pay_input_ranges?.[0], hi = p && p.max_cents / 100, sym = { USD: '$', GBP: '£', EUR: '€' }[p?.currency_type];
      return { id: String(j.id), title: j.title, text: plain(decode(j.content || '')), url: j.absolute_url, posted: j.first_published || j.updated_at,
        places: (j.location?.name || '').split(/\s*[;|]\s*/).filter(Boolean), employment: '',
        pay: p && sym ? { lo: p.min_cents / 100, hi, per: hi < 500 ? 'hour' : 'year', cur: sym } : null };
    });
  },
  async lever(id) {
    const d = await get(`https://api.lever.co/v0/postings/${id}?mode=json`);
    return d.map(j => ({ id: j.id, title: j.text, url: j.hostedUrl, posted: new Date(j.createdAt).toISOString(),
      text: [j.descriptionPlain, ...(j.lists || []).map(l => `${l.text}\n${plain(l.content)}`), j.additionalPlain].join('\n'),
      places: j.categories?.allLocations?.length ? j.categories.allLocations : [j.categories?.location].filter(Boolean),
      remote: j.workplaceType === 'remote', hybrid: j.workplaceType === 'hybrid', employment: (j.categories?.commitment || '').replace(/full.?time/i, 'Full-time').replace(/part.?time/i, 'Part-time'),
      payText: j.salaryRange?.min ? `$${j.salaryRange.min} - $${j.salaryRange.max}` : '', payCur: j.salaryRange?.currency }));
  },
  async workable(id) {
    const d = await get(`https://apply.workable.com/api/v1/widget/accounts/${id}?details=true`);
    return d.jobs.map(j => ({ id: j.shortcode, title: j.title, text: plain(j.description), url: j.url, posted: j.published_on || j.created_at,
      places: [[j.city, j.country].filter(Boolean).join(', ')].filter(Boolean), remote: !!j.telecommuting, employment: j.employment_type || '' }));
  },
  async smartrecruiters(id) {
    const d = await get(`https://api.smartrecruiters.com/v1/companies/${id}/postings?limit=100`);
    return d.content.map(j => ({ id: j.id, title: j.name, text: '', url: `https://jobs.smartrecruiters.com/${j.company.identifier}/${j.id}`, posted: j.releasedDate,
      places: [j.location?.fullLocation || [j.location?.city, j.location?.country?.toUpperCase()].filter(Boolean).join(', ')].filter(Boolean),
      remote: !!j.location?.remote, hybrid: !!j.location?.hybrid, employment: (j.typeOfEmployment?.label || '') }));
  }
};

const jobs = [], failed = [];
const queue = [...companies];
await Promise.all(Array.from({ length: 14 }, async () => {
  for (let c; (c = queue.shift());) {
    const [ats, id] = c.feed.split('/');
    let raw;
    try { raw = await feeds[ats](id); }
    catch (e) { // keep yesterday's copy of this company rather than dropping it
      const old = previous.jobs.filter(j => j.feed === c.feed); jobs.push(...old); failed.push(`${c.name} (${e.message}), kept ${old.length}`); continue;
    }
    for (const j of raw) {
      if (Date.now() - new Date(j.posted) > 540 * 864e5) continue; // abandoned postings
      const cat = classify(j);
      if (!cat) { if (process.env.DEBUG && cat === undefined) console.log('UNSORTED', c.name, '|', j.title); continue; }
      const usd = !j.payCur || j.payCur === 'USD';
      const stated = j.pay || (usd && payFromText(j.payText)) || null;
      if (stated?.per === 'hour') continue; // hourly work belongs on TrainMachines
      const found = stated || payFromText(j.text), pay = found?.per === 'year' ? found : null;
      const places = [...new Set(j.places.map(cleanPlace).filter(Boolean))];
      jobs.push({ feed: c.feed, id: j.id, company: c.name, title: j.title.replace(/\s+/g, ' ').trim(), cat, level: level(j.title), url: j.url, posted: j.posted.slice(0, 10), places,
        areas: areas(places), work: j.remote || j.places.some(p => /\bremote\b/i.test(p)) || /\bremote\b/i.test(j.title) ? 'Remote' : j.hybrid || j.places.some(p => /hybrid/i.test(p)) ? 'Hybrid' : '',
        pay: pay && { lo: pay.lo, hi: pay.hi, cur: pay.cur }, usPerson: usPerson(j.text), read: (j.text || '').length > 300, skills: skillsIn(j.text), years: years(j.text), phd: phd(j.text) });
    }
  }
}));
if (previous.jobs.length > 40 && jobs.length < previous.jobs.length / 2) {
  console.error(`Only ${jobs.length} jobs, down from ${previous.jobs.length}. Leaving the old data in place.`); process.exit(1);
}
// The same role listed once per city becomes one row with several places.
const merged = new Map();
for (const j of jobs) {
  const k = `${j.company}|${j.title.toLowerCase()}`, m = merged.get(k);
  if (!m) { merged.set(k, { ...j, openings: j.openings || 1 }); continue; }
  m.openings++; m.places = [...new Set([...m.places, ...j.places])]; m.areas = [...new Set([...m.areas, ...j.areas])]; m.pay ||= j.pay; m.work ||= j.work;
  if (j.posted > m.posted) m.posted = j.posted;
}
jobs.splice(0, jobs.length, ...merged.values());
const seen = new Map(previous.jobs.map(j => [`${j.feed}/${j.id}`, j.firstSeen || j.posted])), today = new Date().toISOString().slice(0, 10);
for (const j of jobs) j.firstSeen = seen.get(`${j.feed}/${j.id}`) || (seen.size ? today : j.posted);
jobs.sort((a, b) => b.posted.localeCompare(a.posted) || a.id.localeCompare(b.id));
await writeFile(new URL('data/jobs.json', root), JSON.stringify({ checked: new Date().toISOString(), jobs }, null, 1));
console.log(`${jobs.length} jobs from ${new Set(jobs.map(j => j.company)).size} companies`);
if (failed.length) console.warn('Feeds that failed:\n  ' + failed.join('\n  '));
