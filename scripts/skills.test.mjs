import test from 'node:test'; import assert from 'node:assert/strict';
import { skillsIn, years, phd } from './skills.mjs'; import { cleanPlace } from './classify.mjs';
test('skills need an explicit mention', () => {
  assert.deepEqual(skillsIn('Strong C/C++ and Python; ROS 2 a plus'), ['ros', 'cpp', 'python']);
  assert.deepEqual(skillsIn('You can build trust across teams'), []); assert.deepEqual(skillsIn('CAN bus and EtherCAT'), ['can', 'ethercat']);
});
test('years', () => { assert.equal(years('5+ years of experience in controls'), 5); assert.equal(years('3-5 years industry experience'), 3); assert.equal(years('founded 10 years ago'), null); assert.ok(phd('PhD in robotics')); });
test('places', () => { assert.equal(cleanPlace('US, Boston, MA'), 'Boston, MA'); assert.equal(cleanPlace('Hybrid- Fremont, CA'), 'Fremont, CA'); assert.equal(cleanPlace('UK, London'), 'London, UK'); });
