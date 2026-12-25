import assert from "node:assert/strict";
import test from "node:test";
import { fromMarkdown } from "mdast-util-from-markdown";
import { mdxFromMarkdown } from "mdast-util-mdx";
import { mdxjs } from "micromark-extension-mdxjs";
import { mdxTolerant } from "micromark-extension-mdx-tolerant";
import { mdxTolerantFromMarkdown } from "../src/index.js";

/** @typedef {import('mdast').Nodes} Nodes */
/** @typedef {import('../src/index.js').Options} Options */

/**
 * @param {string} value
 * @param {Options} [options]
 */
function mdx(value, options) {
  return fromMarkdown(value, {
    extensions: [mdxjs(), mdxTolerant()],
    mdastExtensions: [mdxFromMarkdown(), mdxTolerantFromMarkdown(options)],
  });
}

/** @param {string} value */
function mdxOnly(value) {
  return fromMarkdown(value, {
    extensions: [mdxjs(), mdxTolerant()],
    mdastExtensions: [mdxFromMarkdown(), mdxTolerantFromMarkdown()],
  });
}

/**
 * The alts of the images in the tree.
 *
 * @param {Nodes} node
 * @returns {(string | null | undefined)[]}
 */
function alts(node) {
  if (node.type === "image" || node.type === "imageReference") return [node.alt];
  return "children" in node ? node.children.flatMap(alts) : [];
}

const on = { keepBracesInImageAlt: true };

test("`keepBracesInImageAlt`", async function (t) {
  await t.test("should keep the braces which are lost", function () {
    // [input, alt in MDX, alt with the option]
    for (const [value, before, after] of [
      ["![{a}]()", "a", "{a}"],
      ["![{a.b}]()", "a.b", "{a.b}"],
      ["![{a.b.c}]()", "a.b.c", "{a.b.c}"],
      ["![ {a} ]()", " a ", " {a} "],
      ["![{ a }]()", " a ", "{ a }"],
      ["![a {b} c]()", "a b c", "a {b} c"],
      ["![{a}{a.b.c}]()", "aa.b.c", "{a}{a.b.c}"],
      ["![*{a}*{a.b.c}]()", "aa.b.c", "{a}{a.b.c}"],
      ["![&copy;{a}&copy;]()", "©a©", "©{a}©"],
      ["![{a.b[0]}]()", "a.b[0]", "{a.b[0]}"],
      ["![{a ? 'b' : 'c'}]()", "a ? 'b' : 'c'", "{a ? 'b' : 'c'}"],
      ["![{f({a: 1})}]()", "f({a: 1})", "{f({a: 1})}"],
      ["![{a\n.b}]()", "a\n.b", "{a\n.b}"],
      ["![<b>{a}</b>]()", "a", "{a}"],
      ["![a [{b}](#) c]()", "a b c", "a {b} c"],
    ]) {
      assert.deepEqual(alts(mdx(value)), [before], value);
      assert.deepEqual(alts(mdx(value, on)), [after], value);
    }
  });

  await t.test("should leave the braces which are not lost", function () {
    for (const [value, alt] of [
      ["![{{a}}]()", "{a}"],
      ["![{{_:a.b}}]()", "{_:a.b}"],
      ["![{ {a} }]()", " {a} "],
      ["![\\{a}]()", "{a}"],
    ]) {
      assert.deepEqual(alts(mdx(value)), [alt], value);
      assert.deepEqual(alts(mdx(value, on)), [alt], value);
    }

    assert.deepEqual(alts(mdx("![{{a}} and {b.c}]()", on)), ["{a} and {b.c}"]);
  });

  await t.test("should work for all kinds of images", function () {
    assert.deepEqual(alts(mdx("![{a}][b]\n\n[b]: c", on)), ["{a}"]);
    assert.deepEqual(alts(mdx("![{a}]\n\n[{a}]: c", on)), ["{a}"]);
    assert.deepEqual(alts(mdx("[![{a}](b)](c)", on)), ["{a}"]);
    assert.deepEqual(alts(mdx("![a ![{b}](c) d](e)", on)), ["a {b} d"]);
    assert.deepEqual(alts(mdx("# ![{a}](b)\n\n* ![{c}](d)", on)), ["{a}", "{c}"]);
  });

  await t.test("should change nothing else", function () {
    for (const value of [
      "![a](b)",
      "![](b)",
      "![*a*]()",
      "![`a`]()",
      "![`{a}`]()",
      "![&copy;]()",
      "![a [b](#) c]()",
      "{a} and *{b}*",
      '[{a} *{b}*](c "{d}")',
      '![a]({b} "{c}")',
      "![{a} b",
      "`{a}`",
      "```js\n{a} {{b}}\n```",
      "<Comp a={b}>{c}</Comp>",
      "a << b<br>",
    ]) {
      assert.deepEqual(mdx(value, on), mdxOnly(value), value);
    }
  });

  await t.test("should be off by default", function () {
    for (const options of [undefined, {}, { keepBracesInImageAlt: false }]) {
      assert.deepEqual(alts(mdx("![{a}]()", options)), ["a"]);
    }
  });

  await t.test("should keep the errors of MDX", function () {
    for (const value of ["![{two words}]()", "![{{a.b}}]()", "![{*a*}{a.b.c}]()"]) {
      assert.throws(() => mdx(value, on), /Could not parse expression with acorn/, value);
    }
  });

  await t.test("should have the same alt as markdown, and change nothing in it", function () {
    const value = "![a {b} c {d.e}](f) [{g}](h)";
    const markdown = fromMarkdown(value);

    assert.deepEqual(alts(mdx(value, on)), alts(markdown));
    assert.deepEqual(
      fromMarkdown(value, { mdastExtensions: [mdxTolerantFromMarkdown(on)] }),
      markdown,
    );
  });
});
