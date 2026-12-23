import test from 'node:test'; import assert from 'node:assert/strict'; import { loadPosts, toHtml } from './posts.mjs';
const p = { title: 'Controls Engineer', company: 'Acme', cat: 'controls', places: ['Boston, MA'], country: 'US', posted: '2026-12-01', until: '2026-12-31', apply: 'https://acme.test/1', pay: { lo: 150000, hi: 200000 }, description: '# The job\nBuild <robots>\n\n- One\n- Two' };
test('paid posts', () => {
  const [j] = loadPosts([p], '2026-12-22'); assert.equal(j.url, '/jobs/acme-controls-engineer/'); const s = j.schema();
  for (const k of ['title', 'description', 'datePosted', 'hiringOrganization', 'jobLocation', 'validThrough']) assert.ok(s[k], k);
  assert.equal(loadPosts([p], '2027-01-01').length, 0, 'expired posts drop off');
  assert.throws(() => loadPosts([{ ...p, description: '' }], '2026-12-22'), /missing: description/);
  assert.equal(toHtml(p.description), '<h2>The job</h2><p>Build &lt;robots&gt;</p><ul><li>One</li><li>Two</li></ul>');
});
