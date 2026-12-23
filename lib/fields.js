'use strict';

// Shared input-field definitions reused across the create actions. Keeping
// them here ensures the proxy / wait / format choices stay consistent and map
// 1:1 to the Geonode API request schemas.

// `defaultLabel` documents the server-side default (e.g. "html") since Zapier
// list fields can't carry an array default. When the user leaves it blank the
// create action omits `formats` and the API applies its own default.
const outputFormatField = (defaultLabel) => ({
  key: 'formats',
  label: 'Output formats',
  type: 'string',
  choices: { markdown: 'Markdown', html: 'HTML' },
  list: true,
  required: false,
  helpText: `Defaults to ${defaultLabel.join(', ')} when left blank.`,
});

const renderJsField = {
  key: 'render_js',
  label: 'Render JavaScript',
  type: 'boolean',
  required: false,
  default: 'false',
  helpText: 'Load the page in a browser first. Slower; use for JavaScript-heavy pages.',
};

// Only the country is user-facing; every request from Zapier uses datacenter routing.
const proxyFields = [
  {
    key: 'proxy_country',
    label: 'Proxy country',
    type: 'string',
    required: false,
    placeholder: 'US',
    helpText: 'Two-letter country code (e.g. US) to load the page as seen from that country.',
  },
];

// WaitConfig group — controls browser wait behaviour. Only meaningful when
// Render JavaScript is enabled. Reassembled into a nested `wait_config` object.
const waitFields = [
  {
    key: 'wait_until',
    label: 'Wait until',
    type: 'string',
    required: false,
    choices: {
      commit: 'commit',
      domcontentloaded: 'domcontentloaded',
      load: 'load',
      networkidle: 'networkidle',
    },
    helpText: 'Page event to wait for. Requires Render JavaScript.',
  },
  {
    key: 'wait_for',
    label: 'Wait for selector',
    type: 'string',
    required: false,
    placeholder: '.product-price',
    helpText: 'CSS selector or XPath to wait for. Requires Render JavaScript.',
  },
  {
    key: 'wait_timeout',
    label: 'Wait timeout (ms)',
    type: 'integer',
    required: false,
    helpText: 'Extra pause after the wait, in milliseconds (0–30000).',
  },
];

// Waiting is capped below Zapier's 30-second step limit (see lib/client.js).
const waitForCompletionField = (waitDefault) => ({
  key: 'wait_for_completion',
  label: 'Wait for completion',
  type: 'boolean',
  required: false,
  default: waitDefault ? 'true' : 'false',
  helpText: 'Checks for up to 25 seconds. If the job is still running, use **Find Job by ID** or the **Job Completed** trigger.',
});

// Always sent: the API's own default is not datacenter.
const buildProxy = (inputData) => {
  const proxy = { type: 'datacenter' };
  if (inputData.proxy_country) proxy.country = String(inputData.proxy_country).toUpperCase();
  return proxy;
};

// Build the nested wait_config object from flat inputs (or undefined).
const buildWaitConfig = (inputData) => {
  const wait = {};
  if (inputData.wait_until) wait.wait_until = inputData.wait_until;
  if (inputData.wait_for) wait.wait_for = inputData.wait_for;
  if (inputData.wait_timeout !== undefined && inputData.wait_timeout !== null && inputData.wait_timeout !== '') {
    wait.wait_timeout = inputData.wait_timeout;
  }
  return Object.keys(wait).length ? wait : undefined;
};

module.exports = {
  outputFormatField,
  renderJsField,
  proxyFields,
  waitFields,
  waitForCompletionField,
  buildProxy,
  buildWaitConfig,
};
