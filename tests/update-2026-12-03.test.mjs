import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const read = async (id) => JSON.parse(await readFile(new URL(`../content/${id}.json`, import.meta.url), "utf8"));
test("publishes the official manufacturing milestone without calling it a launch or deployment", async () => {
  const [batch, { events }, schedule] = await Promise.all([read("pending/2026-12-03-approved"), read("events"), read("schedule")]);
  assert.deepEqual(batch.events, [{ id: "amzn-leo-puget-sound-expansion-20261202", reviewStatus: "自動查證", publicationStatus: "待同步", checkedDate: "2026-12-03" }]);
  const filtered = events.filter(({ id }) => id === batch.events[0].id);
  assert.equal(filtered.length, 1);
  const [event] = filtered;
  assert.equal(event.company, "Amazon Leo");
  assert.equal(event.date, "2026-12-02");
  assert.match(event.detail, /2028 年可支援生產/);
  assert.match(event.detail, /未公布下一次發射日期/);
  assert.deepEqual(event.sources, [{"label":"Amazon Leo 擴建公告","url":"https://www.aboutamazon.com/news/amazon-leo/amazon-leo-satellite-factory-seattle-bellevue","type":"官方"}]);
  assert.ok(!schedule.items.some(({ id }) => id === event.id));
});
