# Shetkari Mitra (शेतकरी मित्र)

A mobile-first, no-login prototype to help farmers compare estimated take-home earnings across mandi options. The interface defaults to Marathi and can switch to Hindi or English. It uses local JSON and can cache the app shell and sample data for offline reopening after the first successful load.

## Run locally

Serve this folder over HTTP (needed for local JSON and service-worker caching), for example with `python3 -m http.server 8000`, then open `http://localhost:8000/`.

## Publish on GitHub Pages

1. Create a GitHub repository for the project.
2. Upload the contents of this folder to the repository root. Keep `index.html`, `app.js`, `core.js`, `styles.css`, `data.json`, `manifest.json`, `sw.js`, and the `assets` folder together.
3. In the repository, open **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**, select the `main` branch and `/ (root)`, then save.
5. After GitHub finishes publishing, open the Pages URL shown in Settings → Pages.

This is a static app and needs no build step or database. Prices and costs remain sample data; they are not live mandi prices.

## Demo assumptions — all illustrative, not live

- The welcome image is a free-to-use Pexels photo by EqualStock IN, showing a farmer harvesting beetroot in Nagpur, Maharashtra: https://www.pexels.com/photo/famers-in-india-20317052/. The image is bundled locally for offline use.

- The seven crops, five Maharashtra mandi examples, prices, dates, coordinates, distances and travel times in `data.json` are mock values. They are not connected to Agmarknet, e-NAM or data.gov.in.
- The demo starts from Pune district. Distances use a small editable district-to-market matrix; choosing device location estimates road distance as 1.28 × straight-line distance. Travel time uses a rough average speed of 42 km/h for own vehicle and 34 km/h for hired/shared transport.
- Vehicle assumptions are in `costConfig.vehicleRates`: own vehicle ₹0.85 per km per quintal, hired tempo ₹24 per km per trip for up to 25 quintals per trip (additional trips are counted), shared truck ₹0.48 per km per quintal. Change these values to reflect local transport quotes.
- Selling cost assumptions are stored in each mandi record: commission (1.5–2%), hamali (₹30–₹40/quintal), weighing (₹8–₹10/quintal), and market fee (0.5% of gross). Other costs default to ₹12/quintal in `costConfig.costs`.
- Calculations: `gross = sample price × quantity`; `net = gross − transport − hamali − commission − weighing − market fee − other costs`. Net per quintal is shown too. Costs can be edited for each mandi in the breakdown.
- The sample price dates intentionally include newer and older dates to demonstrate the freshness warning. “Fresh” refers only to sample dates, not a live update.
- Location permission is requested only after the farmer taps “Use my location”. If it is unavailable or denied, select a district instead.

Run the calculation checks with `node --test tests/core.test.js`.

For a real pilot, replace sample rates and prices with verified local inputs, preserve their source and update time, and ask farmers which charges apply in their mandi.
# Shetkari-Mitra
