import test from 'node:test'; import assert from 'node:assert/strict';
import { classify, level, areas, cleanPlace, usPerson, payFromText } from './classify.mjs';
const c = (title, employment) => classify({ title, employment });
test('leaves out work that is not full-time professional', () => {
  for (const t of ['Robotics Intern', 'Humanoid Robot Operator', 'Assembly Technician', 'AI Resident', 'Autonomous Vehicle Operator, CDL-A', 'Data Collection Operator', "Don't See Your Role?", 'Software Engineer (Contract)', 'Fleet Specialist - Night Shift', 'Praktikum Robotik']) assert.equal(c(t), null, t);
  assert.equal(c('Controls Engineer', 'Part-time'), null); assert.equal(c('Controls Engineer', 'Contract'), null);
});
test('sorts roles into disciplines', () => {
  for (const [t, k] of [['Robot Learning Engineer', 'learning'], ['Senior Perception Engineer', 'autonomy'], ['Controls Engineer, Robotics', 'controls'], ['Senior Full Stack Engineer', 'software'], ['Senior Platform Engineer, Cloud Infrastructure', 'software'],
    ['Firmware Engineer', 'electrical'], ['Senior Mechanical Engineer', 'mechanical'], ['Functional Safety Engineer', 'systems'], ['Production Planner', 'make'], ['Senior Buyer', 'make'], ['Forward Deployed Engineer', 'field'], ['Technical Program Manager', 'product'], ['Senior Recruiter', 'business'], ['Product Design Engineer', 'mechanical'], ['Contract Manager', 'business']]) assert.equal(c(t), k, t);
});
test('levels', () => { assert.equal(level('Senior/Staff Engineer'), 'Staff and principal'); assert.equal(level('Chief of Staff'), ''); assert.equal(level('Member of Technical Staff'), ''); assert.equal(level('New Grad Engineer'), 'Entry level'); assert.equal(level('VP, Product'), 'Director and up'); });
test('places', () => { assert.deepEqual(areas(['Austin, TX']), ['tx', 'us']); assert.deepEqual(areas(['Bristol, RI']), ['us']); assert.equal(cleanPlace('Palo Alto, California, United States'), 'Palo Alto, CA'); });
test('U.S. person wording must be explicit', () => { assert.ok(usPerson('You must be a U.S. person')); assert.ok(!usPerson('We sponsor visas in the US')); });
test('pay', () => { assert.deepEqual(payFromText('$180,000 - $250,000'), { lo: 180000, hi: 250000, per: 'year', cur: '$' }); assert.equal(payFromText('raised $300 million'), null); });
