import { describe, expect, it } from "vitest";

import { readNotionConfig } from "../../src/notion/client.js";

describe("readNotionConfig", () => {
  it("Notion 환경 변수를 설정값으로 반환한다", () => {
    expect(readNotionConfig({
      NOTION_TOKEN: "secret-token",
      NOTION_DATABASE_ID: "database-id"
    })).toEqual({
      token: "secret-token",
      databaseId: "database-id"
    });
  });

  it("필수 환경 변수가 없으면 누락된 변수명을 포함한 오류를 발생시킨다", () => {
    expect(() => readNotionConfig({ NOTION_DATABASE_ID: "database-id" }))
      .toThrow("NOTION_TOKEN 환경 변수가 필요합니다.");
    expect(() => readNotionConfig({ NOTION_TOKEN: "secret-token" }))
      .toThrow("NOTION_DATABASE_ID 환경 변수가 필요합니다.");
  });
});
