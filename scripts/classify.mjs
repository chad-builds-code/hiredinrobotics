// Decides whether a posting is a full-time professional role, and which discipline it belongs to.
export const CATS = [
  { key: 'learning', slug: 'robot-learning', name: 'Robot learning and AI', short: 'Robot learning' },
  { key: 'autonomy', slug: 'perception-autonomy', name: 'Perception and autonomy', short: 'Autonomy' },
  { key: 'controls', slug: 'controls-robotics', name: 'Controls and robotics', short: 'Controls' },
  { key: 'software', slug: 'software', name: 'Software and infrastructure', short: 'Software' },
  { key: 'electrical', slug: 'electrical-embedded', name: 'Electrical and embedded', short: 'Electrical' },
  { key: 'mechanical', slug: 'mechanical', name: 'Mechanical and hardware', short: 'Mechanical' },
  { key: 'systems', slug: 'systems-test-safety', name: 'Systems, test and safety', short: 'Systems and test' },
  { key: 'make', slug: 'manufacturing', name: 'Manufacturing and supply chain', short: 'Manufacturing' },
  { key: 'field', slug: 'deployment', name: 'Deployment and field engineering', short: 'Deployment' },
  { key: 'product', slug: 'product-programs', name: 'Product, programs and design', short: 'Product' },
  { key: 'business', slug: 'business', name: 'Business and operations', short: 'Business' },
];
// Internships, contract, part-time and hourly floor work are left out.
const NOT_FULL_TIME = /\bintern(ship)?s?\b|co-?op\b|working student|werkstudent|praktik|stagiaire|\bstage\b|apprentic|part[- ]time|contract(or)?\b(?! (manager|administrat|specialist|counsel))|temporary|\btemp\b|seasonal|fixed[- ]term|freelance|thesis|\bresiden(t|cy)\b|per diem|\bMO\b temp/i;
const FLOOR = /technician|\boperators?\b|assembler|machinist|\bdriver\b|\bpilot\b(?!.*(engineer|program|manager))|warehouse associate|material handler|janitor|welder|fabricator|electrician|mechanic\b|assistant\b(?!.*(executive|to the))|receptionist|data collect|annotat|label(l)?er|teleop\w* (specialist|associate)|vehicle (specialist|associate)|remote assistan|housekeep|\bcook\b|chef de|test specialist|shift (lead|supervisor)|(night|day|swing|1st|2nd|3rd|weekend) shift|(set team|fleet|robot delivery|delivery|environment|field) specialist|support associate|team specialist|flight crew|installer|techniker|mechatroniker|monteur|elektr(oniker|iker)/i;
const NOT_A_JOB = /don.?t see|something else|speculative|opportunistic|open application|general (application|interest)|future (opportunit|opening|founder)|talent (pool|community|network)|initiativbewerbung|dream job|join our/i;
const R = [
  ['make', /sourcing|procurement|suppl(y|ier)|buyer|production planner/i],
  ['mechanical', /product design engineer/i],
  ['software', /site reliability|\bSRE\b|full[- ]?stack|cloud infrastructure/i],
  ['business', /recruit|\bsourcer\b|talent|\bcounsel\b|\blegal\b|account(ant|ing)|\bfinanc|payroll|\bFP&A|\btax\b|controller\b(?!.*engineer)|people (ops|operations|partner)|\bHR\b|human resources|marketing|communications|\bsales\b(?! engineer)|account (executive|manager|director)|business development|partnerships?|chief of staff|executive assistant|office manager|customer success|customer experience|public (policy|affairs)|government (affairs|relations)|strategic finance|revenue|growth\b(?!.*engineer)|go-to-market|\bGTM\b|workplace|community|billing|investor/i],
  ['product', /product (manager|management|lead|owner|marketing|design|operations)|(program|project|programme) (manager|management|lead|director)|\bTPM\b|head of product|director,? product|\bVP,? product|\bUX\b|\bUI\b.*design|industrial design|designer\b(?!.*(mechanical|electrical|PCB|harness|circuit))|user research|technical writer|video editor|creative|artist|technical artist|scrum/i],
  ['field', /deploy|field (robotics|application|service|engineer|operations)|solutions? (engineer|architect)|applications? engineer|sales engineer|implementation|integration engineer.*(customer|site|field)|customer (engineer|projects)|commissioning|site (engineer|manager|lead|superintendent)|technical support|support engineer|fleet (operations|manager)|launch (manager|lead)|site launch|servicetechnik/i],
  ['learning', /robot learning|machine learning|\bML\b|\bAI\b|\bLLM|deep learning|reinforcement|\bRL\b|foundation model|world model|\bVLA\b|research (scientist|engineer)|applied scientist|embodied|imitation|pre-?train|post-?train|data scien|\bMLOps\b|generative|scientist|researcher|member of technical staff.*(model|learning)/i],
  ['autonomy', /percept|autonom|\bSLAM\b|locali[sz]ation|mapping|navigation|path planning|motion planning|(?<!(production|supply|material|materials|demand|capacity|strategy &|strategy and|event|workforce) )\bplann(er|ing)\b(?!.*(production|supply|material|demand|capacity|financ|fleet operations))|prediction|computer vision|\bvision\b|sensor fusion|state estimation|\bGNC\b|guidance|behaviou?r|calibration|tracking|lidar|radar/i],
  ['controls', /control(s)?\b(?!.*(document|quality|inventory|configuration|cost|export|project))|manipulation|locomotion|grasp|motion\b|kinematic|dynamics\b|robotics? (software |systems? )?(engineer|developer|architect)|roboticist|robotik|whole[- ]body|teleop|haptic|PLC\b|automation engineer/i],
  ['electrical', /electrical|electronic|embedded|firmware|\bPCB\b|\bEE\b|FPGA|\bASIC\b|power (systems|electronics)|motor (drive|control)|harness|battery|\bRF\b|analog|silicon|signal integrity|avionics|\bBSP\b|kernel/i],
  ['systems', /\btest\b|\bverification|validation|\bV&V\b|\bQA\b|\bSDET\b|systems? (engineer|integration|safety|architect)|safety|reliability engineer(?!.*site)|homologation|certification|airworth|regulatory|compliance|quality (engineer|assurance)|simulation|hardware.in.the.loop|\bHIL\b|human factors/i],
  ['make', /manufactur|production|supply chain|supplier|sourcing|procure|buyer|\bNPI\b|new product introduction|process engineer|industrial engineer|quality|logistics|materials? (planner|manager|program)|inventory|planner|tooling|factory|commodity|assembly|DFM|configuration manage/i],
  ['mechanical', /mechanical|actuator|mechatronic|hardware|\bCAD\b|\bstructur|thermal|aerodynam|aero\b|propulsion|gear|\bdesign engineer|design release|composite|\bFEA\b|materials|konstrukt|m[ée]canique|optical|optics|acoust|end.effector|hand engineer|\bbody\b/i],
  ['software', /software|developer|back-?end|front-?end|full-?stack|\bSWE\b|platform|infrastructure|\bcloud\b|devops|\bSRE\b|site reliability|data engineer|security|\bIT\b|web|android|\biOS\b|mobile|network|compiler|\bGPU\b|graphics|\bC\+\+|\bRust\b|python|analytics|\bdata\b|database|tools\b|release engineer|middleware|technical staff/i],
  ['business', /operations|\bstrateg|analyst|general manager|director|head of|\bVP\b|vice president|\bchief\b|manager|administrator|specialist|coordinator|associate|events|partner/i],
  ['mechanical', /\bengineer/i],
];
export function classify({ title, text = '', employment = '' }) {
  const t = title.replace(/\s+/g, ' ').trim();
  if (NOT_FULL_TIME.test(t) || NOT_A_JOB.test(t)) return null;
  if (employment && /part|contract|intern|temp|freelance|student/i.test(employment)) return null;
  if (FLOOR.test(t) && !/engineer(?!ing tech)|manager|director|scientist|software/i.test(t)) return null;
  if (/engineering tech/i.test(t)) return null;
  // Software titles that name a business tool are still software.
  if (/\bsoftware\b.*engineer/i.test(t) && !['learning', 'autonomy', 'controls', 'electrical'].some(k => R.find(r => r[0] === k)[1].test(t)) && !/\btest\b|simulation|deploy/i.test(t)) return 'software';
  for (const [k, re] of R) if (re.test(t)) return k;
  return undefined;
}
export function level(t) {
  if (/\b(director|head of|vp|vice president|chief (?!of staff|engineer)\w+ officer|general manager|C[TEFOP]O)\b/i.test(t)) return 'Director and up';
  if (/\bmanager\b/i.test(t) && /engineering manager|manager,? .*engineering|software .*manager|manager, (software|hardware|perception|autonomy|controls)|hardware.*manager/i.test(t)) return 'Manager';
  if (/\b(staff|principal|distinguished|fellow)\b/i.test(t) && !/chief of staff|technical staff/i.test(t)) return 'Staff and principal';
  if (/\b(senior|sr|lead|expert)\b/i.test(t)) return 'Senior and lead';
  if (/new ?grad|entry[- ]level|\bjunior\b|\bjr\b|early career|university grad|graduate\b|\bassociate\b(?! director)/i.test(t)) return 'Entry level';
  return '';
}
const US = /\b(AL|AK|AZ|AR|CA|CO|CT|DE|FL|GA|HI|ID|IL|IN|IA|KS|KY|LA|ME|MD|MA|MI|MN|MS|MO|MT|NE|NV|NH|NJ|NM|NY|NC|ND|OH|OK|OR|PA|RI|SC|SD|TN|TX|UT|VT|VA|WA|WV|WI|WY|DC|US|USA)\b|United States|California|Texas|Washington|Massachusetts|New York|Michigan|Ohio|Colorado|Pennsylvania|Virginia|Arizona|Nevada|Georgia|Florida|San Francisco|\bNYC\b|\bSF\b|Boston|Pittsburgh|Austin|Seattle|Bay Area|Palo Alto|Mountain View|San Mateo|Fremont|Los Angeles|Dallas|Houston|Atlanta|Phoenix|Detroit|Ann Arbor/;
export const AREAS = [
  { key: 'bay', slug: 'bay-area', name: 'San Francisco Bay Area', re: /San Francisco|\bSF\b|Bay Area|Palo Alto|Mountain View|San Mateo|Fremont|San Jose|Sunnyvale|Santa Clara|Menlo Park|Redwood City|San Carlos|Foster City|Milpitas|Berkeley|Oakland|Hayward|Alameda|Burlingame|Emeryville|Cupertino|Newark, CA|Half Moon Bay|Pleasanton|Livermore|Union City, CA|Belmont, CA|Los Gatos|Campbell, CA|Richmond, CA/i },
  { key: 'la', slug: 'los-angeles', name: 'Los Angeles', re: /Los Angeles|\bLA\b(?!,)|El Segundo|Torrance|Costa Mesa|Hawthorne|Long Beach|Santa Monica|Culver City|Chatsworth|Irvine|Pasadena|Burbank|Venice, CA/i },
  { key: 'boston', slug: 'boston', name: 'Boston', re: /Boston|Cambridge, MA|Cambridge, Mass|Waltham|Charlestown|Somerville|Wilmington, MA|Bedford, MA|Watertown, MA|Woburn|Burlington, MA|Massachusetts/i },
  { key: 'nyc', slug: 'new-york', name: 'New York', re: /New York|\bNYC\b|Brooklyn|Glen Cove|Manhattan|Long Island/i },
  { key: 'pgh', slug: 'pittsburgh', name: 'Pittsburgh', re: /Pittsburgh/i },
  { key: 'tx', slug: 'texas', name: 'Texas', re: /Texas|\bTX\b|Austin|Dallas|Houston|Fort Worth/i },
  { key: 'sea', slug: 'seattle', name: 'Seattle', re: /Seattle|Redmond|Bellevue|Kirkland|Bothell|, WA\b/i },
  { key: 'mi', slug: 'michigan', name: 'Michigan', re: /Michigan|, MI\b|Ann Arbor|Detroit/i },
  { key: 'uk', slug: 'uk', name: 'United Kingdom', re: /London|United Kingdom|\bUK\b|Oxford|Bristol(?!,? (RI|CT|PA))|Cambridge, (UK|Eng)|England/i },
  { key: 'eu', slug: 'europe', name: 'Europe', re: /Germany|Munich|München|Berlin|Stuttgart|Z[uü]rich|Switzerland|Paris|France|Amsterdam|Netherlands|Norway|Moss\b|Oslo|Spain|Barcelona|Madrid|Italy|Poland|Warsaw|Lisbon|Portugal|Sweden|Stockholm|Denmark|Copenhagen|Finland|Austria|Vienna|Belgrade|Serbia|Europe|Ireland|Dublin|Belgium/i },
  { key: 'ca', slug: 'canada', name: 'Canada', re: /Canada|Toronto|Vancouver|Montr[eé]al|Ontario|, (ON|BC|QC)\b/i },
];
export const areas = places => { const s = places.join(' ; '), out = AREAS.filter(a => a.re.test(s)).map(a => a.key); if (US.test(s)) out.push('us'); return out; };
export const cleanPlace = p => { const s = String(p).replace(/^(US|UK),\s+(.+)$/i, (m, c, r) => /^UK$/i.test(c) ? `${r}, UK` : r).replace(/^(hybrid|on-?site)\s*[-–:]\s*/i, '').replace(/,\s*(US|U\.S\.)$/i, '').replace(/,\s*Nevada$/, ', NV').replace(/,\s*Georgia$/, ', GA').replace(/,\s*United Kingdom$/, ', UK').replace(/\s*[-–(]\s*(on-?site|hybrid|in-?office|in-person|HQ)\s*\)?\s*$/i, '').replace(/,? (United States( of America)?|USA)$/i, '').replace(/,\s*California$/, ', CA').replace(/,\s*Texas$/, ', TX').replace(/,\s*Massachusetts$/, ', MA').replace(/,\s*Pennsylvania$/, ', PA').replace(/,\s*Ohio$/, ', OH').replace(/,\s*Michigan$/, ', MI').replace(/,\s*Washington$/, ', WA').replace(/,\s*New York$/, ', NY').replace(/,\s*Arizona$/, ', AZ').replace(/,\s*Colorado$/, ', CO').trim(); return /^(customer site|n\/a|tbd|hybrid|on-?site)$/i.test(s) ? '' : s; };
export const usPerson = (t = '') => /\bITAR\b|must be (a |an )?U\.?S\.? (person|citizen)|U\.?S\.? citizenship (is )?required|require[sd]?[^.\n]{0,40}U\.?S\.? citizen/i.test(t);

