import epub from "epub-gen-memory";
import { mkdir, readFile, writeFile } from "fs/promises";
import { dirname, join } from "path";
import type {
  OutputConfig,
  ProcessedContent,
  ProjectConfig,
} from "../types/index";
import { generateEpubTableOfContentsHtml } from "./toc";
import { CHECK } from "./unicode";

export async function generateEpub(
  processedContent: ProcessedContent,
  outputPath: string,
  outputConfig: OutputConfig,
  config: ProjectConfig
): Promise<void> {
  // Ensure output directory exists
  await mkdir(dirname(outputPath), { recursive: true });

  // Get EPUB config
  const epubConfig = outputConfig.epub || {};

  // Get TOC config from project config (with defaults)
  const tocEnabled = config.toc?.enabled !== false; // Default: true
  const tocTitle = config.toc?.title || "Table of Contents";

  // Generate our own table of contents HTML
  const tocHtml = tocEnabled
    ? generateEpubTableOfContentsHtml(
        processedContent.tableOfContents,
        processedContent.chapters.map((ch) => ({ title: ch.title })),
        tocTitle
      )
    : "";

  // Convert processed chapters to EPUB format
  // We'll use the first heading as the anchor instead of a div
  // Some EPUB readers don't support arbitrary div anchors in NCX
  const chapters = processedContent.chapters.map((chapter, index) => {
    // Find the first heading in the chapter to use as anchor
    // If no heading exists, we'll add a div anchor as fallback
    const firstHeadingMatch = chapter.html.match(
      /<h([1-6])([^>]*)>(.*?)<\/h[1-6]>/
    );
    let contentWithAnchor = chapter.html;
    let anchorId = "chapter-start";

    if (firstHeadingMatch) {
      // Extract existing ID from first heading or use the heading's text as ID
      const headingAttrs = firstHeadingMatch[2] || "";
      const existingIdMatch = headingAttrs.match(/id=["']([^"']+)["']/);
      if (existingIdMatch) {
        anchorId = existingIdMatch[1];
      } else {
        // Add ID to first heading if it doesn't have one
        const headingText = firstHeadingMatch[3].replace(/<[^>]*>/g, "").trim();
        const slugify = (text: string) =>
          text
            .toLowerCase()
            .trim()
            .replace(/[^\w\s-]/g, "")
            .replace(/[\s_-]+/g, "-")
            .replace(/^-+|-+$/g, "");
        anchorId = slugify(headingText);
        const level = firstHeadingMatch[1];
        contentWithAnchor = chapter.html.replace(
          /<h([1-6])([^>]*)>(.*?)<\/h[1-6]>/,
          (match, hLevel, attrs, content) => {
            if (hLevel === level && match === firstHeadingMatch[0]) {
              return `<h${hLevel}${attrs} id="${anchorId}">${content}</h${hLevel}>`;
            }
            return match;
          }
        );
      }
    } else {
      // No heading found, add div anchor as fallback
      contentWithAnchor = `<div id="${anchorId}"></div>${chapter.html}`;
    }

    // Generate a safe filename based on chapter index
    // Content chapters start at 0 (no separate TOC chapter anymore)
    const filename = `chapter_${index}.xhtml`;

    // Use url field to include anchor for NCX navigation
    // Using the first heading's ID ensures better compatibility with EPUB readers
    const url = `${filename}#${anchorId}`;

    return {
      title: chapter.title,
      content: contentWithAnchor,
      filename: filename,
      url: url,
    };
  });

  // We'll put our TOC content in toc.xhtml (the native EPUB TOC file)
  // No need for a separate chapter_0.xhtml - we'll use toc.xhtml directly
  const allChapters = chapters;

  // Use CSS from config if provided, otherwise use template CSS
  // This ensures EPUB uses the same styling as PDF/HTML
  const css = epubConfig.css || processedContent.templateCss || "";

  // Load custom templates that support anchors in URLs
  // This ensures the EPUB reader's navigation menu goes to the right place
  // Use import.meta.url to get the current file's directory in ESM
  const currentFileUrl = import.meta.url;
  const currentDir = dirname(new URL(currentFileUrl).pathname);
  const tocNcxTemplatePath = join(currentDir, "templates", "toc.ncx.ejs");
  const tocXhtmlTemplatePath = join(currentDir, "templates", "toc.xhtml.ejs");
  const tocNcxTemplate = await readFile(tocNcxTemplatePath, "utf-8");
  let tocXhtmlTemplate = await readFile(tocXhtmlTemplatePath, "utf-8");

  // Inject our custom TOC content into the template
  // Replace the placeholder with our generated TOC HTML
  const tocXhtmlContent =
    tocEnabled && tocHtml
      ? tocHtml
      : `<h1 class="h1"><%= tocTitle %></h1><nav id="toc" epub:type="toc"><ol style="list-style: none"></ol></nav>`;

  // Replace the customTocContent placeholder in the template
  // Escape the content for use in EJS template string
  // Need to escape backticks, $, backslashes, and EJS tags
  const escapedContent = tocXhtmlContent
    .replace(/\\/g, "\\\\")
    .replace(/`/g, "\\`")
    .replace(/\$/g, "\\$")
    .replace(/<%=/g, "<%=") // Keep EJS tags as-is since they're in the fallback
    .replace(/<%-/g, "<%-")
    .replace(/%>/g, "%>");

  // Replace placeholder with escaped content wrapped in EJS output tag
  tocXhtmlTemplate = tocXhtmlTemplate.replace(
    /<%- customTocContent %>/,
    `<%- \`${escapedContent}\` %>`
  );

  const epubOptions = {
    title: processedContent.metadata.title,
    author: processedContent.metadata.author,
    publisher: processedContent.metadata.author,
    tocTitle: tocTitle,
    tocInTOC: true, // Include TOC in NCX since it's now the main TOC
    cover: epubConfig.cover,
    css: css,
    // Use custom templates that support anchors
    // NCX template uses content.url (with anchors) for navigation
    // toc.xhtml template uses our custom TOC content
    tocNCX: tocNcxTemplate,
    tocXHTML: tocXhtmlTemplate,
    // Don't prepend chapter titles since they're already in the HTML content
    prependChapterTitles: false,
  };

  // Generate EPUB using epub-gen-memory
  // It returns a Promise that resolves to a Buffer
  // API: epub(options, content) -> Promise<Buffer>
  try {
    const epubBuffer = await epub(epubOptions, allChapters);

    // Write the buffer to the output file
    await writeFile(outputPath, epubBuffer);

    console.log(`${CHECK} EPUB generated: ${outputPath}`);
  } catch (error) {
    throw new Error(`EPUB generation failed: ${(error as Error).message}`);
  }
}
