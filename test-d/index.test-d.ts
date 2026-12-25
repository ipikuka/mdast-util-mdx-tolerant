import { expectType, expectError } from "tsd";
import type { Extension } from "mdast-util-from-markdown";
import { mdxTolerantFromMarkdown, type Options } from "../src/index.js";

expectType<Extension>(mdxTolerantFromMarkdown());
expectType<Extension>(mdxTolerantFromMarkdown({}));
expectType<Extension>(mdxTolerantFromMarkdown({ keepBracesInImageAlt: true }));
expectError(mdxTolerantFromMarkdown({ keepBracesInImageAlt: "yes" }));
expectError(mdxTolerantFromMarkdown({ unknown: true }));

expectType<boolean | undefined>({} as Options["keepBracesInImageAlt"]);
