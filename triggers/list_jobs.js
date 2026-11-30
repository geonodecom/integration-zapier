'use strict';

// Hidden trigger: feeds the "Job ID" dropdown of Find Job by ID.
const { request } = require('../lib/client');
const { JOB_TYPES } = require('../lib/job_types');

const PAGE_SIZE = 25;

const perform = async (z, bundle) => {
  const jobType = bundle.inputData.job_type || 'extract';
  if (!JOB_TYPES[jobType]) {
    throw new z.errors.Error(`Unknown job type: ${jobType}`, 'BadJobType', 400);
  }
  // bundle.meta.page is zero-based; the API's pages start at 1.
  const page = ((bundle.meta && bundle.meta.page) || 0) + 1;
  const data = await request(z, bundle, {
    method: 'GET',
    path: `/v1/${jobType}/jobs`,
    params: { page, page_size: PAGE_SIZE },
  });
  return ((data && data.jobs) || []).map((job) => ({
    ...job,
    id: job.job_id,
    label: [jobType, job.status, job.created_at].filter(Boolean).join(' · ') + ` · ${job.job_id}`,
  }));
};

module.exports = {
  key: 'list_jobs',
  noun: 'Job',
  display: {
    label: 'List Jobs',
    description: 'Lists recent jobs of one type. Feeds the Job ID dropdown.',
    hidden: true,
  },
  operation: {
    perform,
    canPaginate: true,
    inputFields: [
      { key: 'job_type', label: 'Job type', type: 'string', required: true, default: 'extract' },
    ],
    sample: { id: 'job-id', job_id: 'job-id', status: 'completed', created_at: '2026-01-01T00:00:00Z', label: 'extract · completed · 2026-01-01T00:00:00Z · job-id' },
  },
};
