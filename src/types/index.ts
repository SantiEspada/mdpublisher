export interface OutputConfig {
  filename: string;
  path: string;
  format: "pdf" | "epub" | "html";
  pdf?: {
    format: "A4" | "A5" | "Letter" | "Legal";
    printBackground: boolean;
    margin: {
      top: string;
      right: string;
      bottom: string;
      left: string;
    };
  };
  epub?: {
    cover?: string;
    css?: string;
  };
}

export interface ProjectConfig {
  title: string;
  author: string;
  version: string;
  template: string;
  content: {
    source: string;
    order: "auto" | "manual";
  };
  toc?: {
    enabled?: boolean;
    title?: string;
  };
  outputs: OutputConfig[];
}

export interface ContentFile {
  path: string;
  filename: string;
  order: number;
  content: string;
}

export interface TocEntry {
  level: number;
  title: string;
  id: string;
  chapterIndex: number;
}

export interface ProcessedChapter {
  title: string;
  html: string;
  filename: string;
  headings: TocEntry[];
}

export interface ProcessedContent {
  // Combined HTML with template (for PDF and HTML export)
  html: string;
  // Individual chapters (for EPUB)
  chapters: ProcessedChapter[];
  // Table of contents (all headings with IDs)
  tableOfContents: TocEntry[];
  // CSS extracted from template (for EPUB styling)
  templateCss?: string;
  metadata: {
    title: string;
    author: string;
    version: string;
  };
}
