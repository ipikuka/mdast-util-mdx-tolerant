/**
 * @import {CompileContext, Extension, Token} from "mdast-util-from-markdown"
 * @import {MdxJsxFlowElement, MdxJsxTextElement} from "mdast-util-mdx-jsx"
 */

/**
 * mdast-util-mdx-tolerant
 * =======================
 *
 * mdast-util-from-markdown extension that turns the tokens of
 * `micromark-extension-mdx-tolerant` into mdast, see that package for which
 * input makes which token.
 *
 * | Token                 | Example input | mdast                                 |
 * | --------------------- | ------------- | ------------------------------------- |
 * | `mdxTolerantLiteral`  | `<<`, `<`     | text, merged into the adjacent text   |
 * | `mdxTolerantVoidText` | `a <br> b`    | `mdxJsxTextElement`, `br` or `hr`     |
 * | `mdxTolerantVoidFlow` | `<hr>` alone  | `mdxJsxFlowElement`, `br` or `hr`     |
 *
 * The elements have no attributes and no children, they are exactly what
 * mdast-util-mdx-jsx makes for `<br />` and `<hr />`, so the rest of the
 * pipeline (remark-rehype, recma) sees no difference.
 */

/**
 * `br` or `hr`: the two characters after `<`, lowercase by the syntax.
 *
 * @this {CompileContext}
 * @param {Token} token
 * @returns {string}
 */
function voidName(token) {
  return this.sliceSerialize(token).slice(1, 3);
}

/**
 * Create an extension for `mdast-util-from-markdown` to turn the tokens of
 * `micromark-extension-mdx-tolerant` into mdast nodes.
 *
 * Use it with the MDX extension (`mdast-util-mdx` or `mdast-util-mdx-jsx`).
 *
 * @returns {Extension}
 *   Extension for `mdast-util-from-markdown` that can be passed in
 *   `mdastExtensions`.
 */
export function mdxTolerantFromMarkdown() {
  return {
    enter: {
      // handled like any text data, so `a << b` is a single text node
      mdxTolerantLiteral(token) {
        this.config.enter.data?.call(this, token);
      },
      mdxTolerantVoidText(token) {
        /** @type {MdxJsxTextElement} */
        const node = {
          type: "mdxJsxTextElement",
          name: voidName.call(this, token),
          attributes: [],
          children: [],
        };

        this.enter(node, token);
      },
      mdxTolerantVoidFlow(token) {
        /** @type {MdxJsxFlowElement} */
        const node = {
          type: "mdxJsxFlowElement",
          name: voidName.call(this, token),
          attributes: [],
          children: [],
        };

        this.enter(node, token);
      },
    },
    exit: {
      mdxTolerantLiteral(token) {
        this.config.exit.data?.call(this, token);
      },
      mdxTolerantVoidText(token) {
        this.exit(token);
      },
      mdxTolerantVoidFlow(token) {
        this.exit(token);
      },
    },
  };
}
