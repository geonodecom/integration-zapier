'use strict';

// One job-status endpoint per job type. Batch and crawl details are paginated.
const JOB_TYPES = {
  extract: { path: (id) => `/v1/extract/${id}`, paginated: false },
  batch: { path: (id) => `/v1/batch/${id}`, paginated: true },
  crawl: { path: (id) => `/v1/crawl/${id}`, paginated: true },
  map: { path: (id) => `/v1/map/${id}`, paginated: false },
};

module.exports = { JOB_TYPES };
