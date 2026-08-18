# DevLog MCP MVP 설계

## 목표

AI 코딩 에이전트가 완성한 개발 일지 Markdown을 기존 Notion Blog DB에 새 페이지로 발행하는 stdio MCP 서버를 만든다.

## 범위

- MCP 도구는 `publish_dev_log` 하나만 제공한다.
- 서버는 글 생성이나 회고 인터뷰를 담당하지 않고, 전달받은 완성본의 검증과 저장만 담당한다.
- 기존 Notion DB 스키마와 블로그 polling 로직은 변경하지 않는다.
- DB 속성은 `Title`, `Category`, `Tags`, `PublishedAt`, `Status`를 사용한다.
- 기본값은 `Category=개발`, `Status=published`, `PublishedAt=현재 날짜`다.
- Markdown은 제목 1~3, 문단, 순서/비순서 목록, 코드 블록, 구분선을 Notion 블록으로 변환한다.

## 구조

`index.ts`가 MCP transport와 도구를 등록하고, `publishDevLog.ts`가 입력 검증·기본값·Notion 요청 조립을 담당한다. `toNotionBlocks.ts`는 순수 변환 함수로 유지하며, Notion 클라이언트는 환경 변수 생성 책임만 가진다.

## 검증

Markdown 변환 결과와 Notion API 경계 payload를 단위 테스트한다. 실제 Notion 쓰기는 사용자 자격 증명이 준비된 환경에서 MCP 도구 호출로 확인한다.
