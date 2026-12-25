/**
 * @import {CompileContext, Extension, Token} from "mdast-util-from-markdown"
 * @import {MdxJsxFlowElement, MdxJsxTextElement} from "mdast-util-mdx-jsx"
 */

/**
 * @typedef Options
 *   Configuration.
 * @property {boolean | undefined} [keepBracesInImageAlt=false]
 *   Whether to keep the curly braces of the MDX expressions in the alt of an
 *   image: `![{a.b}](c)` has the alt `{a.b}` as in markdown, instead of `a.b`
 *   (default: `false`).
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
 * | `mdxTolerantVoidFlow` | `<br> <hr>`   | `mdxJsxFlowElement`, `br` or `hr`     |
 *
 * The elements have no attributes and no children, they are exactly what
 * mdast-util-mdx-jsx makes for `<br />` and `<hr />`, so the rest of the
 * pipeline (remark-rehype, recma) sees no difference.
 *
 * Optionally, it keeps the curly braces of the expressions in the alt of an
 * image. The alt is a string, made of the `value` of the nodes in it, and the
 * `value` of an expression is without its braces. So the braces are put back
 * just before that, while the expressions are still nodes.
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
 * Put the braces of the expressions back, in the content of an image.
 *
 * `{{a}}` is an expression whose value is `{a}`. It has braces in the alt
 * already, so it is left as it is.
 *
 * @param {object} object
 * @returns {undefined}
 */
function keepBraces(object) {
  const node = /** @type {{type?: string, value?: string, children?: object[]}} */ (object);

  if (node.type === "mdxTextExpression" && !/^\s*\{[^]*\}\s*$/.test(String(node.value))) {
    node.value = `{${node.value}}`;
  }

  node.children?.forEach(keepBraces);
}

/**
 * Create an extension for `mdast-util-from-markdown` to turn the tokens of
 * `micromark-extension-mdx-tolerant` into mdast nodes.
 *
 * Use it with the MDX extension (`mdast-util-mdx` or `mdast-util-mdx-jsx`).
 *
 * @param {Options} [options]
 *   Configuration (optional).
 * @returns {Extension}
 *   Extension for `mdast-util-from-markdown` that can be passed in
 *   `mdastExtensions`.
 */
export function mdxTolerantFromMarkdown(options) {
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
      ...(options?.keepBracesInImageAlt && {
        // the `]` of a link or an image (and the `[`, when there is no content yet);
        // the content is on the top of the stack, and what it belongs to is below
        labelMarker() {
          const [parent, content] = this.stack.slice(-2);

          if (parent.type === "image") keepBraces(content);
        },
      }),
    },
  };
}
