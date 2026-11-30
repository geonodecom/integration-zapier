'use strict';

// Contract: whatever the user leaves blank, no blank value reaches the API.
// With cleanInputData: false Zapier passes '', null and blank list rows through,
// so every create must route its request body through pruneEmpty.
const { test, afterEach } = require('node:test');
const assert = require('node:assert');
const nock = require('nock');

const zapier = require('zapier-platform-core');
const App = require('../index');

const appTester = zapier.createAppTester(App);
const BASE = 'https://scraper.geonode.io';
const authData = { baseUrl: BASE, apiKey: 'test-key' };

const isBlank = (v) => v === null || (typeof v === 'string' && v.trim() === '');

// Paths to every blank value in a request body, e.g. ['urls[1]', 'proxy.country'].
const blankPaths = (v, path = '') => {
  if (isBlank(v)) return [path || '(body)'];
  if (Array.isArray(v)) {
    return v.length === 0 ? [path] : v.flatMap((x, i) => blankPaths(x, `${path}[${i}]`));
  }
  if (v && typeof v === 'object') {
    const keys = Object.keys(v);
    if (keys.length === 0 && path) return [path];
    return keys.flatMap((k) => blankPaths(v[k], path ? `${path}.${k}` : k));
  }
  return [];
};

afterEach(() => nock.cleanAll());

for (const [key, create] of Object.entries(App.creates)) {
  for (const blank of ['', '  ', null]) {
    test(`${key}: every field set to ${JSON.stringify(blank)} sends no blank value`, async () => {
      const inputData = {};
      for (const field of create.operation.inputFields) {
        inputData[field.key] = field.list ? [blank, 'https://example.com', blank] : blank;
      }
      // A required URL field gets a real value so the action reaches the request.
      if ('url' in inputData) inputData.url = 'https://example.com';

      const bodies = [];
      nock(BASE)
        .post(/.*/, (body) => { bodies.push(body); return true; })
        .reply(200, { job_id: 'j1', status: 'completed' })
        // Status polls, if the action waits for completion; not part of the contract.
        .get(/.*/)
        .optionally()
        .reply(200, { job_id: 'j1', status: 'completed' });

      await appTester(create.operation.perform, { authData, inputData });
      assert.strictEqual(bodies.length, 1, 'one POST to the API');
      assert.deepStrictEqual(blankPaths(bodies[0]), []);
    });
  }
}
