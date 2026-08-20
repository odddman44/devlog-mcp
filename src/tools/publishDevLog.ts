import type { CreatePageParameters } from "@notionhq/client";

import { toNotionBlocks } from "../markdown/toNotionBlocks.js";

export type PublishDevLogInput = {
  title: string;
  category?: string;
  tags?: string[];
  publishedAt?: string;
  status?: "published" | "draft";
  content: string;
};

type CreatedPage = {
  id: string;
  url?: string;
};

type PublishDevLogDependencies = {
  databaseId: string;
  now: () => Date;
  createPage: (request: CreatePageParameters) => Promise<CreatedPage>;
};

function formatLocalDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export function createDevLogPublisher(dependencies: PublishDevLogDependencies) {
  return {
    async publish(input: PublishDevLogInput): Promise<CreatedPage> {
      const title = input.title.trim();
      const content = input.content.trim();

      if (!title) {
        throw new Error("제목을 입력해 주세요.");
      }

      if (!content) {
        throw new Error("본문을 입력해 주세요.");
      }

      return dependencies.createPage({
        parent: { database_id: dependencies.databaseId },
        properties: {
          Title: {
            title: [{ type: "text", text: { content: title } }]
          },
          Category: {
            select: { name: input.category ?? "개발" }
          },
          Tags: {
            multi_select: (input.tags ?? []).map((tag) => ({ name: tag }))
          },
          PublishedAt: {
            date: { start: input.publishedAt ?? formatLocalDate(dependencies.now()) }
          },
          Status: {
            // 기본값은 draft — 검토 전에 실수로 published로 나가는 걸 막는다.
            status: { name: input.status ?? "draft" }
          }
        },
        children: toNotionBlocks(content)
      });
    }
  };
}
