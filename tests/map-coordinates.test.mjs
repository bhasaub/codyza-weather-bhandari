import { test } from 'node:test';
import assert from 'node:assert/strict';
import { placeFromMap } from '../lib/map-coordinates.ts';

test('map clicks return a valid location with rounded coordinates', () => {
  assert.deepEqual(placeFromMap(32.75551, -97.33081), {
    name: '32.7555, -97.3308', latitude: 32.7555, longitude: -97.3308,
  });
});

test('longitudes wrap when users pan across the date line', () => {
  assert.equal(placeFromMap(10, 190).longitude, -170);
  assert.equal(placeFromMap(10, -190).longitude, 170);
  assert.equal(placeFromMap(10, 720).longitude, 0);
});

test('zero coordinates are valid', () => {
  assert.deepEqual(placeFromMap(0, 0), { name: '0.0000, 0.0000', latitude: 0, longitude: 0 });
});

test('invalid map coordinates are rejected', () => {
  for (const [lat, lon] of [[91, 0], [-91, 0], [NaN, 1], [1, Infinity]]) {
    assert.equal(placeFromMap(lat, lon), null);
  }
});

test('poles and the international date line are valid coordinates', () => {
  assert.equal(placeFromMap(90, 180).latitude, 90);
  assert.equal(placeFromMap(-90, 180).longitude, -180);
});
