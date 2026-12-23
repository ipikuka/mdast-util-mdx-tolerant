import assert from "node:assert/strict";
import test from "node:test";
import { fromMarkdown } from "mdast-util-from-markdown";
import { mdxFromMarkdown } from "mdast-util-mdx";
import { mdxjs } from "micromark-extension-mdxjs";
import { mdxTolerant } from "micromark-extension-mdx-tolerant";
import { removePosition } from "unist-util-remove-position";
import { mdxTolerantFromMarkdown } from "../src/index.js";

/** @typedef {import('mdast').Root} Root */
/** @typedef {import('mdast').RootContent} RootContent */
/** @typedef {import('mdast').PhrasingContent} PhrasingContent */

/**
 * MDX with the tolerant extensions, without positions.
 *
 * @param {string} value
 * @returns {Root}
 */
function mdx(value) {
  const tree = fromMarkdown(value, {
    extensions: [mdxjs(), mdxTolerant()],
    mdastExtensions: [mdxFromMarkdown(), mdxTolerantFromMarkdown()],
  });

  removePosition(tree, { force: true });

  return tree;
}

/** @param {RootContent[]} children @returns {Root} */
function root(...children) {
  return { type: "root", children };
}
/** @param {PhrasingContent[]} children @returns {RootContent} */
function paragraph(...children) {
  return { type: "paragraph", children };
}
/** @param {string} value @returns {PhrasingContent} */
function text(value) {
  return { type: "text", value };
}
/** @param {string} name @returns {PhrasingContent} */
function textElement(name) {
  return { type: "mdxJsxTextElement", name, attributes: [], children: [] };
}
/** @param {string} name @returns {RootContent} */
function flowElement(name) {
  return { type: "mdxJsxFlowElement", name, attributes: [], children: [] };
}

test("literal `<` sequences", async function (t) {
  await t.test("should be text, merged into the adjacent text", function () {
    for (const value of ["a << b", "a <= b", "a<-b", "I <3 you", "<<<", "<<a>> and <<b>>"]) {
      assert.deepEqual(mdx(value), root(paragraph(text(value))), value);
    }
  });

  await t.test("should be text, in a paragraph over lines", function () {
    assert.deepEqual(mdx("x\n<< y"), root(paragraph(text("x\n<< y"))));
  });

  await t.test("should be text, next to other phrasing content", function () {
    assert.deepEqual(
      mdx("a << *b* << c"),
      root(
        paragraph(text("a << "), { type: "emphasis", children: [text("b")] }, text(" << c")),
      ),
    );
  });

  await t.test("should be text, in JSX children", function () {
    assert.deepEqual(
      mdx("<Comp>a << b</Comp>"),
      root(
        paragraph({
          type: "mdxJsxTextElement",
          name: "Comp",
          attributes: [],
          children: [text("a << b")],
        }),
      ),
    );
  });
});

test("unclosed `<br>` and `<hr>`", async function (t) {
  await t.test("should be a flow element alone on its line", function () {
    assert.deepEqual(mdx("<br>"), root(flowElement("br")));
    assert.deepEqual(mdx("<hr  >"), root(flowElement("hr")));
    assert.deepEqual(mdx("<br>\ntext"), root(flowElement("br"), paragraph(text("text"))));
  });

  await t.test("should be a text element with more on its line", function () {
    assert.deepEqual(mdx("a<br>b"), root(paragraph(text("a"), textElement("br"), text("b"))));
    assert.deepEqual(
      mdx("<br> <hr>"),
      root(paragraph(textElement("br"), text(" "), textElement("hr"))),
    );
  });

  await t.test("should be the same as the self-closing forms", function () {
    for (const [value, selfClosing] of [
      ["<br>", "<br />"],
      ["<hr>", "<hr />"],
      ["a<br>b", "a<br />b"],
      ["a <br> <hr> b", "a <br /> <hr /> b"],
    ]) {
      assert.deepEqual(mdx(value), mdx(selfClosing), value);
    }
  });

  await t.test("should be text elements for more tags alone on a line", function () {
    // MDX makes flow elements of `<br /> <br />`; `@mdx-js/mdx` unravels such a
    // paragraph (only JSX and whitespace) into the same flow elements later
    assert.deepEqual(
      mdx("<br> <br>"),
      root(paragraph(textElement("br"), text(" "), textElement("br"))),
    );
    assert.deepEqual(mdx("<br /> <br />"), root(flowElement("br"), flowElement("br")));
  });

  await t.test("should have the position of the tag", function () {
    const tree = fromMarkdown("a<br>b\n\n<hr>", {
      extensions: [mdxjs(), mdxTolerant()],
      mdastExtensions: [mdxFromMarkdown(), mdxTolerantFromMarkdown()],
    });
    const first = /** @type {import('mdast').Paragraph} */ (tree.children[0]);

    assert.deepEqual(first.children[1].position, {
      start: { line: 1, column: 2, offset: 1 },
      end: { line: 1, column: 6, offset: 5 },
    });
    assert.deepEqual(tree.children[1].position, {
      start: { line: 3, column: 1, offset: 8 },
      end: { line: 3, column: 5, offset: 12 },
    });
  });
});

test("what is left to MDX", async function (t) {
  await t.test("should keep the error of an unclosed uppercase tag", function () {
    assert.throws(() => mdx("<BR>"), /Expected a closing tag for `<BR>`/);
  });

  await t.test("should keep the error without the extension", function () {
    assert.throws(
      () =>
        fromMarkdown("<br>", {
          extensions: [mdxjs()],
          mdastExtensions: [mdxFromMarkdown(), mdxTolerantFromMarkdown()],
        }),
      /Expected a closing tag for `<br>`/,
    );
  });
});

test("without the MDX extension", async function (t) {
  await t.test("should change nothing in markdown", function () {
    const tree = fromMarkdown("a << b<br>", { mdastExtensions: [mdxTolerantFromMarkdown()] });

    removePosition(tree, { force: true });

    assert.deepEqual(tree, root(paragraph(text("a << b"), { type: "html", value: "<br>" })));
  });
});
