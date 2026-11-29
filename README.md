# UK vehicle data API for JavaScript

[![npm](https://img.shields.io/npm/v/@vardic/uk-vehicle-data)](https://www.npmjs.com/package/@vardic/uk-vehicle-data) [![CI](https://github.com/vardic-dev/uk-vehicle-data-js/actions/workflows/ci.yml/badge.svg)](https://github.com/vardic-dev/uk-vehicle-data-js/actions/workflows/ci.yml) [![Licence: MIT](https://img.shields.io/badge/licence-MIT-blue.svg)](LICENSE)

Look up any UK registration and get the DVLA record and full DVSA MOT history in one call, with mileage checks, an estimated ULEZ status and MOT and tax countdowns.

```js
import { VehicleData } from '@vardic/uk-vehicle-data';

const api = new VehicleData(); // reads VARDIC_API_KEY
const { data } = await api.lookup('AB12 CDE');

console.log(data.make, data.model, data.colour, data.fuelType);
console.log('MOT expires', data.mot.expiryDate, `(${data.mot.daysUntilExpiry} days)`);
console.log('Tax', data.tax.status, data.tax.dueDate);
console.log('ULEZ (estimate)', data.cleanAirZone?.result);
if (data.mileage.anomalyFound) console.warn(data.mileage.anomalies);
```

## Install

```sh
npm install @vardic/uk-vehicle-data
```

No dependencies. Needs a global `fetch`: Node 18+, Deno, Bun or an edge runtime.

## What you get

- **Vehicle record** from the DVLA: make, colour, fuel, engine size, CO2, Euro status, first registration, tax status and due date.
- **MOT history** from the DVSA: every test with result, mileage, expiry and defects.
- **Mileage checks**: readings over time, average miles a year and anomalies such as a reading that went down.
- **Clean air zone estimate**: `likely_compliant`, `likely_non_compliant`, `uncertain` or `unknown`, with the basis for it.
- **Bulk lookups** (`bulk`): up to 25 registrations in one call.
- **Expiry webhooks** (`watch`): signed events before MOT or tax runs out, and when a new MOT test is recorded.

## Sandbox key

Every account gets a `vd_test_` key as well as a live key. It returns made-up data for any registration and is never counted. `ZZ99ZZZ` returns `vehicle_not_found` and `TL12OLD` returns an old diesel whose mileage went down.

## Webhooks

```js
await api.watch('AB12CDE', 'https://example.com/hooks/vardic', [30, 7, 1]);

import { verifyWebhook } from '@vardic/uk-vehicle-data';
const ok = await verifyWebhook(rawBody, req.headers['vardic-signature'], process.env.VARDIC_WEBHOOK_SECRET);
```

Watches need a live key. Pass the raw request body. Event types and payloads: https://vardic.dev/docs/webhooks

## Errors

Failed calls throw `VardicApiError` with `status` and `code`, for example `vehicle_not_found` (404), `quota_exceeded` (429) or `upstream_unavailable` (503). Calls that fail with 503 are not counted.

## Pricing

Free plan: 100 lookups a month, no card needed. Paid plans start at £59 a month for 2,000 lookups. See https://vardic.dev/pricing

## Links

- Get a free key: https://vardic.dev/signup
- API docs: https://vardic.dev/docs/vehicle
- Python client: https://github.com/vardic-dev/uk-vehicle-data-python
- Examples: [examples/](examples/)
- Changelog: [CHANGELOG.md](CHANGELOG.md)
- Contributing: [CONTRIBUTING.md](CONTRIBUTING.md)
- Security: [SECURITY.md](SECURITY.md)

## Data

Contains public sector information licensed under the Open Government Licence v3.0. Not affiliated with or endorsed by the DVLA or DVSA. Clean air zone results are estimates: check the official TfL or GOV.UK vehicle checker before relying on one.

## Licence

MIT. Made by [Vardic](https://vardic.dev).
