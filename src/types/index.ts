export interface OutputConfig {
  filename: string;
  path: string;
  format: "pdf"; // Future: "epub" | "html"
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
  outputs: OutputConfig[];
}

export interface ContentFile {
  path: string;
  filename: string;
  order: number;
  content: string;
}

export interface ProcessedContent {
  html: string;
  metadata: {
    title: string;
    author: string;
    version: string;
  };
}
