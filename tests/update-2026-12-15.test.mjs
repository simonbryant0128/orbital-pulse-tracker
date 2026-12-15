import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
const read = async name => JSON.parse(await readFile(new URL(`../content/${name}.json`, import.meta.url), "utf8"));

test("December 15 keeps verified deployment, unannounced payload identity, and launch plans distinct", async () => {
  const [batch, {events}, schedule, constellations] = await Promise.all([read("pending/2026-12-15-approved"), read("events"), read("schedule"), read("constellations")]);
  const event = id => events.find(e => e.id === id);
  assert.equal(batch.events.length, 4);
  assert.deepEqual(batch.deployments.map(e => e.id), ["amazon-leo"]);
  for (const row of [...batch.events, ...batch.deployments]) {
    assert.equal(row.reviewStatus, "自動查證");
    assert.equal(row.publicationStatus, "待同步");
  }
  for (const row of batch.events) assert.equal(events.filter(e => e.id === row.id).length, 1);
  assert.match(event("rklb-insight-in-shining-armor-20261214").detail, /不計入任何特定星座/);
  assert.match(event("pl-brasil-mais-renewal-20261214").detail, /並非新衛星發射或部署/);
  assert.match(event("rklb-blizzard-faa-window-revision-20261215").detail, /空域作業規劃，不代表已發射/);
  assert.match(event("amazon-leo-lf04-window-20261215").detail, /計畫酬載，尚未納入累計部署數/);
  assert.ok(event("rklb-blizzard-faa-window-revision-20261214"), "retain previous FAA event in history");
  assert.ok(!event("bksy-gen3-sixth-window-review"), "do not publish unverified BlackSky identity");
  if (schedule.lastVerified === "2026-12-15") {
    assert.ok(!schedule.items.some(e => e.id === "rklb-blizzard-faa-window-revision-20261214"));
    assert.match(schedule.items.find(e => e.id === "rklb-blizzard-faa-window-revision-20261215").confidence, /非業者確認/);
    assert.match(schedule.items.find(e => e.id === "amazon-leo-lf04-window-20261215").window, /12\/19 16:53/);
  }
  if (constellations.lastVerified === "2026-12-15") {
    const leo = constellations.items.find(i => i.id === "amazon-leo");
    assert.equal(leo.current, 432);
    assert.equal(leo.currentAsOf, "2026-11-24");
    assert.equal(leo.deployment.nextLaunchDate, "2026-12-19");
    assert.equal(constellations.items.find(i => i.id === "blacksky-gen3").current, 5);
  }
});
