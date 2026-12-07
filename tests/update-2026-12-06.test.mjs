import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const read = async (id) => JSON.parse(await readFile(new URL(`../content/${id}.json`, import.meta.url), "utf8"));
test("keeps the original launch plans and publishes the three verified outcomes exactly once", async () => {
  const [batch, { events }, schedule] = await Promise.all([read("pending/2026-12-06-approved"), read("events"), read("schedule")]);
  assert.equal(batch.events.length, 3);
  for (const e of batch.events) {
    assert.equal(e.reviewStatus, "自動查證");
    assert.equal(e.publicationStatus, "待同步");
    assert.equal(events.filter((item) => item.id === e.id).length, 1);
  }
  assert.ok(events.some(({ id }) => id === "sx-mda-chorus-window-20261204"));
  assert.ok(events.some(({ id }) => id === "sx-oneweb5-faa-window-20261206"));
  if (schedule.lastVerified === "2026-12-06") {
    assert.ok(!schedule.items.some(({ id }) => /^(sx-mda-chorus-window-20261204|sx-oneweb5-faa-window-20261206)$/.test(id)));
    assert.match(schedule.items.find(({ id }) => id === "sx-oneweb5-faa-window-revision-20261206").window, /12\/7 23:40 至 12\/8 00:43/);
  }
});

test("separates CHORUS's two new satellites from its three-satellite constellation", async () => {
  const { items } = await read("constellations");
  const c = items.find(({ id }) => id === "mda-chorus");
  assert.ok(c);
  if (c.currentAsOf !== "2026-12-04") return;
  assert.equal(c.current, 3);
  assert.equal(c.current - c.baseline, 2);
  assert.equal(c.breakdown.reduce((sum, row) => sum + row.value, 0), 3);
  assert.equal(c.deployment.nextLaunchDate, null);
  assert.match(c.deployment.nextStatus, /不是發射窗口/);
});
