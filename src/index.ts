#!/usr/bin/env node

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

import { createNotionDependencies } from "./notion/client.js";
import { createDevLogPublisher } from "./tools/publishDevLog.js";

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "알 수 없는 오류가 발생했습니다.";
}

async function main(): Promise<void> {
  const notionDependencies = createNotionDependencies();
  const publisher = createDevLogPublisher({
    ...notionDependencies,
    now: () => new Date()
  });
  const server = new McpServer({
    name: "devlog-mcp",
    version: "0.1.0"
  });

  server.registerTool(
    "publish_dev_log",
    {
      title: "개발 일지 발행",
      description: "완성된 개발 일지를 기존 Notion Blog DB에 발행합니다.",
      inputSchema: {
        title: z.string().describe("개발 일지 제목"),
        category: z.string().optional().describe("카테고리. 기본값은 개발"),
        tags: z.array(z.string()).optional().describe("글 내용을 나타내는 태그"),
        publishedAt: z.string().optional().describe("발행일. YYYY-MM-DD 형식"),
        status: z.enum(["published", "draft"]).optional().describe("발행 상태"),
        content: z.string().describe("Markdown 형식의 개발 일지 본문")
      }
    },
    async (input) => {
      try {
        const page = await publisher.publish(input);
        const text = page.url
          ? `개발 일지를 발행했습니다: ${page.url}`
          : `개발 일지를 발행했습니다. 페이지 ID: ${page.id}`;

        return { content: [{ type: "text", text }] };
      } catch (error) {
        return {
          isError: true,
          content: [{ type: "text", text: `개발 일지 발행 실패: ${getErrorMessage(error)}` }]
        };
      }
    }
  );

  await server.connect(new StdioServerTransport());
}

main().catch((error: unknown) => {
  console.error(`DevLog MCP 시작 실패: ${getErrorMessage(error)}`);
  process.exitCode = 1;
});
