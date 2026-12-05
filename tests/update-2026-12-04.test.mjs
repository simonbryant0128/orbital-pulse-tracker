import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const read = async (id) => JSON.parse(await readFile(new URL(`../content/${id}.json`, import.meta.url), "utf8"));
test("publishes the dual-sourced New Glenn contract once without treating capacity as a completed deployment", async () => {
  const [batch, { events }, schedule] = await Promise.all([read("pending/2026-12-04-approved"), read("events"), read("schedule")]);
  const id = "amzn-bo-new-glenn-120-launches-20261203";
  assert.deepEqual(batch.events, [{ id, reviewStatus: "自動查證", publicationStatus: "待同步", checkedDate: "2026-12-04" }]);
  const matching = events.filter((item) => item.id === id);
  assert.equal(matching.length, 1);
  assert.equal(matching[0].date, "2026-12-03");
  assert.match(matching[0].summary, /50 次 New Glenn 7×2、70 次 9×4/);
  assert.match(matching[0].detail, /不是已部署數/);
  assert.match(matching[0].detail, /未定月份或日期/);
  assert.deepEqual(matching[0].sources.map(({ url }) => url), ["https://www.aboutamazon.com/news/amazon-leo/amazon-leo-blue-origin-launch-deal","https://www.blueorigin.com/news/amazon-leo-secures-120-incremental-new-glenn-launches"]);
  assert.ok(!schedule.items.some((item) => item.id === id));
});
