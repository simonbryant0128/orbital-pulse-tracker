import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const read = async (name) => JSON.parse(await readFile(new URL(`../content/${name}.json`, import.meta.url), "utf8"));
test("publishes only the four source-verified records with distinct IDs", async () => {
  const [batch, { events }] = await Promise.all([read("pending/2026-12-02-approved"), read("events")]);
  assert.equal(batch.events.length, 4);
  for (const { id, reviewStatus, publicationStatus } of batch.events) {
    assert.equal(reviewStatus, "自動查證");
    assert.equal(publicationStatus, "待同步");
    const matching = events.filter(event => event.id === id);
    assert.equal(matching.length, 1);
    assert.ok(matching[0].detail);
    assert.ok(matching[0].sources.every(({ url, type }) => url.startsWith("https://") && type === "官方"));
  }
  assert.match(events.find(({id}) => id === "sx-nasa-ng25-berthed-20261201").detail, /不是新火箭發射或衛星部署/);
  assert.ok(events.some(({id}) => id === "sx-nasa-ng25-liftoff-20261129"));
});

test("differentiates FAA windows and the year-only Blue Ghost target", async () => {
  const {lastVerified, items} = await read("schedule");
  if (lastVerified !== "2026-12-02") return;
  for (const id of ["sx-mda-chorus-window-20261204", "sx-oneweb5-faa-window-20261206"]) {
    assert.match(items.find(x => x.id === id)?.confidence, /空域/);
  }
  assert.equal(items.find(x => x.id === "fly-blue-ghost-south-pole-cdr-20261201")?.window, "不早於 2029 年（未定日）");
});
