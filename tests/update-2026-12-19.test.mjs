import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const read = async path => JSON.parse(await readFile(new URL(`../content/${path}.json`, import.meta.url), "utf8"));

test("December 19 keeps scheduling, shipment and completed-contract disclosure distinct", async () => {
  const [approval, { events }, deployment, schedule] = await Promise.all([
    read("pending/2026-12-19-approved"), read("events"), read("constellations"), read("schedule"),
  ]);
  assert.equal(approval.events.length, 3);
  assert.deepEqual(approval.deployments.map(r => r.id), ["planet-pelican"]);
  for (const row of [...approval.events, ...approval.deployments]) {
    assert.equal(row.reviewStatus, "自動查證");
    assert.equal(row.publicationStatus, "待同步");
  }
  for (const row of approval.events) assert.equal(events.filter(e => e.id === row.id).length, 1);
  assert.ok(events.some(e => e.id === "sx-15-21-faa-window-20261217"));
  assert.ok(!events.some(e => e.id === "sx-starlink-15-19-date-review-20261219"));
  const event = id => events.find(e => e.id === id);
  assert.match(event("pl-transporter19-shipment-20261219").detail, /出貨里程碑，不是入軌/);
  assert.match(event("rklb-ussf-contract-first-mission-confirmed-20261219").detail, /不列作另一次新發射/);
  if (deployment.lastVerified === "2026-12-19") {
    const pelican = deployment.items.find(r => r.id === "planet-pelican");
    assert.equal(pelican.current, 11);
    assert.equal(pelican.deployment.nextLaunchDate, null);
    assert.match(pelican.deployment.nextMission, /Transporter/);
  }
  if (schedule.lastVerified === "2026-12-19") {
    assert.ok(!schedule.items.some(e => e.id === "sx-15-21-faa-window-20261217"));
    const revised = schedule.items.find(e => e.id === "sx-15-21-faa-window-revision-20261219");
    assert.match(revised.window, /12\/21 .*FAA 空域/);
    assert.equal(schedule.items.find(e => e.id === "pl-transporter19-shipment-20261219").bucket, "tbd");
  }
});
