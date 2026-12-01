import { test } from 'node:test';
import assert from 'node:assert/strict';
import { condition, symbol, forecastStart, displayValue, visibility } from '../lib/weather.ts';

test('weather codes distinguish rain, fog, snow, thunderstorms and unknown conditions', () => {
  assert.equal(condition(45), 'Fog');
  assert.equal(condition(63), 'Rain');
  assert.equal(condition(73), 'Snow');
  assert.equal(condition(95), 'Thunderstorm');
  assert.equal(condition(44), 'Unknown condition');
  assert.equal(condition(null), 'Unavailable');
});
test('clear sky icon changes at night and missing conditions are not sunny', () => {
  assert.equal(symbol(0, true), '☀️');
  assert.equal(symbol(0, false), '🌙');
  assert.equal(symbol(null), '—');
});
test('forecast starts at the current local hour and handles exhausted data', () => {
  const times = ['2026-01-01T09:00', '2026-01-01T10:00', '2026-01-01T11:00'];
  assert.equal(forecastStart(times, '2026-01-01T10:15'), 1);
  assert.equal(forecastStart(times, '2026-01-01T12:00'), 3);
  assert.equal(forecastStart([], '2026-01-01T12:00'), 0);
});
test('zero values are displayed while missing values are labeled unavailable', () => {
  assert.equal(displayValue(0, '%'), '0 %');
  assert.equal(displayValue(null, '°C'), 'Unavailable');
  assert.equal(displayValue(NaN), 'Unavailable');
});
test('visibility converts meters into metric and imperial distances', () => {
  assert.equal(visibility(1000, false), '1.0 km');
  assert.equal(visibility(1609.344, true), '1.0 mi');
  assert.equal(visibility(null, false), 'Unavailable');
});
