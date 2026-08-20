import type { BlockObjectRequest } from "@notionhq/client";
import type { LanguageRequest } from "@notionhq/client/build/src/api-endpoints.js";

type RichTextItem = {
  type: "text";
  text: { content: string; link?: { url: string } };
  annotations?: { bold?: boolean; italic?: boolean; code?: boolean };
};

function plainText(content: string): RichTextItem {
  return { type: "text", text: { content } };
}

// 코드블록 안 내용은 마크다운으로 해석하면 안 되므로(예: 코드 안의 `*`, `` ` ``가
// 그대로 남아야 함) 별도로 파싱 없이 통째로 넣는다.
function createPlainRichText(content: string): RichTextItem[] {
  return [plainText(content)];
}

// 굵게(**text**), 기울임(*text*, _text_), 인라인 코드(`text`), 링크([text](url))만
// 지원한다 — 개발 일지 본문에서 실제로 쓰이는 범위로 충분.
const INLINE_MARKDOWN = /\*\*(.+?)\*\*|`([^`]+?)`|\*(.+?)\*|_(.+?)_|\[([^\]]+?)\]\(([^)]+?)\)/g;

function createRichText(content: string): RichTextItem[] {
  const segments: RichTextItem[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  INLINE_MARKDOWN.lastIndex = 0;
  while ((match = INLINE_MARKDOWN.exec(content)) !== null) {
    if (match.index > lastIndex) {
      segments.push(plainText(content.slice(lastIndex, match.index)));
    }

    const [, bold, code, italicStar, italicUnderscore, linkText, linkUrl] = match;
    if (bold !== undefined) {
      segments.push({ type: "text", text: { content: bold }, annotations: { bold: true } });
    } else if (code !== undefined) {
      segments.push({ type: "text", text: { content: code }, annotations: { code: true } });
    } else if (italicStar !== undefined || italicUnderscore !== undefined) {
      segments.push({
        type: "text",
        text: { content: italicStar ?? italicUnderscore },
        annotations: { italic: true }
      });
    } else if (linkText !== undefined && linkUrl !== undefined) {
      segments.push({ type: "text", text: { content: linkText, link: { url: linkUrl } } });
    }

    lastIndex = INLINE_MARKDOWN.lastIndex;
  }

  if (lastIndex < content.length) {
    segments.push(plainText(content.slice(lastIndex)));
  }

  return segments.length > 0 ? segments : [plainText(content)];
}

function normalizeLanguage(language: string): LanguageRequest {
  const aliases: Record<string, LanguageRequest> = {
    js: "javascript",
    ts: "typescript",
    sh: "shell"
  };

  return aliases[language] ?? "plain text";
}

export function toNotionBlocks(markdown: string): BlockObjectRequest[] {
  const lines = markdown.split(/\r?\n/);
  const blocks: BlockObjectRequest[] = [];

  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index];

    if (line.startsWith("```")) {
      const language = normalizeLanguage(line.slice(3).trim());
      const codeLines: string[] = [];

      index += 1;
      while (index < lines.length && !lines[index].startsWith("```")) {
        codeLines.push(lines[index]);
        index += 1;
      }

      blocks.push({
        object: "block",
        type: "code",
        code: {
          language,
          rich_text: createPlainRichText(codeLines.join("\n"))
        }
      });
      continue;
    }

    const trimmedLine = line.trim();
    if (!trimmedLine) {
      continue;
    }

    if (/^-{3,}$/.test(trimmedLine)) {
      blocks.push({ object: "block", type: "divider", divider: {} });
      continue;
    }

    const headingMatch = /^(#{1,3})\s+(.+)$/.exec(trimmedLine);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const content = headingMatch[2];

      if (level === 1) {
        blocks.push({
          object: "block",
          type: "heading_1",
          heading_1: { rich_text: createRichText(content) }
        });
      } else if (level === 2) {
        blocks.push({
          object: "block",
          type: "heading_2",
          heading_2: { rich_text: createRichText(content) }
        });
      } else {
        blocks.push({
          object: "block",
          type: "heading_3",
          heading_3: { rich_text: createRichText(content) }
        });
      }
      continue;
    }

    const bulletedListMatch = /^[-*]\s+(.+)$/.exec(trimmedLine);
    if (bulletedListMatch) {
      blocks.push({
        object: "block",
        type: "bulleted_list_item",
        bulleted_list_item: { rich_text: createRichText(bulletedListMatch[1]) }
      });
      continue;
    }

    const numberedListMatch = /^\d+\.\s+(.+)$/.exec(trimmedLine);
    if (numberedListMatch) {
      blocks.push({
        object: "block",
        type: "numbered_list_item",
        numbered_list_item: { rich_text: createRichText(numberedListMatch[1]) }
      });
      continue;
    }

    blocks.push({
      object: "block",
      type: "paragraph",
      paragraph: { rich_text: createRichText(trimmedLine) }
    });
  }

  return blocks;
}
