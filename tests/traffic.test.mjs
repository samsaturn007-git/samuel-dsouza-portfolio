import assert from "node:assert/strict";
import test from "node:test";
import { emptyTraffic, recordView, trafficReport } from "../lib/stats/traffic.ts";

test("repeat views and new browsers count separately", () => {
  const date = "2026-12-31";
  const state = emptyTraffic(date);
  recordView(state, date);
  recordView(state, date, date);
  recordView(state, date);
  const report = trafficReport(state, date);
  assert.deepEqual(report.totals, { visitors: 2, pageviews: 3 });
  assert.equal(report.chart.at(-1).visitors, 2);
  assert.equal(report.chart.at(-1).pageviews, 3);
  assert.deepEqual(trafficReport(state, date), report);
});

test("returning browsers count once each day and once overall", () => {
  const state = emptyTraffic("2026-12-31");
  recordView(state, "2026-12-31");
  recordView(state, "2027-01-01", "2026-12-31");
  recordView(state, "2027-01-01", "2027-01-01");
  const { totals, chart } = trafficReport(state, "2027-01-01");
  assert.deepEqual(totals, { visitors: 1, pageviews: 3 });
  assert.deepEqual(chart.slice(-2).map(day => day.visitors), [1, 1]);
  assert.deepEqual(chart.slice(-2).map(day => day.pageviews), [1, 2]);
});

test("an empty week retains all-time totals and expired days are pruned", () => {
  const state = emptyTraffic("2024-02-29");
  recordView(state, "2024-02-29");
  const report = trafficReport(state, "2024-03-07");
  assert.equal(report.chart.length, 7);
  assert.equal(report.chart[0].date, "2024-03-01");
  assert.ok(report.chart.every(day => !day.visitors && !day.pageviews));
  assert.deepEqual(report.totals, { visitors: 1, pageviews: 1 });
  recordView(state, "2024-03-07", "2024-02-29");
  assert.deepEqual(Object.keys(state.days), ["2024-03-07"]);
  assert.deepEqual(state.totals, { visitors: 1, pageviews: 2 });
});
