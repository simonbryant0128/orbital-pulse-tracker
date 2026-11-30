import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const read = async (name) => JSON.parse(await readFile(new URL(`../content/${name}.json`, import.meta.url), "utf8"));
test("retains NG-25 preparation and completed launch as distinct historical milestones", async () => {
  const [{ events }, { items }, approved] = await Promise.all([read("events"), read("schedule"), read("pending/2026-11-30-approved")]);
  for (const { id, reviewStatus, publicationStatus } of approved.events) {
    assert.equal(reviewStatus, "自動查證");
    assert.equal(publicationStatus, "待同步");
    const matching = events.filter(e => e.id === id);
    assert.equal(matching.length, 1);
    assert.ok(matching[0].sources.every(s => s.url.startsWith("https://www.nasa.gov/")));
  }
  assert.match(events.find(e => e.id === "sx-nasa-ng25-pad-arrival-20261128").detail, /不是起飛確認/);
  assert.match(events.find(e => e.id === "sx-nasa-ng25-liftoff-20261129").detail, /不計入商業星系部署/);
  assert.ok(events.some(e => e.id === "sx-nasa-ng25-status-20261124"));
  assert.ok(!items.some(s => s.id === "sx-nasa-ng25-net-20261129"));
});
