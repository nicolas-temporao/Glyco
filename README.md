# Glyco

A React and TypeScript dashboard for exploring a day of simulated glucose readings. I wanted to put an event and the readings around it on the same timeline so someone looking back at a spike can see what happened before and after it.

[Try the portfolio demo](https://www.nicolastemporao.com/#glyco) · [Chart component](client/src/components/GlucoseChartCard.tsx) · [Simulation](server/src/simulation.ts) · [Episode tests](client/src/utils/insights.test.ts)

![Glyco dashboard with a selected meal and simulated glucose timeline](docs/dashboard.png)

## Explore the app

Choose a post-meal spike, exercise, a stable day, an overnight low or a variable day. Select an event to compare nearby readings. Change the time window to see how the summaries change, then explore Insights or Alerts for grouped episodes. Units, theme, thresholds and manually added demo events are stored in this browser.

This project uses simulated readings. It has no sensor connection, does not predict outcomes and is not for treatment decisions. Do not enter personal health information. Events show timing, not causation.

## Local development

Use Node.js 24 and npm. From the repository root:

```sh
npm ci --prefix client
npm ci --prefix server
npm run dev --prefix server
```

In a second terminal, run `npm run dev --prefix client`. Open the local Vite URL (usually http://localhost:5173). The API listens on http://127.0.0.1:3001. To change the API address, set `VITE_API_URL` for the client and `PORT` for the server. Rebuild the server after TypeScript changes.

## How the pieces fit

- [Express API](server/src/index.ts) exposes `GET /api/health` and `GET /api/simulation?scenario=meal-spike&seed=1842`. The generator produces 288 five-minute readings and timestamped events. Repeat a seed to reproduce values with a new time origin.
- [The dashboard](client/src/pages/DashboardPage.tsx) displays a 3, 6, 12 or 24 hour slice. Recharts renders the timeline. Selecting a marker compares readings around the event when the window has sufficient data.
- [Analysis functions](client/src/utils/insights.ts) compute variability and group consecutive readings into episodes. An interruption in the five-minute series splits an episode so missing time is not silently counted.
- The API generates scenarios only. It does not receive user-entered events. Switching scenarios changes the simulation while locally added events remain in the browser.

## Checks

```sh
npm test --prefix client
npm run lint --prefix client
npm run build --prefix client
npm test --prefix server
```

The server tests build TypeScript and exercise all five scenarios, including timestamp spacing, repeatability and event alignment. Vitest covers thresholds, event validation, missing intervals and summaries.
