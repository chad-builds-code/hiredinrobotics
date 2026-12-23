# hiredinrobotics.com

A static board of full-time professional robotics roles. No dependencies; needs Node 21 or later.

- `npm run refresh` pulls live jobs and rebuilds the site into `dist/`
- `npm run serve` shows it at http://localhost:4174
- `npm test` checks the role filter

## Adding a paid job

Add an entry to `data/employer-posts.json` and push to `main`. It appears at the top of the board, gets its own page with Google job markup, and disappears after `until`.

```json
{ "title": "Controls Engineer", "company": "Acme Robotics", "site": "https://acme.example", "cat": "controls",
  "places": ["Boston, MA"], "country": "US", "work": "Hybrid", "pay": { "lo": 150000, "hi": 200000 },
  "posted": "2026-12-23", "until": "2027-01-22", "apply": "https://acme.example/jobs/1",
  "description": "# The job\n\nWhat they will do.\n\n- First duty\n- Second duty" }
```

`cat` is one of: learning, autonomy, controls, software, electrical, mechanical, systems, make, field, product, business. Use the employer's full description: Google requires it.

## Changing things

- **Add a company:** a line in `data/companies.json`. `feed` is `greenhouse/…`, `ashby/…`, `lever/…`, `workable/…` or `smartrecruiters/…`, then the name in its careers URL.
- **Which roles qualify, disciplines and places:** `scripts/classify.mjs`. Run `DEBUG=1 npm run fetch` to see titles it couldn't sort.
- **Pages and text:** `scripts/build.mjs`. **Look:** `src/site.css`. **Robot arm:** `src/arm.svg`.
- **Forms:** set `forms` in `site.config.json` to the address that should receive them (through FormSubmit, which first emails you a link to confirm). Until then, forms say they aren't connected.
- **Contact address on the privacy page:** `contact` in `site.config.json`.

`.github/workflows/daily.yml` refreshes and deploys to GitHub Pages every day once this is in a repository with Pages turned on.
If a company's feed fails, its previous jobs stay. If the total halves, the run stops.

`scripts/indexnow.mjs` tells Bing and other IndexNow search engines about the pages after each deploy. `googleVerification` in `site.config.json` holds a Search Console code if you verify that way.
