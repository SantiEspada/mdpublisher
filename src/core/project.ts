import { readdir, readFile } from "fs/promises";
import { join } from "path";
import type { ContentFile, ProjectConfig } from "../types/index.js";

export async function loadProjectConfig(
  projectPath: string
): Promise<ProjectConfig> {
  const configPath = join(projectPath, "mdpublisher.config.json");

  try {
    const configContent = await readFile(configPath, "utf-8");
    const config = JSON.parse(configContent) as ProjectConfig;

    // Validate required fields
    if (!config.title || !config.author || !config.version) {
      throw new Error("Config must include title, author, and version");
    }

    return config;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      throw new Error(`No mdpublisher.config.json found in ${projectPath}`);
    }
    throw error;
  }
}

export async function discoverContentFiles(
  projectPath: string,
  config: ProjectConfig
): Promise<ContentFile[]> {
  const contentPath = join(projectPath, config.content.source);

  try {
    const files = await readdir(contentPath);
    const markdownFiles = files.filter((f) => f.endsWith(".md"));

    // Sort files naturally (01-intro.md, 02-chapter.md, etc.)
    markdownFiles.sort((a, b) => {
      const orderA = extractOrder(a);
      const orderB = extractOrder(b);
      return orderA - orderB;
    });

    const contentFiles: ContentFile[] = [];

    for (let i = 0; i < markdownFiles.length; i++) {
      const filename = markdownFiles[i];
      const filePath = join(contentPath, filename);
      const content = await readFile(filePath, "utf-8");

      contentFiles.push({
        path: filePath,
        filename,
        order: i,
        content,
      });
    }

    return contentFiles;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      throw new Error(`Content directory not found: ${contentPath}`);
    }
    throw error;
  }
}

function extractOrder(filename: string): number {
  // Try to extract leading number (e.g., "01-intro.md" -> 1)
  const match = filename.match(/^(\d+)/);
  if (match) {
    return parseInt(match[1], 10);
  }
  // If no number, use alphabetical order
  return filename.charCodeAt(0) * 1000;
}

export function getDefaultConfig(): ProjectConfig {
  return {
    title: "My Guide",
    author: "Author Name",
    version: "1.0.0",
    template: "default",
    content: {
      source: "./content",
      order: "auto",
    },
    outputs: [
      {
        filename: "guide.pdf",
        path: "./output",
        format: "pdf",
        pdf: {
          format: "A4",
          printBackground: true,
          margin: {
            top: "20mm",
            right: "20mm",
            bottom: "20mm",
            left: "20mm",
          },
        },
      },
    ],
  };
}
