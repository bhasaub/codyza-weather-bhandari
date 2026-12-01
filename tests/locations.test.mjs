import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseCoordinates, coordinatesFromSearch, addRecent, toggleFavorite, isPlace, validSearch } from '../lib/locations.ts';

const london = {name: 'London', latitude: 51.5, longitude: -0.12};
const tokyo = {name: 'Tokyo', latitude: 35.68, longitude: 139.69};

test('coordinates support zero, negative values and boundary values', () => {
  assert.deepEqual(parseCoordinates('0', '0'), {latitude: 0, longitude: 0});
  assert.deepEqual(parseCoordinates('-90', '180'), {latitude: -90, longitude: 180});
});
test('invalid and missing coordinates are rejected', () => {
  for (const pair of [[null, '0'], [' ', '0'], ['91', '0'], ['0', '-181'], ['NaN', '0'], ['0', 'Infinity']]) assert.equal(parseCoordinates(...pair), null);
});
test('coordinate search recognizes valid pairs but not city names', () => {
  assert.deepEqual(coordinatesFromSearch(' 51.5, -0.12 '), {...london, name: '51.5, -0.12'});
  assert.equal(coordinatesFromSearch('London'), null);
  assert.equal(coordinatesFromSearch('91, 10'), null);
});
test('recent searches are deduplicated and most recent first', () => {
  assert.deepEqual(addRecent([tokyo, london], london), [london, tokyo]);
  assert.deepEqual(addRecent([tokyo], london, 1), [london]);
});
test('favorites can be toggled without mutating their input', () => {
  const original = [london];
  assert.deepEqual(toggleFavorite(original, tokyo), [london, tokyo]);
  assert.deepEqual(toggleFavorite(original, {...london, name: 'Alias'}), []);
  assert.deepEqual(original, [london]);
});
test('invalid saved location objects are discarded', () => {
  assert.equal(isPlace(london), true);
  for (const value of [null, {}, {...london, latitude: 100}, {...london, longitude: '0'}, {...london, country: 7}]) assert.equal(isPlace(value), false);
});
test('search length limits are enforced', () => {
  assert.equal(validSearch(' London '), true);
  assert.equal(validSearch(' a '), false);
  assert.equal(validSearch('x'.repeat(101)), false);
});
