# hiredinrobotics.com

A static board of full-time professional robotics roles. No dependencies; needs Node 21 or later.

- `npm run refresh` pulls live jobs and rebuilds the site into `dist/`
- `npm run serve` shows it at http://localhost:4174
- `npm test` checks the role filter

## Changing things

- **Add a company:** a line in `data/companies.json`. `feed` is `greenhouse/…`, `ashby/…`, `lever/…`, `workable/…` or `smartrecruiters/…`, then the name in its careers URL.
- **Which roles qualify, disciplines and places:** `scripts/classify.mjs`. Run `DEBUG=1 npm run fetch` to see titles it couldn't sort.
- **Pages and text:** `scripts/build.mjs`. **Look:** `src/site.css`. **Robot arm:** `src/arm.svg`.
- **Forms:** set `forms` in `site.config.json` to the address that should receive them (through FormSubmit, which first emails you a link to confirm). Until then, forms say they aren't connected.
- **Contact address on the privacy page:** `contact` in `site.config.json`.

`.github/workflows/daily.yml` refreshes and deploys to GitHub Pages every day once this is in a repository with Pages turned on.
If a company's feed fails, its previous jobs stay. If the total halves, the run stops.
