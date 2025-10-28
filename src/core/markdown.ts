import { marked } from "marked";
import type {
  ContentFile,
  ProcessedContent,
  ProjectConfig,
} from "../types/index.js";

export async function convertMarkdownToHtml(
  contentFiles: ContentFile[],
  config: ProjectConfig,
  template: string
): Promise<ProcessedContent> {
  // Combine all markdown content
  const combinedMarkdown = contentFiles
    .map((file) => file.content)
    .join("\n\n---\n\n");

  // Convert to HTML
  const contentHtml = await marked.parse(combinedMarkdown);

  // Inject into template (using replaceAll to handle multiple occurrences)
  const html = template
    .replaceAll("{{title}}", escapeHtml(config.title))
    .replaceAll("{{author}}", escapeHtml(config.author))
    .replaceAll("{{version}}", escapeHtml(config.version))
    .replaceAll("{{content}}", contentHtml);

  return {
    html,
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
