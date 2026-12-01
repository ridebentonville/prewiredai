'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const jobber = require('../../packs/jobber-morning-ops-copilot/jobber_logic.cjs');
const hcp = require('../../packs/housecall-pro-morning-ops-copilot/hcp_logic.cjs');
const dispatch = require('../../packs/servicetitan-dispatch-copilot/dispatch_logic.cjs');

const settings = jobber.prepareSettings({ source: 'csv' }, Date.UTC(2026, 11, 1));
const page = (nodes, hasNextPage = false) => ({
  data: { jobs: { nodes, pageInfo: { hasNextPage, endCursor: hasNextPage ? 'next' : null } } },
});

test('test_short_csv_record_does_not_create_an_unscheduled_visit', () => {
  const header = 'Job #,Status,Schedule start date,Schedule end date\n';
  assert.equal(jobber.normalizeJobsExport(header + '1,Active,,\n').items[0].unscheduledVisits, 1);
  assert.equal(jobber.normalizeJobsExport(header + '1,Active\n').ok, false);
});

test('test_unknown_job_status_cannot_confirm_zero_ready_to_invoice', () => {
  const data = jobber.datasetFromCsvFiles(settings, [{name: 'jobs.csv', text: 'Job #,Status\n1,\n'}]);
  assert.equal(data.supplied.jobs, true);
  assert.equal(jobber.invoicingQueue(data).ready.computed, false);
});

test('test_partial_root_does_not_publish_an_unqualified_zero', () => {
  const data = jobber.normalizeJobberGraphql(settings, { jobs: page([], true) });
  const msg = jobber.renderMessage(jobber.runTriage(data));
  assert.doesNotMatch(msg.text, /^- Jobs needing attention: 0 \(0 late, 0 action required, 0 unscheduled\)$/m);
});

test('test_provider_diagnostics_keep_private_context_out_of_owner_delivery', () => {
  const privateContext = 'private-fixture-context';
  const data = jobber.normalizeJobberGraphql(settings, {
    jobs: {errors: [{message: 'Request failed. Authorization: ' + privateContext}]},
  });
  const msg = jobber.renderMessage(jobber.runTriage(data));
  assert.ok([msg.text, msg.html, msg.slackText].every(value => !value.includes(privateContext)));
});

test('test_export_keeps_split_visit_date_and_time', () => {
  const open = jobber.normalizeJobsExport('Job #,Status,Start Date,Start Time\n1,Active,2026-12-01,13:30\n');
  assert.equal(open.ok, true);
  assert.equal(open.items[0].startAt, '2026-12-01T19:30:00.000Z');
});

test('test_conflicting_graphql_versions_of_one_job_do_not_select_a_status_by_page_order', () => {
  const rows = [page([{id: '1', jobStatus: 'Completed'}], true), page([{id: '1', jobStatus: 'Late'}])];
  const merged = jobber.mergeJobberPages(rows.map(json => ({json})), 'jobs');
  const data = jobber.normalizeJobberGraphql(settings, { jobs: merged });
  assert.ok(!data.supplied.jobs || data.jobs.every(row => row.id !== '1'));
});

test('test_unknown_delivery_setting_cannot_choose_email', () => {
  const modes = [jobber, hcp, dispatch].map(pack => pack.prepareSettings({delivery: 'disabled'}, 0).delivery);
  assert.deepEqual(modes, ['none', 'none', 'none']);
});

test('test_aging_join_uses_internal_job_identity', () => {
  const data = dispatch.normalizeAgingServiceTitan(settings, {
    jobs: {data: [{id: 10, jobNumber: '20'}, {id: 20, jobNumber: '30'}]},
    assignments: {data: [{jobId: 20, technicianId: 7}]},
    appointments: {data: [{jobId: 20, start: '2026-12-01T09:00:00Z'}]},
  });
  assert.deepEqual(data.jobs.map(job => [job.techIds, job.start]), [[[], ''], [['7'], '2026-12-01T09:00:00Z']]);
});

test('test_failed_assignment_read_cannot_supply_open_dispatch_capacity', () => {
  const data = dispatch.normalizeServiceTitan(settings, {
    shifts: {data: [{technicianId: 7, start: '2026-12-01T14:00:00Z', end: '2026-12-01T22:00:00Z'}]},
    assignments: {error: 'read failed'}, appointments: {data: []},
  });
  assert.deepEqual(data.capacityWindows, []);
});

test('test_dispatch_app_key_stays_out_of_normalized_execution_items', () => {
  const cfg = dispatch.prepareSettings({stAppKey: 'private-unit-marker'}, 0);
  const data = dispatch.normalizeServiceTitan(cfg, {});
  assert.ok(!JSON.stringify(data).includes('private-unit-marker'));
});
