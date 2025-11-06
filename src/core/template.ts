import { readFile } from "fs/promises";
import { join } from "path";
import { getTemplatesPath } from "./paths";

export async function loadTemplate(templateName: string): Promise<string> {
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
