import { readFile } from "fs/promises";
import { dirname, join } from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

export async function loadTemplate(templateName: string): Promise<string> {
  const templatePath = join(
    __dirname,
    "../../templates",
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
