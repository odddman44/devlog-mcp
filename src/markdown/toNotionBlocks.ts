import type { BlockObjectRequest } from "@notionhq/client";
import type { LanguageRequest } from "@notionhq/client/build/src/api-endpoints.js";

function createRichText(content: string) {
  return [{ type: "text" as const, text: { content } }];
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
          rich_text: createRichText(codeLines.join("\n"))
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
