import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const read = async name => JSON.parse(await readFile(new URL(`../content/${name}.json`, import.meta.url), "utf8"));

test("December 16 tracks regulatory approval and a technology partnership, not deployment", async () => {
  const [batch, {events}, schedule, companies] = await Promise.all([
    read("pending/2026-12-16-approved"), read("events"), read("schedule"), read("companies")
  ]);
  assert.equal(batch.events.length, 2);
  assert.deepEqual(batch.deployments, []);
  for (const row of batch.events) {
    assert.equal(row.reviewStatus, "自動查證");
    assert.equal(row.publicationStatus, "待同步");
    assert.equal(events.filter(event => event.id === row.id).length, 1);
    assert.ok(!schedule.items.some(item => item.id === row.id));
  }
  const iridium = events.find(event => event.id === "irdm-rklb-acquisition-fcc-20261215");
  const eleosys = events.find(event => event.id === "vsat-esa-eleosys-partnership-20261215");
  assert.match(iridium.detail, /仍須滿足其餘慣例交割條件/);
  assert.match(eleosys.detail, /未公布首班任務、發射載具、時間窗或衛星數/);
  assert.ok(!events.some(event => event.id === "bksy-gen3-sixth-window-review"));
  if (companies.lastVerified === "2026-12-16") {
    assert.match(companies.items.find(item => item.id === "iridium").status, /尚未交割/);
    assert.match(companies.items.find(item => item.id === "viasat").status, /發射日未公布/);
  }
});
