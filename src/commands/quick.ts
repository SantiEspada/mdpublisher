import { existsSync } from "fs";
import { readFile } from "fs/promises";
import { marked } from "marked";
import { basename, dirname, join } from "path";
import { generatePdf } from "../core/pdf";
import { loadTemplate } from "../core/template";
import { ARROW, CHECK_BOX, CROSS_BOX, DOCUMENT, LIGHTNING } from "../core/unicode";
import type {
  OutputConfig,
  ProcessedChapter,
  ProcessedContent,
  ProjectConfig,
  TocEntry,
} from "../types/index";

/**
 * Generates a slug from text for use as an ID
 */
function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * Decodes HTML entities in text
 */
function decodeHtmlEntities(text: string): string {
  const entityMap: Record<string, string> = {
    "&amp;": "&",
    "&lt;": "<",
    "&gt;": ">",
    "&quot;": '"',
    "&#039;": "'",
    "&#39;": "'",
    "&apos;": "'",
  };

  let decoded = text.replace(
    /&[#\w]+;/g,
    (entity) => entityMap[entity] || entity
  );
  decoded = decoded.replace(/&#(\d+);/g, (match, num) =>
    String.fromCharCode(parseInt(num, 10))
  );
  decoded = decoded.replace(/&#x([0-9a-fA-F]+);/g, (match, hex) =>
    String.fromCharCode(parseInt(hex, 16))
  );

  return decoded;
}

/**
 * Adds IDs to all headings in HTML
 */
function addIdsToHeadings(
  html: string,
  chapterIndex: number
): { html: string; headings: TocEntry[] } {
  const headings: TocEntry[] = [];

  const modifiedHtml = html.replace(
    /<h([1-6])([^>]*)>(.*?)<\/h[1-6]>/g,
    (match, level, attrs, content) => {
      let textContent = content.replace(/<[^>]*>/g, "").trim();
      textContent = decodeHtmlEntities(textContent);
      const id = slugify(textContent);

      const existingIdMatch = attrs.match(/id=["']([^"']+)["']/);
      const finalId = existingIdMatch ? existingIdMatch[1] : id;

      headings.push({
        level: parseInt(level, 10),
        title: textContent,
        id: finalId,
        chapterIndex: chapterIndex,
      });

      if (attrs && attrs.includes("id=")) {
        return match;
      }
      return `<h${level}${attrs} id="${finalId}">${content}</h${level}>`;
    }
  );

  return { html: modifiedHtml, headings };
}

function escapeHtml(text: string): string {
  const map: Record<string, string> = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;",
  };
  return text.replace(/[&<>"']/g, (m) => map[m]);
}

export interface QuickOptions {
  a4?: boolean;
  output?: string;
}

export async function quickCommand(
  markdownPath: string,
  options: QuickOptions = {}
): Promise<void> {
  try {
    const useA4 = options.a4 === true;
    const formatLabel = useA4 ? "A4 (print)" : "A5 (mobile)";

    console.log(
      `${LIGHTNING} Quick mode: generating ${formatLabel} PDF from markdown...\n`
    );

    // 1. Validate file exists
    if (!existsSync(markdownPath)) {
      throw new Error(`File not found: ${markdownPath}`);
    }

    if (!markdownPath.endsWith(".md")) {
      throw new Error("File must be a markdown file (.md)");
    }

    const filename = basename(markdownPath);
    const directory = dirname(markdownPath);

    // Use custom output path if provided, otherwise default to same directory
    let outputPath: string;
    let outputFilename: string;

    if (options.output) {
      outputPath = options.output;
      outputFilename = basename(outputPath);
      // Ensure .pdf extension
      if (!outputFilename.endsWith(".pdf")) {
        outputPath = `${outputPath}.pdf`;
        outputFilename = `${outputFilename}.pdf`;
      }
    } else {
      outputFilename = filename.replace(/\.md$/, ".pdf");
      outputPath = join(directory, outputFilename);
    }

    console.log(`${ARROW} Input: ${filename}`);
    console.log(`${ARROW} Output: ${outputPath}`);
    console.log(`${ARROW} Format: ${formatLabel}\n`);

    // 2. Read markdown content
    console.log(`${ARROW} Reading markdown file...`);
    const content = await readFile(markdownPath, "utf-8");

    // 3. Extract title from first heading or filename
    let title = filename.replace(/\.md$/, "");
    const headingMatch = content.match(/^#+\s+(.+)$/m);
    if (headingMatch) {
      title = headingMatch[1].trim();
    }
    console.log(`  Title: ${title}\n`);

    // 4. Load quick template (no cover page)
    console.log(`${ARROW} Loading quick template...`);
    const template = await loadTemplate("quick");

    // 5. Convert markdown to HTML
    console.log(`${ARROW} Converting markdown to HTML...`);
    let html = await marked.parse(content);
    const { html: htmlWithIds, headings } = addIdsToHeadings(html, 0);
    html = htmlWithIds;

    // 6. Create processed content (no TOC for quick mode)
    const chapter: ProcessedChapter = {
      title,
      html,
      filename,
      headings,
    };

    const finalHtml = template
      .replaceAll("{{title}}", escapeHtml(title))
      .replaceAll("{{author}}", "")
      .replaceAll("{{version}}", "")
      .replaceAll("{{content}}", html);

    const processedContent: ProcessedContent = {
      html: finalHtml,
      chapters: [chapter],
      tableOfContents: headings,
      metadata: {
        title,
        author: "",
        version: "",
      },
    };

    // 7. Create minimal config for PDF generation
    const config: ProjectConfig = {
      title,
      author: "",
      version: "",
      template: "quick",
      content: {
        source: ".",
        order: "auto",
      },
      toc: {
        enabled: false,
      },
      outputs: [],
    };

    // 8. Output config - A4 for print, A5 for mobile
    const outputConfig: OutputConfig = {
      filename: outputFilename,
      path: dirname(outputPath),
      format: "pdf",
      pdf: useA4
        ? {
            format: "A4",
            printBackground: true,
            margin: {
              top: "20mm",
              right: "20mm",
              bottom: "20mm",
              left: "20mm",
            },
          }
        : {
            format: "A5",
            printBackground: true,
            margin: {
              top: "5mm",
              right: "5mm",
              bottom: "5mm",
              left: "5mm",
            },
          },
    };

    // 9. Generate PDF
    console.log(`${ARROW} Generating ${useA4 ? "A4" : "A5"} PDF...`);
    await generatePdf(processedContent, outputPath, outputConfig, config);

    console.log(`\n${CHECK_BOX} Quick PDF generated successfully!`);
    console.log(`${DOCUMENT} Output: ${outputPath}`);
  } catch (error) {
    console.error(
      `\n${CROSS_BOX} Quick mode failed:`,
      (error as Error).message
    );
    throw error;
  }
}
