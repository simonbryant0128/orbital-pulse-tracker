import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const read = async name => JSON.parse(await readFile(new URL(`../content/${name}.json`, import.meta.url), "utf8"));

test("publishes the three verified additions once and retains the prior OneWeb window in history", async () => {
  const [batch, { events }, schedule] = await Promise.all([read("pending/2026-12-09-approved"), read("events"), read("schedule")]);
  assert.equal(batch.events.length, 3);
  for (const row of [...batch.events, ...batch.deployments]) {
    assert.equal(row.reviewStatus, "自動查證");
    assert.equal(row.publicationStatus, "待同步");
  }
  for (const row of batch.events) assert.equal(events.filter(event => event.id === row.id).length, 1);
  assert.ok(events.some(event => event.id === "sx-oneweb5-faa-window-revision-20261206"));
  assert.ok(schedule.items.every(item => item.id !== "sx-oneweb5-faa-window-revision-20261206"));
  const oneWeb = events.find(event => event.id === "sx-oneweb21-deployed-20261207");
  assert.ok(oneWeb.sources.some(s => new URL(s.url).hostname === "www.airbus.com"));
  assert.match(oneWeb.detail, /不是實測起飛時間/);
});

test("OneWeb reports the confirmed renewal batch, not the whole constellation", async () => {
  const { items } = await read("constellations");
  const oneWeb = items.find(item => item.id === "oneweb-renewal");
  assert.ok(oneWeb);
  if (oneWeb.currentAsOf !== "2026-12-08") return;
  assert.equal(oneWeb.current, 32);
  assert.equal(oneWeb.goal, 669);
  assert.equal(oneWeb.deployment.nextLaunchDate, null);
  assert.match(oneWeb.metric, /非整座 OneWeb/);
  assert.match(oneWeb.deployment.nextStatus, /不與本批相加/);
});
