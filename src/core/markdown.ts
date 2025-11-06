import { marked } from "marked";
import type {
  ContentFile,
  ProcessedChapter,
  ProcessedContent,
  ProjectConfig,
  TocEntry,
} from "../types/index";
import { generateTableOfContents } from "./toc";

/**
 * Extracts CSS from a template HTML string
 */
export function extractCssFromTemplate(template: string): string {
  // Extract CSS from <style> tags
  const styleMatch = template.match(/<style[^>]*>([\s\S]*?)<\/style>/i);
  if (styleMatch) {
    return styleMatch[1].trim();
  }
  return "";
}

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

export async function convertMarkdownToHtml(
  contentFiles: ContentFile[],
  config: ProjectConfig,
  template: string
): Promise<ProcessedContent> {
  // Extract CSS from template
  const templateCss = extractCssFromTemplate(template);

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
    
    // First decode named entities
    let decoded = text.replace(/&[#\w]+;/g, (entity) => entityMap[entity] || entity);
    
    // Then decode numeric entities (decimal: &#39; or hex: &#x27;)
    decoded = decoded.replace(/&#(\d+);/g, (match, num) => String.fromCharCode(parseInt(num, 10)));
    decoded = decoded.replace(/&#x([0-9a-fA-F]+);/g, (match, hex) => String.fromCharCode(parseInt(hex, 16)));
    
    return decoded;
  }

  /**
   * Adds IDs to all headings in HTML by processing the HTML string
   * Returns the modified HTML and extracts all headings for TOC
   */
  function addIdsToHeadings(
    html: string,
    chapterIndex: number
  ): { html: string; headings: TocEntry[] } {
    const headings: TocEntry[] = [];

    const modifiedHtml = html.replace(
      /<h([1-6])([^>]*)>(.*?)<\/h[1-6]>/g,
      (match, level, attrs, content) => {
        // Extract text content from the heading (remove HTML tags for slug)
        // Decode HTML entities to get clean text
        let textContent = content.replace(/<[^>]*>/g, "").trim();
        textContent = decodeHtmlEntities(textContent);
        const id = slugify(textContent);

        // Extract existing ID if present
        const existingIdMatch = attrs.match(/id=["']([^"']+)["']/);
        const finalId = existingIdMatch ? existingIdMatch[1] : id;

        // Add to TOC
        headings.push({
          level: parseInt(level, 10),
          title: textContent,
          id: finalId,
          chapterIndex: chapterIndex,
        });

        // Add id attribute if it doesn't already exist
        if (attrs && attrs.includes("id=")) {
          return match; // Already has an ID
        }
        return `<h${level}${attrs} id="${finalId}">${content}</h${level}>`;
      }
    );

    return { html: modifiedHtml, headings };
  }

  // Process each file individually to create chapters
  const chapters: ProcessedChapter[] = await Promise.all(
    contentFiles.map(async (file, index) => {
      // Convert markdown to HTML (using default renderer - preserves all styling)
      let html = await marked.parse(file.content);

      // Add IDs to headings after rendering (preserves all styling)
      const { html: htmlWithIds, headings } = addIdsToHeadings(html, index);
      html = htmlWithIds;

      // Extract title from filename or first heading
      let title = file.filename.replace(/\.md$/, "");
      // Try to extract title from first heading in content
      const headingMatch = file.content.match(/^#+\s+(.+)$/m);
      if (headingMatch) {
        title = headingMatch[1].trim();
      }

      return {
        title,
        html,
        filename: file.filename,
        headings,
      };
    })
  );

  // Combine all headings from all chapters for table of contents
  const tableOfContents: TocEntry[] = chapters.flatMap(
    (chapter) => chapter.headings
  );

  // Combine all HTML content for PDF/HTML export
  const combinedHtml = chapters.map((chapter) => chapter.html).join("\n\n");

  // Generate table of contents if enabled
  const tocEnabled = config.toc?.enabled !== false; // Default: true
  const tocTitle = config.toc?.title || "Table of Contents";

  const tocHtml =
    tocEnabled && tableOfContents.length > 0
      ? generateTableOfContents(tableOfContents, tocTitle)
      : "";

  // Combine TOC and content
  const contentWithToc = tocHtml
    ? `${tocHtml}\n\n${combinedHtml}`
    : combinedHtml;

  // Inject content into template
  const finalHtml = template
    .replaceAll("{{title}}", escapeHtml(config.title))
    .replaceAll("{{author}}", escapeHtml(config.author))
    .replaceAll("{{version}}", escapeHtml(config.version))
    .replaceAll("{{content}}", contentWithToc);

  return {
    html: finalHtml,
    chapters,
    tableOfContents,
    templateCss: templateCss || undefined,
    metadata: {
      title: config.title,
      author: config.author,
      version: config.version,
    },
  };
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
