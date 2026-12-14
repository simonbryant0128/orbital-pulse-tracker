import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
const read = async name => JSON.parse(await readFile(new URL(`../content/${name}.json`, import.meta.url), "utf8"));

test("December 14 publishes three verified records without treating launch or airspace as satellite deployment", async () => {
  const [batch, {events}, schedule, {items}] = await Promise.all([read("pending/2026-12-14-approved"), read("events"), read("schedule"), read("programs")]);
  assert.equal(batch.events.length, 3);
  assert.equal(batch.deployments.length, 0);
  for (const row of batch.events) {
    assert.equal(row.reviewStatus, "自動查證");
    assert.equal(row.publicationStatus, "待同步");
    assert.equal(events.filter(e => e.id === row.id).length, 1);
  }
  assert.ok(!events.some(e => e.id === "bksy-gen3-sixth-window-review" && e.date <= "2026-12-14"));
  assert.match(events.find(e => e.id === "sx-ussf321-launch-20261214").detail, /不增加任何星座/);
  assert.match(events.find(e => e.id === "sx-starship-super-heavy-ksc-arrival-20261214").detail, /未公布佛州首飛日期/);
  if (schedule.lastVerified === "2026-12-14") assert.match(schedule.items.find(e => e.id === "rklb-blizzard-faa-window-revision-20261214").confidence, /非業者確認/);
  assert.ok(items.find(p => p.id === "starship").stages.some(s => s.label === "Super Heavy 抵達甘迺迪太空中心"));
});
