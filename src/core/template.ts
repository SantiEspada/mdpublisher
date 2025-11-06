import { readFile } from "fs/promises";
import { join } from "path";
import { existsSync } from "fs";
import { getTemplatesPath } from "./paths";

export async function loadTemplate(
  templateName: string,
  projectPath?: string
): Promise<string> {
  // First, try to load from project directory if projectPath is provided
  if (projectPath) {
    // Try templates/{templateName}/template.html in project
    const projectTemplatePath = join(
      projectPath,
      "templates",
      templateName,
      "template.html"
    );
    if (existsSync(projectTemplatePath)) {
      try {
        return await readFile(projectTemplatePath, "utf-8");
      } catch (error) {
        // Fall through to package template
      }
    }
  }

  // Fall back to package templates
  const templatePath = join(
    getTemplatesPath(),
    templateName,
    "template.html"
  );

  try {
    const template = await readFile(templatePath, "utf-8");
    return template;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      throw new Error(`Template not found: ${templateName}`);
    }
    throw error;
  }
}
