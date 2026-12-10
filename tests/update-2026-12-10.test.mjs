import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
const read = async name => JSON.parse(await readFile(new URL(`../content/${name}.json`, import.meta.url), "utf8"));
test("publishes the verified Equatys milestone, not unsupported launch dates", async () => {
  const [batch, {events}, {items}] = await Promise.all([read("pending/2026-12-10-approved"), read("events"), read("constellations")]);
  assert.equal(batch.events.length, 1);
  assert.equal(batch.deployments.length, 1);
  for (const row of [...batch.events, ...batch.deployments]) {
    assert.equal(row.reviewStatus, "自動查證");
    assert.equal(row.publicationStatus, "待同步");
  }
  const eid = batch.events[0].id;
  const event = events.find(e => e.id === eid);
  assert.equal(events.filter(e => e.id === eid).length, 1);
  assert.match(event.detail, /160 顆是首批採購量/);
  assert.match(event.detail, /未公布首班發射日期/);
  const pending = events.find(e => e.id === "bksy-gen3-sixth-window-review");
  assert.ok(!pending || pending.date > "2026-12-10");
  const plan = items.find(i => i.id === batch.deployments[0].id);
  assert.ok(plan);
  if (plan.currentAsOf !== "2026-12-09") return;
  assert.equal(plan.current, 0);
  assert.equal(plan.goal, 160);
  assert.equal(plan.deployment.nextLaunchDate, null);
  assert.match(plan.deployment.nextStatus, /不是發射窗口/);
});
