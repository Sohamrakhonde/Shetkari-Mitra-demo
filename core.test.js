const test = require('node:test');
const assert = require('node:assert/strict');
const data = require('../data.json');
const { calculateMandi, rankMandis, daysSince } = require('../core.js');

const sampleMandi = data.mandis.find(mandi => mandi.id === 'pune-market');

function estimate(quantity, vehicleId, override) {
  return calculateMandi({
    mandi: sampleMandi,
    cropId: 'onion',
    quantity,
    distanceKm: 20,
    vehicleId,
    costConfig: data.costConfig,
    override
  });
}

test('subtracts each selling cost from gross and returns net per quintal', () => {
  const result = estimate(10, 'shared');
  const gross = 1800 * 10;
  const transport = 20 * 0.48 * 10;
  const hamali = 35 * 10;
  const commission = gross * 0.02;
  const weighing = 8 * 10;
  const marketFee = gross * 0.005;
  const other = 12 * 10;
  const expected = gross - transport - hamali - commission - weighing - marketFee - other;

  assert.equal(result.gross, gross);
  assert.equal(result.costs.transport, transport);
  assert.equal(result.net, expected);
  assert.equal(result.netPerQuintal, expected / 10);
});

test('hired tempo adds trips when quantity exceeds capacity', () => {
  const rate = data.costConfig.vehicleRates.hired;
  const oneTrip = estimate(rate.capacityQuintals, 'hired').costs.transport;
  const twoTrips = estimate(rate.capacityQuintals + 1, 'hired').costs.transport;
  assert.equal(oneTrip, 20 * rate.rate);
  assert.equal(twoTrips, 40 * rate.rate);
});

test('editing a mandi cost recalculates net without changing gross', () => {
  const baseline = estimate(25, 'shared');
  const updated = estimate(25, 'shared', { transport: baseline.costs.transport + 500 });
  assert.equal(updated.gross, baseline.gross);
  assert.equal(updated.net, baseline.net - 500);
});

test('mandis rank by estimated net, not headline price', () => {
  const nearby = structuredClone(sampleMandi);
  nearby.id = 'nearby-lower-price';
  nearby.prices.onion.price = 2000;
  const distant = structuredClone(sampleMandi);
  distant.id = 'distant-higher-price';
  distant.prices.onion.price = 2200;
  const mandis = [nearby, distant];
  const rows = rankMandis({
    mandis,
    cropId: 'onion',
    quantity: 10,
    distanceFor: mandi => mandi.id === nearby.id ? 10 : 300,
    vehicleId: 'shared',
    costConfig: {
      ...data.costConfig,
      vehicleRates: {...data.costConfig.vehicleRates, shared:{mode:'per_km_quintal',rate:1.5}}
    }
  });
  assert.equal(rows.length, 2);
  assert.equal(rows[0].mandi.id, nearby.id);
  assert.equal(rows[1].mandi.id, distant.id);
  assert.ok(distant.prices.onion.price > nearby.prices.onion.price);
});

test('rejects an unknown vehicle and omits mandis without a selected crop price', () => {
  assert.throws(() => estimate(1, 'tractor'), /Unknown vehicle/);
  assert.throws(() => estimate(0, 'shared'), /greater than zero/);
  const rows = rankMandis({ mandis: data.mandis, cropId: 'unknown', quantity: 1, distanceFor: () => 10, vehicleId: 'shared', costConfig: data.costConfig });
  assert.deepEqual(rows, []);
});

test('price freshness uses calendar days and flags prices older than two days', () => {
  const today = new Date(2026, 11, 8);
  assert.equal(daysSince('2026-12-08', today), 0);
  assert.equal(daysSince('2026-12-06', today), 2);
  assert.equal(daysSince('2026-12-05', today), 3);
});
