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
      description:
        "완성된 개발 일지를 기존 Notion Blog DB에 발행합니다. " +
        "글쓰기 규칙: (1) 반드시 1인칭 '나' 시점 — 개발자 본인이 직접 쓴 것처럼, AI가 작업을 요약해주는 어투("
        + "\"~했다고 한다\", \"~로 확인된다\" 같은 3인칭 관찰자 톤) 금지. " +
        "(2) 내부 전용 파일 경로·문서명·브랜치명 같은 건 나열하지 말고, 그 내용을 처음 보는 사람도 이해할 수 있게 풀어서 쓴다. " +
        "(3) 핵심적인 소스코드가 있다면 생략하지 말고 본문에 포함하되, 반드시 ```언어 코드펜스로 감싼다.",
      inputSchema: {
        title: z.string().describe("개발 일지 제목"),
        category: z.string().optional().describe("카테고리. 기본값은 개발"),
        tags: z.array(z.string()).optional().describe("글 내용을 나타내는 태그"),
        publishedAt: z.string().optional().describe("발행일. YYYY-MM-DD 형식"),
        status: z
          .enum(["published", "draft"])
          .optional()
          .describe("발행 상태. 기본값은 draft"),
        content: z
          .string()
          .describe(
            "Markdown 형식의 개발 일지 본문. 1인칭('나') 시점으로 작성하고, " +
              "핵심 소스코드가 있으면 코드펜스(```언어)로 감싸 포함한다. " +
              "내부 파일 경로/문서명 나열 대신 누구나 이해할 수 있는 설명으로 풀어 쓴다.",
          ),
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
