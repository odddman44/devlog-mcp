import { Client, type CreatePageParameters } from "@notionhq/client";

type NotionConfig = {
  token: string;
  databaseId: string;
};

export function readNotionConfig(env: NodeJS.ProcessEnv): NotionConfig {
  const token = env.NOTION_TOKEN?.trim();
  const databaseId = env.NOTION_DATABASE_ID?.trim();

  if (!token) {
    throw new Error("NOTION_TOKEN 환경 변수가 필요합니다.");
  }

  if (!databaseId) {
    throw new Error("NOTION_DATABASE_ID 환경 변수가 필요합니다.");
  }

  return { token, databaseId };
}

export function createNotionDependencies(env: NodeJS.ProcessEnv = process.env) {
  const config = readNotionConfig(env);
  const client = new Client({ auth: config.token });

  return {
    databaseId: config.databaseId,
    createPage: (request: CreatePageParameters) => client.pages.create(request)
  };
}
