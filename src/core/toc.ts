import type { TocEntry } from "../types/index";

/**
 * Generates HTML table of contents from headings
 */
export function generateTableOfContents(
  entries: TocEntry[],
  title: string = "Table of Contents"
): string {
  if (entries.length === 0) {
    return "";
  }

  let html = `<div class="table-of-contents">\n  <h1>${escapeHtml(
    title
  )}</h1>\n  <nav>\n    <ol>\n`;

  let currentLevel = 1;
  entries.forEach((entry) => {
    // Close previous list items if going to a higher level
    while (currentLevel < entry.level) {
      html += "      <ol>\n";
      currentLevel++;
    }
    // Close nested lists if going to a lower level
    while (currentLevel > entry.level) {
      html += "      </ol>\n    </li>\n";
      currentLevel--;
    }

    // Generate link - for EPUB we'll use chapter filename + anchor
    // For PDF/HTML we'll use just the anchor
    const link = `#${entry.id}`;
    html += `      <li><a href="${link}">${escapeHtml(entry.title)}</a>`;

    // Check if next entry is nested
    const nextEntry = entries[entries.indexOf(entry) + 1];
    if (nextEntry && nextEntry.level > entry.level) {
      // Next entry is nested, don't close yet
      html += "\n        <ol>\n";
      currentLevel = entry.level + 1;
    } else {
      html += "</li>\n";
    }
  });

  // Close any remaining nested lists
  while (currentLevel > 1) {
    html += "      </ol>\n    </li>\n";
    currentLevel--;
  }

  html += "    </ol>\n  </nav>\n</div>";

  return html;
}

/**
 * Generates EPUB table of contents HTML
 * epub-gen-memory generates filenames based on chapter index
 * Format: chapter_0.xhtml, chapter_1.xhtml, etc.
 */
export function generateEpubTableOfContentsHtml(
  entries: TocEntry[],
  chapters: Array<{ title: string }>,
  title: string = "Table of Contents"
): string {
  if (entries.length === 0) {
    return "";
  }

  // Group entries by chapter
  const entriesByChapter = new Map<number, TocEntry[]>();
  entries.forEach((entry) => {
    if (!entriesByChapter.has(entry.chapterIndex)) {
      entriesByChapter.set(entry.chapterIndex, []);
    }
    entriesByChapter.get(entry.chapterIndex)!.push(entry);
  });

  // Generate TOC HTML with proper EPUB structure
  // EPUB requires epub:type="toc" on the nav element
  let tocHtml = `<h1 class="h1">${escapeHtml(
    title
  )}</h1>\n<nav id="toc" epub:type="toc">\n  <ol style="list-style: none">\n`;

  // Add chapter-level entries
  // Note: epub-gen-memory generates chapters starting from chapter_0.xhtml
  // Content chapters start at chapter_0.xhtml (TOC is in toc.xhtml, not a chapter)
  chapters.forEach((chapter, index) => {
    const chapterEntries = entriesByChapter.get(index) || [];
    if (chapterEntries.length > 0) {
      // Content chapters: chapter_0.xhtml, chapter_1.xhtml, etc.
      // Use the first heading's ID as anchor (usually the chapter title heading)
      const chapterFilename = `chapter_${index}.xhtml`;
      const firstEntry = chapterEntries[0];
      const anchorId = firstEntry ? firstEntry.id : "chapter-start";
      tocHtml += `    <li class="table-of-content"><a href="${chapterFilename}#${anchorId}">${escapeHtml(
        chapter.title
      )}</a>\n`;

      // Add nested headings for this chapter (level 2+)
      const nestedEntries = chapterEntries.filter((e) => e.level > 1);
      if (nestedEntries.length > 0) {
        tocHtml += "      <ol>\n";
        nestedEntries.forEach((entry) => {
          tocHtml += `        <li><a href="${chapterFilename}#${
            entry.id
          }">${escapeHtml(entry.title)}</a></li>\n`;
        });
        tocHtml += "      </ol>\n";
      }
      tocHtml += "    </li>\n";
    }
  });

  tocHtml += "  </ol>\n</nav>";

  return tocHtml;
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
