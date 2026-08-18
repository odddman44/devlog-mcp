# DevLog MCP MVP Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 완성된 개발 일지를 기존 Notion Blog DB에 발행하는 stdio MCP 서버를 구현한다.

**Architecture:** MCP 엔트리포인트, 발행 유스케이스, Notion 클라이언트, Markdown 변환기를 책임별로 분리한다. 외부 Notion 호출은 작은 인터페이스로 주입해 payload를 자격 증명 없이 검증한다.

**Tech Stack:** TypeScript, Node.js, `@modelcontextprotocol/sdk`, `@notionhq/client`, Zod, Vitest

**Spec:** `docs/superpowers/specs/2026-08-17-devlog-mcp-mvp-design.md`

## Global Constraints

- 들여쓰기는 2칸, 변수와 함수는 camelCase를 사용한다.
- 문서와 비즈니스 로직 주석은 한국어로 작성한다.
- 요청 범위 밖 기능과 기존 Notion DB 스키마 변경은 하지 않는다.

---

### Task 1: Markdown 변환기

**Files:**
- Create: `test/markdown/toNotionBlocks.test.ts`
- Create: `src/markdown/toNotionBlocks.ts`

**Interfaces:**
- Produces: `toNotionBlocks(markdown: string): NotionBlock[]`

- [ ] 지원 문법을 표현하는 실패 테스트를 작성하고 실행한다.
- [ ] 각 줄과 fenced code를 Notion 블록으로 변환하는 최소 구현을 작성한다.
- [ ] 변환기 테스트가 통과하는지 확인한다.

### Task 2: 개발 일지 발행 유스케이스

**Files:**
- Create: `test/tools/publishDevLog.test.ts`
- Create: `src/tools/publishDevLog.ts`

**Interfaces:**
- Consumes: `toNotionBlocks(markdown)`
- Produces: `createDevLogPublisher(dependencies).publish(input)`

- [ ] 기본값, 속성 매핑, 빈 입력 거부를 표현하는 실패 테스트를 작성하고 실행한다.
- [ ] 주입된 Notion page creator를 호출하는 최소 구현을 작성한다.
- [ ] 발행 유스케이스 테스트와 전체 테스트를 실행한다.

### Task 3: MCP 서버와 사용 문서

**Files:**
- Create: `src/notion/client.ts`
- Create: `src/index.ts`
- Create: `.env.example`
- Create: `README.md`

**Interfaces:**
- Consumes: `createDevLogPublisher(dependencies).publish(input)`
- Produces: stdio MCP 도구 `publish_dev_log`

- [ ] 환경 변수에서 Notion 클라이언트와 DB ID를 생성한다.
- [ ] Zod schema로 MCP 도구를 등록하고 발행 결과를 텍스트로 반환한다.
- [ ] 설치, Notion 연결, Codex/Claude Code 설정, 호출 예시를 문서화한다.
- [ ] `npm test`와 `npm run build`를 실행한다.
