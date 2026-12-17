import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const read = async name => JSON.parse(await readFile(new URL(`../content/${name}.json`, import.meta.url), "utf8"));

test("December 17 separates FAA launch status and airspace from satellite deployment and merger closing", async () => {
  const [batch, {events}, schedule, {items}] = await Promise.all([
    read("pending/2026-12-17-approved"), read("events"), read("schedule"), read("programs")
  ]);
  assert.equal(batch.events.length, 4);
  assert.deepEqual(batch.deployments, []);
  for (const row of batch.events) {
    assert.equal(row.reviewStatus, "自動查證");
    assert.equal(row.publicationStatus, "待同步");
    assert.equal(events.filter(item => item.id === row.id).length, 1);
  }
  const event = id => events.find(e => e.id === id);
  assert.match(event("rklb-blizzard-launch-faa-confirmed-20261217").detail, /並非起飛時間/);
  assert.match(event("sx-starship-flight16-faa-window-20261217").detail, /不等於 FAA 執照核准/);
  assert.match(event("sx-15-21-faa-window-20261217").detail, /不更新任何星座/);
  assert.match(event("irdm-rklb-merger-nasdaq-trading-plan-20261217").detail, /並非公司確認已完成收購/);
  assert.ok(event("rklb-blizzard-faa-window-revision-20261215"), "previous Blizzard event is kept in history");
  assert.ok(!event("bksy-gen3-sixth-window-review"));
  if (schedule.lastVerified === "2026-12-17") {
    assert.ok(!schedule.items.some(e => e.id === "rklb-blizzard-faa-window-revision-20261215"));
    assert.ok(!schedule.items.some(e => e.id === "rklb-blizzard-launch-faa-confirmed-20261217"));
    assert.match(schedule.items.find(e => e.id === "sx-starship-flight16-faa-window-20261217").window, /FAA 空域/);
    assert.match(schedule.items.find(e => e.id === "sx-15-21-faa-window-20261217").window, /FAA 空域/);
    assert.match(items.find(e => e.id === "starship").detail, /不是佛州首飛/);
  }
});
