# mdast-util-mdx-tolerant

**A robust Next.js newsletter `Next.js Weekly` is sponsoring me** 💖
[![NextjsWeekly banner](./assets/next-js-weekly.png)](https://nextjsweekly.com/)


A warm thanks 🙌 to [@ErfanEbrahimnia](https://github.com/ErfanEbrahimnia), [@avitorio](https://github.com/avitorio), [@recepkyk](https://github.com/recepkyk), and [@LSeaburg](https://github.com/LSeaburg) for the [support](https://github.com/sponsors/ipikuka) 💖

---

[![npm version][badge-npm-version]][url-npm-package]
[![npm downloads][badge-npm-download]][url-npm-package]
[![publish to npm][badge-publish-to-npm]][url-publish-github-actions]
[![code-coverage][badge-codecov]][url-codecov]
[![type-coverage][badge-type-coverage]][url-github-package]
[![typescript][badge-typescript]][url-typescript]
[![license][badge-license]][url-license]

**`mdast-util-mdx-tolerant`** is a [mdast][mdast] utility to turn the tokens of [`micromark-extension-mdx-tolerant`][micromark-extension-mdx-tolerant] into text and JSX element nodes, the same nodes [MDX][mdx] makes for text and for `<br />` and `<hr />`.

## When should I use this?

In MDX, every `<` starts JSX. So `a << b`, `a <= b`, `a<-b` or `I <3 you` throw an error, and an unclosed `<br>` or `<hr>` is an open tag without its closing tag. The syntax extension [`micromark-extension-mdx-tolerant`][micromark-extension-mdx-tolerant] reads them as markdown does, and this utility turns what it reads into nodes.

You may need to use **`mdast-util-mdx-tolerant`** when you use `mdast-util-from-markdown` directly, together with `micromark-extension-mdx-tolerant`. If you use remark or `@mdx-js/mdx`, use [`remark-mdx-tolerant`][remark-mdx-tolerant] instead, which includes both.

It can also keep the curly braces in the alt of an image, `![{a.b}](c)`, which MDX removes; see [`keepBracesInImageAlt`](#options).

## Install

This package is [ESM only][esm].
In Node.js (version 20+), install with [npm][]:

```sh
npm install mdast-util-mdx-tolerant
```

In Deno with [`esm.sh`][esmsh]:

```js
import {mdxTolerantFromMarkdown} from 'https://esm.sh/mdast-util-mdx-tolerant'
```

In browsers with [`esm.sh`][esmsh]:

```html
<script type="module">
  import {mdxTolerantFromMarkdown} from 'https://esm.sh/mdast-util-mdx-tolerant?bundle'
</script>
```

## Use

```js
import {fromMarkdown} from 'mdast-util-from-markdown'
import {mdxFromMarkdown} from 'mdast-util-mdx'
import {mdxjs} from 'micromark-extension-mdxjs'
import {mdxTolerant} from 'micromark-extension-mdx-tolerant'
import {mdxTolerantFromMarkdown} from 'mdast-util-mdx-tolerant'

const tree = fromMarkdown('a << b, c <= d<br>e\n\n<hr>', {
  extensions: [mdxjs(), mdxTolerant()],
  mdastExtensions: [mdxFromMarkdown(), mdxTolerantFromMarkdown()]
})
```

Yields (positions removed):

```js
{
  type: 'root',
  children: [
    {
      type: 'paragraph',
      children: [
        {type: 'text', value: 'a << b, c <= d'},
        {type: 'mdxJsxTextElement', name: 'br', attributes: [], children: []},
        {type: 'text', value: 'e'}
      ]
    },
    {type: 'mdxJsxFlowElement', name: 'hr', attributes: [], children: []}
  ]
}
```

## API

This package exports the identifier [**`mdxTolerantFromMarkdown`**][api-mdxTolerantFromMarkdown]. There is no default export.

### `mdxTolerantFromMarkdown`

**`mdxTolerantFromMarkdown(options?)`**

Creates an extension for `mdast-util-from-markdown` to turn the tokens of `micromark-extension-mdx-tolerant` into nodes.

Use it with the MDX extension ([`mdast-util-mdx`][mdast-util-mdx] or [`mdast-util-mdx-jsx`][mdast-util-mdx-jsx]).

###### Parameters

- `options` ([`Options`](#options), optional)

###### Returns

Extension for `mdast-util-from-markdown` that can be passed in `mdastExtensions` ([`Extension`][from-markdown-extension]).

### `Options`

- `keepBracesInImageAlt` (`boolean`, default: `false`) — keep the curly braces of the MDX expressions in the alt of an image.

The alt of an image is a string, so an expression in it is not evaluated in MDX, but its braces are lost. With this option, the alt is the same as in markdown, so a later plugin can find the expression, like [`recma-mdx-interpolate`][recma-mdx-interpolate]:

| Input | `alt` in MDX | `alt` with the option |
| --- | --- | --- |
| `![{a}](x.png)` | `a` | `{a}` |
| `![{a.b.c}](x.png)` | `a.b.c` | `{a.b.c}` |
| `![logo of {a.b}](x.png)` | `logo of a.b` | `logo of {a.b}` |
| `![{{a}}](x.png)` | `{a}` | `{a}`, it has braces already |

The expressions in the other places, like the text of a link, are not changed. What is not an expression, like `![{two words}](x.png)`, is still an error of MDX.

## Syntax tree

| Token | Example input | Node |
| --- | --- | --- |
| `mdxTolerantLiteral` | `a << b`, `a <= b` | text, merged into the adjacent text: `a << b` is one text node |
| `mdxTolerantVoidText` | `a<br>b` | `mdxJsxTextElement`, named `br` or `hr` |
| `mdxTolerantVoidFlow` | `<hr>`, `<br> <hr>`, a line of tags | `mdxJsxFlowElement`, named `br` or `hr` |

The elements have no attributes and no children. They are exactly what MDX makes for `<br />` and `<hr />`, so the next utilities and plugins see no difference: `<br>` is the same as `<br />`, `a<br>b` is the same as `a<br />b`, and a line `<br> <hr>` is the same as `<br /> <hr />`, two flow elements, also right after a line of a paragraph.

## Notes

There is no extension for `mdast-util-to-markdown`, it is not needed: [`mdast-util-mdx`][mdast-util-mdx] writes these nodes as valid MDX, `a << b` as `a \<\< b` and the elements as `<br />` and `<hr />`.

## Types

This package is fully typed with TypeScript (using JSDoc). Its only dependency is `mdast-util-from-markdown`, for the `Extension` type; no JavaScript of it is used at runtime.

## Compatibility

This package is ESM-only and works with `mdast-util-from-markdown` version 2+, `mdast-util-mdx` version 3+, `mdast-util-mdx-jsx` version 3+ and `micromark-extension-mdx-tolerant` version 1+. No Node.js built-in modules are used in the implementation.

## My Plugins

I like to contribute the Unified / Remark / MDX ecosystem, so I recommend you to have a look my plugins.

### Support My Work ([become a sponsor](https://github.com/sponsors/ipikuka) 🚀)

If you find **`mdast-util-mdx-tolerant`** or any of my projects is useful and helpful, please consider supporting my work. Your sponsorship means a lot to me and keeps these projects alive and updated! 💖

My sponsors are going to be featured at the very top of the page and proudly displayed on my [Sponsor Wall](https://github.com/sponsors/ipikuka).

Thank you for supporting open source! 🙌

### My Remark Plugins

- [`remark-flexible-code-titles`](https://www.npmjs.com/package/remark-flexible-code-titles)
  – Remark plugin to add titles or/and containers for the code blocks with customizable properties
- [`remark-flexible-containers`](https://www.npmjs.com/package/remark-flexible-containers)
  – Remark plugin to add custom containers with customizable properties in markdown
- [`remark-ins`](https://www.npmjs.com/package/remark-ins)
  – Remark plugin to add `ins` element in markdown
- [`remark-flexible-paragraphs`](https://www.npmjs.com/package/remark-flexible-paragraphs)
  – Remark plugin to add custom paragraphs with customizable properties in markdown
- [`remark-flexible-markers`](https://www.npmjs.com/package/remark-flexible-markers)
  – Remark plugin to add custom `mark` element with customizable properties in markdown
- [`remark-flexible-toc`](https://www.npmjs.com/package/remark-flexible-toc)
  – Remark plugin to expose the table of contents via `vfile.data` or via an option reference
- [`remark-mdx-remove-esm`](https://www.npmjs.com/package/remark-mdx-remove-esm)
  – Remark plugin to remove import and/or export statements (mdxjsEsm)
- [`remark-mdx-remove-expressions`](https://www.npmjs.com/package/remark-mdx-remove-expressions)
  – Remark plugin to remove MDX expressions within curlybraces {} in MDX content
- [`remark-underline-u`](https://www.npmjs.com/package/remark-underline-u)
  – Remark plugin to add `u` element in markdown
- [`remark-mdx-tolerant`](https://www.npmjs.com/package/remark-mdx-tolerant)
  – Remark plugin to tolerate the `<` sequences that can never be JSX (`<<`, `<=`, `<-`, `<3`) and the unclosed `<br>` and `<hr>` in MDX, instead of throwing an error
- [`remark-guillemets`](https://www.npmjs.com/package/remark-guillemets)
  – Remark plugin to turn paired `<<` `>>` into guillemets `«` `»` with a customizable inner space, the same way in markdown and MDX

### My Rehype Plugins

- [`rehype-pre-language`](https://www.npmjs.com/package/rehype-pre-language)
  – Rehype plugin to add language information as a property to `pre` element
- [`rehype-highlight-code-lines`](https://www.npmjs.com/package/rehype-highlight-code-lines)
  – Rehype plugin to add line numbers to code blocks and allow highlighting of desired code lines
- [`rehype-code-meta`](https://www.npmjs.com/package/rehype-code-meta)
  – Rehype plugin to copy `code.data.meta` to `code.properties.metastring`
- [`rehype-image-toolkit`](https://www.npmjs.com/package/rehype-image-toolkit)
  – Rehype plugin to enhance Markdown image syntax `![]()` and Markdown/MDX media elements (`<img>`, `<audio>`, `<video>`) by auto-linking bracketed or parenthesized image URLs, wrapping them in `<figure>` with optional captions, unwrapping images/videos/audio from paragraph, parsing directives in title for styling and adding attributes, and dynamically converting images into `<video>` or `<audio>` elements based on file extension.

### My Recma Plugins

- [`recma-mdx-escape-missing-components`](https://www.npmjs.com/package/recma-mdx-escape-missing-components)
  – Recma plugin to set the default value `() => null` for the Components in MDX in case of missing or not provided so as not to throw an error
- [`recma-mdx-change-props`](https://www.npmjs.com/package/recma-mdx-change-props)
  – Recma plugin to change the `props` parameter into the `_props` in the `function _createMdxContent(props) {/* */}` in the compiled source in order to be able to use `{props.foo}` like expressions. It is useful for the `next-mdx-remote` or `next-mdx-remote-client` users in `nextjs` applications.
- [`recma-mdx-change-imports`](https://www.npmjs.com/package/recma-mdx-change-imports)
  – Recma plugin to convert import declarations for assets and media with relative links into variable declarations with string URLs, enabling direct asset URL resolution in compiled MDX.
- [`recma-mdx-import-media`](https://www.npmjs.com/package/recma-mdx-import-media)
  – Recma plugin to turn media relative paths into import declarations for both markdown and html syntax in MDX.
- [`recma-mdx-import-react`](https://www.npmjs.com/package/recma-mdx-import-react)
  – Recma plugin to ensure getting `React` instance from the arguments and to make the runtime props `{React, jsx, jsxs, jsxDev, Fragment}` is available in the dynamically imported components in the compiled source of MDX.
- [`recma-mdx-html-override`](https://www.npmjs.com/package/recma-mdx-html-override)
  – Recma plugin to allow selected raw HTML elements to be overridden via MDX components.
- [`recma-mdx-interpolate`](https://www.npmjs.com/package/recma-mdx-interpolate)
  – Recma plugin to enable interpolation of identifiers wrapped in curly braces within the `alt`, `src`, `href`, and `title` attributes of markdown link and image syntax in MDX.

### My Unist/Mdast Utils, Micromark Extensions and Unified Plugins

I also build low-level utilities and plugins for the Unified ecosystem that can be used across Remark, Rehype, Recma, and other unist-based abstract syntax trees (ASTs).

- [`unist-util-find-between`](https://www.npmjs.com/package/unist-util-find-between)
  – Unist utility to find the nodes between two nodes.
- [`unified-log-tree`](https://www.npmjs.com/package/unified-log-tree)
  – Unified plugin to log abstract syntax trees (ASTs) for debugging without mutating.
- [`mdast-util-compose`](https://www.npmjs.com/package/mdast-util-compose)
  – Mdast utility to compose multiple independent trees into a single mutable tree without mutating the original trees.
- [`micromark-extension-mdx-tolerant`](https://www.npmjs.com/package/micromark-extension-mdx-tolerant)
  – Micromark extension to parse the `<` sequences that can never be JSX (`<<`, `<=`, `<-`, `<3`) as text and the unclosed `<br>` and `<hr>` as JSX elements in MDX.
- [`mdast-util-mdx-tolerant`](https://www.npmjs.com/package/mdast-util-mdx-tolerant)
  – Mdast utility to turn the tolerated MDX tokens into text and JSX element nodes, for `micromark-extension-mdx-tolerant`.

## License

[MIT License](./LICENSE) © ipikuka

<!-- Definitions -->

[npm]: https://docs.npmjs.com/cli/install
[esm]: https://gist.github.com/sindresorhus/a39789f98801d908bbc7ff3ecc99d99c
[esmsh]: https://esm.sh
[mdast]: https://github.com/syntax-tree/mdast
[mdx]: https://mdxjs.com
[from-markdown-extension]: https://github.com/syntax-tree/mdast-util-from-markdown#extension
[mdast-util-mdx]: https://github.com/syntax-tree/mdast-util-mdx
[mdast-util-mdx-jsx]: https://github.com/syntax-tree/mdast-util-mdx-jsx
[micromark-extension-mdx-tolerant]: https://www.npmjs.com/package/micromark-extension-mdx-tolerant
[recma-mdx-interpolate]: https://www.npmjs.com/package/recma-mdx-interpolate
[remark-mdx-tolerant]: https://www.npmjs.com/package/remark-mdx-tolerant
[api-mdxTolerantFromMarkdown]: #mdxtolerantfrommarkdown

[badge-npm-version]: https://img.shields.io/npm/v/mdast-util-mdx-tolerant
[badge-npm-download]:https://img.shields.io/npm/dt/mdast-util-mdx-tolerant
[url-npm-package]: https://www.npmjs.com/package/mdast-util-mdx-tolerant
[url-github-package]: https://github.com/ipikuka/mdast-util-mdx-tolerant

[badge-license]: https://img.shields.io/github/license/ipikuka/mdast-util-mdx-tolerant
[url-license]: https://github.com/ipikuka/mdast-util-mdx-tolerant/blob/main/LICENSE

[badge-publish-to-npm]: https://github.com/ipikuka/mdast-util-mdx-tolerant/actions/workflows/publish.yml/badge.svg
[url-publish-github-actions]: https://github.com/ipikuka/mdast-util-mdx-tolerant/actions/workflows/publish.yml

[badge-typescript]: https://img.shields.io/npm/types/mdast-util-mdx-tolerant
[url-typescript]: https://www.typescriptlang.org/

[badge-codecov]: https://codecov.io/gh/ipikuka/mdast-util-mdx-tolerant/graph/badge.svg
[url-codecov]: https://codecov.io/gh/ipikuka/mdast-util-mdx-tolerant

[badge-type-coverage]: https://img.shields.io/badge/dynamic/json.svg?label=type-coverage&prefix=%E2%89%A5&suffix=%&query=$.typeCoverage.atLeast&uri=https%3A%2F%2Fraw.githubusercontent.com%2Fipikuka%2Fmdast-util-mdx-tolerant%2Fmaster%2Fpackage.json
