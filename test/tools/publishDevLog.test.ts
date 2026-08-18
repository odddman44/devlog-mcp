import { describe, expect, it } from "vitest";

import { createDevLogPublisher } from "../../src/tools/publishDevLog.js";

describe("createDevLogPublisher", () => {
  it("기본값과 본문 블록을 Notion 페이지 생성 요청에 반영한다", async () => {
    let receivedRequest: unknown;
    const publisher = createDevLogPublisher({
      databaseId: "database-id",
      now: () => new Date("2026-08-17T12:34:56+09:00"),
      createPage: async (request) => {
        receivedRequest = request;
        return { id: "page-id", url: "https://notion.so/page-id" };
      }
    });

    const result = await publisher.publish({
      title: "MCP 서버 첫 구현",
      tags: ["MCP", "TypeScript"],
      content: "# 오늘의 작업\n발행 도구를 구현했다."
    });

    expect(result).toEqual({ id: "page-id", url: "https://notion.so/page-id" });
    expect(receivedRequest).toEqual({
      parent: { database_id: "database-id" },
      properties: {
        Title: { title: [{ type: "text", text: { content: "MCP 서버 첫 구현" } }] },
        Category: { select: { name: "개발" } },
        Tags: { multi_select: [{ name: "MCP" }, { name: "TypeScript" }] },
        PublishedAt: { date: { start: "2026-08-17" } },
        Status: { status: { name: "published" } }
      },
      children: [
        {
          object: "block",
          type: "heading_1",
          heading_1: { rich_text: [{ type: "text", text: { content: "오늘의 작업" } }] }
        },
        {
          object: "block",
          type: "paragraph",
          paragraph: { rich_text: [{ type: "text", text: { content: "발행 도구를 구현했다." } }] }
        }
      ]
    });
  });

  it("빈 제목과 본문을 거부한다", async () => {
    const publisher = createDevLogPublisher({
      databaseId: "database-id",
      now: () => new Date("2026-08-17T00:00:00Z"),
      createPage: async () => ({ id: "unused" })
    });

    await expect(publisher.publish({ title: " ", content: "본문" })).rejects.toThrow("제목을 입력해 주세요.");
    await expect(publisher.publish({ title: "제목", content: "\n" })).rejects.toThrow("본문을 입력해 주세요.");
  });
});
