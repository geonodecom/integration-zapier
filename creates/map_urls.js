'use strict';

const { request, pruneEmpty } = require('../lib/client');
const samples = require('../lib/samples');

const perform = async (z, bundle) => {
  const input = bundle.inputData;

  const body = pruneEmpty({
    url: input.url,
    search: input.search,
    include_subdomains: input.include_subdomains,
    ignore_query_parameters: input.ignore_query_parameters,
  });

  return request(z, bundle, { method: 'POST', path: '/v1/map', body });
};

module.exports = {
  key: 'map_urls',
  noun: 'Map',
  display: {
    label: 'Map URLs',
    description: 'Lists the URLs of a site from its sitemaps and links.',
  },
  operation: {
    inputFields: [
      {
        key: 'url',
        label: 'Base URL',
        type: 'string',
        required: true,
        placeholder: 'https://example.com',
        helpText: 'The base URL to discover links from.',
      },
      {
        key: 'search',
        label: 'Search filter',
        type: 'string',
        required: false,
        helpText: 'Keep only URLs that contain this text.',
      },
      {
        key: 'include_subdomains',
        label: 'Include subdomains',
        type: 'boolean',
        required: false,
        default: 'true',
        helpText: 'Also check common subdomains such as docs and blog.',
      },
      {
        key: 'ignore_query_parameters',
        label: 'Ignore query parameters',
        type: 'boolean',
        required: false,
        default: 'true',
        helpText: 'Drop query parameters from the URLs.',
      },
    ],
    perform,
    sample: samples.mapResult,
    outputFields: samples.mapFields,
  },
};