const num = x => +x.replace(/[,\s]/g, '') ;
export function payFromText(text = '') {
  const re = /([$€£])\s?(\d[\d,]*(?:\.\d+)?)\s?(k)?\s*(?:USD|CAD|per hour|\/\s?(?:hr|hour))?\s*(?:-|–|—|to|and)\s*(?:[$€£])\s?(\d[\d,]*(?:\.\d+)?)\s?(k)?([^\n]{0,40})/gi;
  for (const m of text.matchAll(re)) {
    let lo = num(m[2]) * (m[3] || m[5] ? 1000 : 1), hi = num(m[4]) * (m[5] || m[3] ? 1000 : 1);
    if (m[3] === undefined && m[5] && num(m[2]) > 1000) lo = num(m[2]);
    if (hi < lo) continue;
    const cur = m[1] === '$' && /CAD|CA\$/.test(text.slice(m.index - 12, m.index) + m[0]) ? 'CA$' : m[1];
    if (lo >= 8 && hi <= 300) return { lo, hi, per: 'hour', cur };
    if (lo >= 20000 && hi <= 900000) return { lo, hi, per: 'year', cur };
  }
  const one = text.match(/([$€£])\s?(\d{2,3}(?:\.\d+)?)\s?(?:USD\s?)?(?:per hour|\/\s?(?:hr|hour)|an hour)([^\n]{0,20})/i);
  if (one && +one[2] >= 8) {
    const before = text.slice(Math.max(0, one.index - 24), one.index);
    const pre = /up to\s*$/i.test(before) ? 'Up to ' : /(starts at|starting (rate of|at)|from)\s*$/i.test(before) ? 'From ' : '';
    return { lo: +one[2], hi: +one[2], per: /approved/i.test(one[3]) ? 'approved hour' : 'hour', cur: /CAD\s*$/.test(before) ? 'CA$' : one[1], pre };
  }
  return null;
}
