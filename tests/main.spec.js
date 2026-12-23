import assert from "node:assert/strict";
import test from "node:test";

test("mdast-util-mdx-tolerant", async function (t) {
  await t.test("should expose the public api", async function () {
    assert.deepEqual(Object.keys(await import("../src/index.js")).sort(), [
      "mdxTolerantFromMarkdown",
    ]);
  });
});
