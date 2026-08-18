import { describe, expect, it } from "vitest";

import { toNotionBlocks } from "../../src/markdown/toNotionBlocks.js";

describe("toNotionBlocks", () => {
  it("지원하는 Markdown 문법을 대응하는 Notion 블록으로 변환한다", () => {
    const markdown = [
      "# 개발 일지",
      "## 결정",
      "### 세부 내용",
      "일반 문단입니다.",
      "- 첫 번째 항목",
      "1. 첫 번째 단계",
      "---",
      "```ts",
      "const answer = 42;",
      "```"
    ].join("\n");

    expect(toNotionBlocks(markdown)).toEqual([
      {
        object: "block",
        type: "heading_1",
        heading_1: { rich_text: [{ type: "text", text: { content: "개발 일지" } }] }
      },
      {
        object: "block",
        type: "heading_2",
        heading_2: { rich_text: [{ type: "text", text: { content: "결정" } }] }
      },
      {
        object: "block",
        type: "heading_3",
        heading_3: { rich_text: [{ type: "text", text: { content: "세부 내용" } }] }
      },
      {
        object: "block",
        type: "paragraph",
        paragraph: { rich_text: [{ type: "text", text: { content: "일반 문단입니다." } }] }
      },
      {
        object: "block",
        type: "bulleted_list_item",
        bulleted_list_item: { rich_text: [{ type: "text", text: { content: "첫 번째 항목" } }] }
      },
      {
        object: "block",
        type: "numbered_list_item",
        numbered_list_item: { rich_text: [{ type: "text", text: { content: "첫 번째 단계" } }] }
      },
      { object: "block", type: "divider", divider: {} },
      {
        object: "block",
        type: "code",
        code: {
          language: "typescript",
          rich_text: [{ type: "text", text: { content: "const answer = 42;" } }]
        }
      }
    ]);
  });

  it("빈 Markdown은 빈 블록 목록으로 변환한다", () => {
    expect(toNotionBlocks("\n\n")).toEqual([]);
  });
});
