import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const read = async name => JSON.parse(await readFile(new URL(`../content/${name}.json`, import.meta.url), "utf8"));

test("December 18 separates acquisition, launch, and BlackSky's sixth satellite", async () => {
  const [batch, { events }, deployment, schedule] = await Promise.all([
    read("pending/2026-12-18-approved"), read("events"), read("constellations"), read("schedule"),
  ]);
  assert.equal(batch.events.length, 3);
  assert.deepEqual(batch.deployments.map(row => row.id), ["blacksky-gen3"]);
  for (const row of [...batch.events, ...batch.deployments]) {
    assert.equal(row.reviewStatus, "自動查證");
    assert.equal(row.publicationStatus, "待同步");
  }
  for (const row of batch.events) assert.equal(events.filter(event => event.id === row.id).length, 1);
  const event = id => events.find(row => row.id === id);
  assert.match(event("rklb-iridium-acquisition-completed-20261217").detail, /既有星座由 66 顆/);
  assert.match(event("sx-ussf491-launch-confirmed-20261217").detail, /不推定酬載/);
  assert.match(event("bksy-gen3-sixth-first-light-20261217").detail, /不是發射時刻/);
  assert.ok(event("irdm-rklb-merger-nasdaq-trading-plan-20261217"));
  assert.ok(!event("bksy-gen3-sixth-window-review"));
  if (deployment.lastVerified === "2026-12-18") {
    const blacksky = deployment.items.find(row => row.id === "blacksky-gen3");
    assert.equal(blacksky.current, 6);
    assert.equal(blacksky.deployment.nextLaunchDate, null);
    assert.equal(blacksky.breakdown.reduce((sum, row) => sum + row.value, 0), 6);
  }
  if (schedule.lastVerified === "2026-12-18") {
    const next = schedule.items.find(row => row.company === "BlackSky");
    assert.equal(next.bucket, "tbd");
    assert.equal(next.window, "待官方公告");
  }
});
