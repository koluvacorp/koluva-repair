'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const C = require('../www/js/core.js');

test('imported ids cannot break out of HTML attributes', () => {
  const evil = '"><img src=x>';
  const s = C.sanitize({ orders: [{ id: evil, events: [{ id: evil }], quoteVersions: [{ id: evil }] }], parts: [{ id: evil }] });
  for (const value of [s.orders[0].id, s.orders[0].events[0].id, s.orders[0].quoteVersions[0].id, s.parts[0].id]) assert.ok(!value.includes('"'));
});

test('more than 50 photos survive a reload', () => {
  const photos = Array.from({ length: 60 }, (_, i) => ({ id: `p${i}` }));
  assert.equal(C.sanitize({ orders: [{ photos }] }).orders[0].photos.length, 60);
});

test('an order due today is not overdue late in the evening', t => {
  t.mock.timers.enable({ apis: ['Date'], now: new Date(2026, 11, 9, 23, 30).getTime() });
  const s = C.sanitize({ orders: [{ dueDate: '2026-12-09', createdAt: new Date().toISOString() }] });
  assert.equal(C.stats(s).overdue, 0);
  assert.equal(C.stats(s).week.at(-1).count, 1);
});
