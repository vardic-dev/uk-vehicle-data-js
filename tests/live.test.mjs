// Optional smoke test against the public sandbox. Skipped unless VARDIC_TEST_KEY is set
// to a vd_test_ key (free at https://vardic.dev/signup). Sandbox calls are never counted.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { VehicleData, VardicApiError } from '../index.js';

const key = process.env.VARDIC_TEST_KEY;
const skip = key ? false : 'set VARDIC_TEST_KEY to a vd_test_ key to run';

test('sandbox: lookup returns a vehicle', { skip }, async () => {
  const api = new VehicleData({ apiKey: key, baseUrl: process.env.VARDIC_BASE_URL });
  const { data } = await api.lookup('AB12CDE');
  assert.ok(data.make);
});

test('sandbox: ZZ99ZZZ gives vehicle_not_found', { skip }, async () => {
  const api = new VehicleData({ apiKey: key, baseUrl: process.env.VARDIC_BASE_URL });
  await assert.rejects(api.lookup('ZZ99ZZZ'), (e) => e instanceof VardicApiError && e.code === 'vehicle_not_found');
});
