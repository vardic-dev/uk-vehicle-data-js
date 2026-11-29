import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { VehicleData, VardicApiError } from '../index.js';
import { mockFetch } from './helpers.mjs';

const make = (fetch, opts = {}) => new VehicleData({ apiKey: 'vd_test_abc', fetch, ...opts });

describe('constructor', () => {
  test('throws without a key', () => {
    const saved = process.env.VARDIC_API_KEY;
    delete process.env.VARDIC_API_KEY;
    try {
      assert.throws(() => new VehicleData({ fetch: mockFetch({}) }), /VARDIC_API_KEY/);
    } finally {
      if (saved !== undefined) process.env.VARDIC_API_KEY = saved;
    }
  });

  test('reads VARDIC_API_KEY from the environment', async () => {
    const saved = process.env.VARDIC_API_KEY;
    process.env.VARDIC_API_KEY = 'vd_test_env';
    try {
      const f = mockFetch({ body: {} });
      await new VehicleData({ fetch: f }).account();
      assert.equal(f.calls[0].headers['x-api-key'], 'vd_test_env');
    } finally {
      if (saved === undefined) delete process.env.VARDIC_API_KEY; else process.env.VARDIC_API_KEY = saved;
    }
  });

  test('uses the production base URL by default and trims a trailing slash on custom ones', async () => {
    const f = mockFetch({ body: {} });
    await make(f).account();
    assert.equal(f.calls[0].url, 'https://api.vardic.dev/v1/account');
    const g = mockFetch({ body: {} });
    await make(g, { baseUrl: 'https://example.test/' }).account();
    assert.equal(g.calls[0].url, 'https://example.test/v1/account');
  });
});

describe('requests', () => {
  test('lookup: GET, encoded registration, api key header, no body', async () => {
    const f = mockFetch({ body: { data: { make: 'FORD' } } });
    const out = await make(f).lookup('AB12 CDE');
    assert.deepEqual(out, { data: { make: 'FORD' } });
    const c = f.calls[0];
    assert.equal(c.method, 'GET');
    assert.equal(c.url, 'https://api.vardic.dev/v1/vehicles/AB12%20CDE');
    assert.equal(c.headers['x-api-key'], 'vd_test_abc');
    assert.equal(c.headers['content-type'], undefined);
    assert.equal(c.body, undefined);
  });

  test('bulk: POST with a JSON body', async () => {
    const f = mockFetch({ body: { data: [] } });
    await make(f).bulk(['AB12CDE', 'TL12OLD']);
    const c = f.calls[0];
    assert.equal(c.method, 'POST');
    assert.equal(c.url, 'https://api.vardic.dev/v1/vehicles/bulk');
    assert.equal(c.headers['content-type'], 'application/json');
    assert.deepEqual(JSON.parse(c.body), { registrations: ['AB12CDE', 'TL12OLD'] });
  });

  test('watch: POST with registration, url and daysBefore', async () => {
    const f = mockFetch({ body: { id: 'w_1' } });
    await make(f).watch('AB12CDE', 'https://example.com/hook', [30, 7, 1]);
    const c = f.calls[0];
    assert.equal(c.method, 'POST');
    assert.equal(c.url, 'https://api.vardic.dev/v1/watches');
    assert.deepEqual(JSON.parse(c.body), { registration: 'AB12CDE', url: 'https://example.com/hook', daysBefore: [30, 7, 1] });
  });

  test('listWatches: GET /v1/watches', async () => {
    const f = mockFetch({ body: { data: [] } });
    await make(f).listWatches();
    assert.equal(f.calls[0].method, 'GET');
    assert.equal(f.calls[0].url, 'https://api.vardic.dev/v1/watches');
  });

  test('deleteWatch: DELETE with an encoded id, 204 gives null', async () => {
    const f = mockFetch({ status: 204 });
    const out = await make(f).deleteWatch('w/1');
    assert.equal(out, null);
    assert.equal(f.calls[0].method, 'DELETE');
    assert.equal(f.calls[0].url, 'https://api.vardic.dev/v1/watches/w%2F1');
  });

  test('account: GET /v1/account', async () => {
    const f = mockFetch({ body: { plan: 'free' } });
    assert.deepEqual(await make(f).account(), { plan: 'free' });
    assert.equal(f.calls[0].url, 'https://api.vardic.dev/v1/account');
  });

  test('passes an abort signal for the timeout', async () => {
    const f = mockFetch({ body: {} });
    await make(f, { timeoutMs: 1000 }).account();
    assert.ok(f.calls[0].signal instanceof AbortSignal);
  });
});

describe('errors', () => {
  test('maps an API error body to VardicApiError', async () => {
    const f = mockFetch({ status: 404, body: { error: { code: 'vehicle_not_found', message: 'No vehicle found' } } });
    await assert.rejects(make(f).lookup('ZZ99ZZZ'), (e) => {
      assert.ok(e instanceof VardicApiError);
      assert.ok(e instanceof Error);
      assert.equal(e.name, 'VardicApiError');
      assert.equal(e.status, 404);
      assert.equal(e.code, 'vehicle_not_found');
      assert.equal(e.message, 'No vehicle found');
      assert.equal(e.body.error.code, 'vehicle_not_found');
      return true;
    });
  });

  test('falls back to http_error when the body is not the usual shape', async () => {
    const f = mockFetch({ status: 502, invalidJson: true });
    await assert.rejects(make(f).lookup('AB12CDE'), (e) => {
      assert.equal(e.status, 502);
      assert.equal(e.code, 'http_error');
      assert.equal(e.message, 'HTTP 502');
      return true;
    });
  });

  test('keeps quota and upstream codes', async () => {
    for (const [status, code] of [[429, 'quota_exceeded'], [503, 'upstream_unavailable']]) {
      const f = mockFetch({ status, body: { error: { code, message: code } } });
      await assert.rejects(make(f).lookup('AB12CDE'), (e) => e.status === status && e.code === code);
    }
  });

  test('lets network errors through', async () => {
    const f = mockFetch(new TypeError('fetch failed'));
    await assert.rejects(make(f).lookup('AB12CDE'), TypeError);
  });
});
