(function (root) {
  'use strict';

  function calculateMandi({ mandi, cropId, quantity, distanceKm, vehicleId, costConfig, override = {} }) {
    if (!Number.isFinite(quantity) || quantity <= 0) throw new Error('Quantity must be greater than zero.');
    if (!Number.isFinite(distanceKm) || distanceKm < 0) throw new Error('Distance must be a non-negative number.');
    const cropPrice = mandi.prices[cropId];
    if (!cropPrice) return null;

    const rate = costConfig.vehicleRates[vehicleId];
    if (!rate) throw new Error(`Unknown vehicle type: ${vehicleId}`);

    const gross = cropPrice.price * quantity;
    let transport;
    if (rate.mode === 'per_km_trip') {
      if (!Number.isFinite(rate.capacityQuintals) || rate.capacityQuintals <= 0) {
        throw new Error(`A positive vehicle capacity is required for: ${vehicleId}`);
      }
      const trips = Math.ceil(quantity / rate.capacityQuintals);
      transport = distanceKm * rate.rate * trips;
    } else if (rate.mode === 'per_km_quintal') {
      transport = distanceKm * rate.rate * quantity;
    } else {
      throw new Error(`Unknown transport rate mode: ${rate.mode}`);
    }

    const costs = {
      gross,
      transport,
      hamali: mandi.hamaliPerQuintal * quantity,
      commission: gross * mandi.commissionPercent / 100,
      weighing: mandi.weighingPerQuintal * quantity,
      marketFee: gross * mandi.marketFeePercent / 100,
      other: costConfig.costs.otherPerQuintal * quantity
    };

    for (const [key, value] of Object.entries(override)) {
      const amount = Number(value);
      if (key in costs && key !== 'gross') costs[key] = Number.isFinite(amount) ? Math.max(0, amount) : 0;
    }

    const sellingCosts = costs.transport + costs.hamali + costs.commission
      + costs.weighing + costs.marketFee + costs.other;
    const net = gross - sellingCosts;

    return {
      mandi,
      distanceKm,
      quantity,
      gross,
      net,
      netPerQuintal: net / quantity,
      costs,
      price: cropPrice.price,
      priceDate: cropPrice.date
    };
  }

  function rankMandis({ mandis, cropId, quantity, distanceFor, vehicleId, costConfig, overrides = {} }) {
    return mandis
      .map(mandi => calculateMandi({
        mandi,
        cropId,
        quantity,
        distanceKm: distanceFor(mandi),
        vehicleId,
        costConfig,
        override: overrides[mandi.id]
      }))
      .filter(Boolean)
      .sort((a, b) => b.net - a.net);
  }

  function daysSince(priceDate, today = new Date()) {
    const [year, month, day] = priceDate.split('-').map(Number);
    const [todayYear, todayMonth, todayDay] = [today.getFullYear(), today.getMonth(), today.getDate()];
    const date = new Date(year, month - 1, day);
    const todayStart = new Date(todayYear, todayMonth, todayDay);
    return Math.floor((todayStart - date) / 86400000);
  }

  const api = { calculateMandi, rankMandis, daysSince };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.ShetkariCore = api;
})(typeof window === 'undefined' ? globalThis : window);
