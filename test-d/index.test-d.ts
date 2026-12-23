import { expectType, expectError } from "tsd";
import type { Extension } from "mdast-util-from-markdown";
import { mdxTolerantFromMarkdown } from "../src/index.js";

expectType<Extension>(mdxTolerantFromMarkdown());
expectError(mdxTolerantFromMarkdown({}));
